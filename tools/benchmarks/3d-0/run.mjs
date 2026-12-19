import http from 'node:http'
import fs from 'node:fs'
import {resolve,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
import {spawn} from 'node:child_process'
import {gzipSync} from 'node:zlib'
const engine=resolve(process.argv[2],'dist/esm/index.js')
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const quick=process.argv.includes('--quick')
const out=quick?'data/check':'data/results'
fs.mkdirSync(out,{recursive:true})
const sizes=new Map()
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost').pathname
  if(url==='/'){
    res.setHeader('Content-Type','text/html')
    return res.end('<script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js"}}</script><canvas width="640" height="640"></canvas>')
  }
  if(!/^\/(engine\.js|bench\.js|custom\.js|three\.js|babylon\.js|data\/(rowan|amara)\.glb|node_modules\/[a-zA-Z0-9_./-]+\.js)$/.test(url)||url.includes('..')){
    res.writeHead(404);return res.end()
  }
  const file=url==='/engine.js'?engine:'.'+url
  if(!fs.existsSync(file)){res.writeHead(404);return res.end()}
  if(extname(file)==='.js'){
    res.setHeader('Content-Type','text/javascript')
    sizes.set(url,file)
  }
  fs.createReadStream(file).pipe(res)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port
const profile=resolve('data','edge-'+Date.now())
const edge=spawn(process.env.EDGE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 ['--headless','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding',
 '--enable-gpu','--window-size=900,850','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],
 {windowsHide:true,stdio:'ignore'})
let ws
try{
  const portFile=profile+'/DevToolsActivePort'
  for(let i=0;i<100&&!fs.existsSync(portFile);i++)await wait(100)
  const port=Number(fs.readFileSync(portFile,'utf8').split('\n')[0])
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
  ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl)
  await new Promise(r=>ws.onopen=r)
  let seq=0
  const send=(method,params={})=>new Promise((ok,fail)=>{
    const id=++seq
    const handler=e=>{
      const msg=JSON.parse(e.data)
      if(msg.id!==id)return
      ws.removeEventListener('message',handler)
      if(msg.error)fail(Error(msg.error.message))
      else if(msg.result.exceptionDetails)fail(Error(msg.result.exceptionDetails.exception.description))
      else ok(msg.result)
    }
    ws.addEventListener('message',handler)
    ws.send(JSON.stringify({id,method,params}))
  })
  await send('Network.enable')
  await send('Network.setCacheDisabled',{cacheDisabled:true})
  const evaluate=async expression=>(await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value
  async function page(call){
    sizes.clear()
    const url=base+'/?n='+seq
    await send('Page.navigate',{url})
    for(let i=0;i<100;i++){
      await wait(50)
      if(await evaluate('location.href==='+JSON.stringify(url)+'&&document.readyState==="complete"'))break
    }
    return evaluate("import('./bench.js').then(m=>m."+call+")")
  }
  const smoke=await page('twoD()')
  console.log(smoke)
  fs.writeFileSync(out+'/2d.json',JSON.stringify(smoke,null,2))
  if(smoke.some(r=>r.pixel[1]<240||r.renderer!==(r.mode==='webgl2'?'webgl2':'canvas2d')))process.exitCode=1
  const results=[]
  const names=['custom','three','babylon']
  for(let round=0;round<(quick?1:3);round++){
    for(const [id,clip] of [['rowan','walk'],['amara','run']]){
      for(const name of names){
        try{
          const row=await page('test('+JSON.stringify([name,id,clip,...(quick?[350,700]:[2000,5000])]).slice(1,-1)+')')
          const {png,poses,...summary}=row
          const reference=results.find(r=>r.id===id&&r.round===round)
          for(const [i,pose] of poses.entries()){
            if(Object.keys(pose).length!==55)throw Error('Expected 55 joints')
            for(const [joint,v] of Object.entries(pose)){
              if(!v.every(Number.isFinite))throw Error('Invalid '+joint)
              if(reference&&Math.hypot(...v.map((x,k)=>x-reference.poses[i][joint][k]))>.001)
                throw Error('Pose mismatch '+joint)
            }
          }
          if(JSON.stringify(poses[0])===JSON.stringify(poses[1]))throw Error('Static pose')
          summary.gzipBytes=[...sizes].reduce((n,[url,path])=>n+(url==='/bench.js'?0:gzipSync(fs.readFileSync(path)).length),0)
          fs.writeFileSync(out+'/'+name+'-'+id+'.png',Buffer.from(png,'base64'))
          results.push({...summary,round,poses})
          fs.writeFileSync(out+'/runs.json',JSON.stringify(results))
          console.log(name,id,round,summary.gpu,summary.frame,summary.cpu.p50)
        }catch(e){console.error(name,id,e.message.slice(0,600));process.exitCode=1}
      }
    }
    names.push(names.shift())
  }
}finally{
  ws?.close()
  edge.kill()
  server.close()
}
