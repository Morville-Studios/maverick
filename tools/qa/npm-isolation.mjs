// node tools/qa/npm-isolation.mjs <isolated directory with installed archive>
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {mkdtempSync,readFileSync,realpathSync,existsSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {setTimeout as wait} from 'node:timers/promises'
import {build} from 'vite'

const root=realpathSync(process.argv[2]).replaceAll('\\','/')
const pkg='@morvillestudios/maverick'
const installed=root+'/node_modules/'+pkg
const {version,exports:entries}=JSON.parse(readFileSync(installed+'/package.json'))
const baseline=version==='0.14.0'
const modes=['sprite','iso','world','mixed','xr',...baseline?[]:['legacy']]
const frame=`{camera:{kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.7},
  nodes:[{id:'box',shape:'box',color:0x0000ff}],ambient:3,background:0}`
function game(mode){
  const iso=mode==='iso',mixed=mode==='mixed',xr=mode==='xr'
  const flat=mixed||iso||mode==='sprite'||mode==='legacy'
  const screen=!baseline&&(iso||mode==='sprite')
  return (screen?`
    import {createScreenViewport${iso?',worldToIso':''}} from '${pkg}/screen'
    const canvas=document.createElement('canvas')
    document.querySelector('main').append(canvas)
    const view=createScreenViewport(canvas)
    view.resize(128,128,1)
    const pos=${iso?'worldToIso(1,0)':'{x:32,y:16}'}
    view.render2D({width:128,height:128,items:[{...pos,width:16,height:16,color:0x00ff00}]})
  `:flat?`
    import {Game${iso?',worldToIso':''}} from '${pkg}'
    class Demo extends Game {onDisengaged(){}}
    const game=new Demo({name:'probe',viewport:{width:128,height:128,dpr:1}})
    const canvas=game.mount(document.querySelector('main'),{deferStart:true})
    const view=game.Viewport.Three
    ${mixed?'game.Viewport.draw3D('+frame+')':''}
    const ctx=game.Viewport.Canvas2DContext
    const pos=${iso?'worldToIso(1,0)':'{x:32,y:16}'}
    ctx.fillStyle='#00ff00'
    ctx.fillRect(pos.x,pos.y,16,16)
    game.Viewport.flush()
  `:`
    import {createViewport} from '${pkg}/render3d'
    const canvas=document.createElement('canvas')
    document.querySelector('main').append(canvas)
    const view=createViewport(canvas)
    view.resize(128,128,1)
    view.render(${frame})
    ${xr?`import {Group} from 'three'
    import {createHeadset} from '${pkg}/xr'
    const headset=createHeadset(view,new Group())
    if(!headset.getController(0)||!headset.getHand(1))throw Error('Missing XR controllers')`:''}
  `)+`
    const gl=canvas.getContext('webgl2')
    function read(x,y,channel){
      const data=new Uint8Array(4)
      gl.readPixels(x,127-y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data)
      if(!data[channel]||data[channel]<=data[0])throw Error('Pixel failed '+data)
    }
    ${flat?'read(40,24,1)':''}
    ${mixed||!flat?'read(64,64,2)':''}
    window.probe={contexts:window.glContexts.size,canvases:document.querySelectorAll('canvas').length,
      scratch:window.scratch.size,animationRequests:window.rafCalls,webXR:!!navigator.xr}
    ${xr?'headset.dispose()':''}
    ${flat&&!screen?'game.unmount()':'view.dispose()'}
    window.probe.disposed=view.status==='disposed'
  `
}

async function bundle(mode){
  const entry=root+'/probe-'+mode+'.js'
  const result=await build({root,configFile:false,publicDir:false,logLevel:'error',
    plugins:[{name:'clean-game',enforce:'pre',resolveId(id){if(id.endsWith('probe-'+mode+'.js'))return entry},load(id){if(id.endsWith('probe-'+mode+'.js'))return game(mode)}}],
    build:{write:false,minify:false,lib:{entry,formats:['es'],fileName:()=>mode+'.js'}}})
  const output=[result].flat().flatMap(r=>r.output)
  const files=new Map(),chunks={}
  let raw=0,gzip=0
  for(const {fileName,code,modules} of output){
    const graph={}
    for(const [key,data] of Object.entries(modules)){
      const id=key.replaceAll('\\','/')
      if(id.endsWith('probe-'+mode+'.js')||id.startsWith('\0'))continue
      assert.ok(id.toLowerCase().startsWith((root+'/node_modules/').toLowerCase()),'Unexpected source '+id)
      graph[id.slice(root.length+14)]=data.renderedLength
    }
    const bytes=gzipSync(code)
    files.set(fileName,bytes)
    const size=Buffer.byteLength(code)
    chunks[fileName]={gzip:bytes.length,raw:size,graph}
    raw+=size;gzip+=bytes.length
  }
  assert.ok(Object.values(chunks).some(chunk=>Object.keys(chunk.graph).some(id=>id.startsWith(pkg+'/'))))
  return {files,report:{gzip,raw,chunks}}
}
const html=`<!doctype html><link rel="icon" href="data:,"><main style="width:128px;height:128px"></main>
<script>
window.glContexts=new Set()
window.scratch=new Set()
window.rafCalls=0
const context=HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext=function(type,...args){
  const value=context.call(this,type,...args)
  if(value)(type==='2d'?scratch:glContexts).add(value)
  return value
}
const raf=window.requestAnimationFrame
window.requestAnimationFrame=cb=>{window.rafCalls++;return raf(cb)}
window.onerror=(message,url,line)=>{window.failure={message,line}}
</script>`

const pages=new Map()
for(const mode of modes)pages.set('/'+mode,await bundle(mode))
const workerRequests=[]
const workerEntry=baseline?null:entries['./runtime-physics'].import
const server=createServer((req,res)=>{
  if(!baseline&&req.url.startsWith('/worker/')){
    res.setHeader('Content-Type','text/javascript')
    if(req.url==='/worker/boot.js'){
      res.end(`import {cameraSegment3D} from '${workerEntry}'
      const {from,to}=cameraSegment3D({kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.7,near:1,far:6},[0,0],1)
      postMessage({from,to,dom:typeof document,window:typeof window,three:typeof globalThis.THREE})`)
      return
    }
    const file=req.url.slice('/worker/'.length)
    workerRequests.push(file)
    if(!/^dist\/render3d\/[\w-]+\.js$/.test(file)||!existsSync(installed+'/'+file)){
      res.writeHead(404);res.end();return
    }
    res.end(readFileSync(installed+'/'+file))
    return
  }
  const path='/'+req.url.split('/')[1]
  const page=pages.get(path)
  if(!page){res.writeHead(404);res.end();return}
  res.setHeader('Cache-Control','no-store')
  if(req.url===path){
    res.setHeader('Content-Type','text/html')
    res.end(html+'<script type="module" src="'+path+path+'.js"></script>')
  }else{
    const bytes=page.files.get(req.url.slice(path.length+1))
    if(!bytes){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type','text/javascript')
    res.setHeader('Content-Encoding','gzip')
    res.end(bytes)
  }
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const profile=mkdtempSync(resolve(process.env.MAVERICK_QA_DIR??'.artifacts','isolation-'))
const binary=process.env.CHROME_BIN??(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
const edge=spawn(binary,['--headless','--no-first-run','--enable-gpu','--use-angle=swiftshader','--enable-unsafe-swiftshader',
  '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true})
let ws,seq=0
const timeout=setTimeout(()=>{edge.kill();console.error('Browser isolation timed out');process.exit(1)},150000)
try{
  const portFile=profile+'/DevToolsActivePort'
  for(let i=0;i<200&&!existsSync(portFile);i++)await wait(100)
  const port=Number(readFileSync(portFile,'utf8').split('\n')[0])
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
  ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl)
  await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail})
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
  const evaluate=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value
  await send('Profiler.enable')
  for(const [path,{report}] of pages){
    const url='http://127.0.0.1:'+server.address().port+path
    await send('Profiler.startPreciseCoverage',{callCount:true,detailed:false})
    await send('Page.navigate',{url})
    for(let i=0;i<400;i++){
      await wait(50)
      if(await evaluate('location.href==='+JSON.stringify(url)+'&&document.readyState==="complete"'))break
    }
    const failure=await evaluate('window.failure')
    assert.ok(!failure,JSON.stringify(failure))
    const probe=await evaluate('window.probe')
    assert.equal(probe?.contexts,1,path)
    assert.equal(probe.canvases,1)
    assert.equal(probe.disposed,true)
    const requests=await evaluate("performance.getEntriesByType('resource').map(r=>[r.name,r.encodedBodySize])")
    assert.ok(requests.some(([id])=>id===url+path+'.js'))
    for(const [id,size] of requests)assert.equal(size,report.chunks[id.slice(url.length+1)]?.gzip,id)
    const coverage=(await send('Profiler.takePreciseCoverage')).result.filter(s=>s.url.startsWith(url+'/'))
    await send('Profiler.stopPreciseCoverage')
    const executed=coverage.flatMap(s=>s.functions).filter(f=>f.ranges[0].count>0).map(f=>f.functionName)
    const init=[...new Set(executed.filter(name=>/^(Game|create|WebGL|Cast|Live|Screen|.*Mixer|.*Manager|.*Loader|.*Renderer|.*World|.*Director|.*Solver|worldToIso)/.test(name)))].sort()
    assert.ok(init.includes('WebGLRenderer'))
    assert.equal(init.includes('createHeadset'),path==='/xr')
    assert.equal(init.includes('worldToIso'),path==='/iso')
    if(!baseline&&['/sprite','/iso'].includes(path)){
      const forbidden=/\/(actors|actor-materials|preflight|live|studio|pose-output|rig-.*|.*-probe|GLTFLoader|SkeletonUtils)\.js$|\/(xr|cinematic)\//
      for(const chunk of Object.values(report.chunks))for(const id of Object.keys(chunk.graph))
        assert.ok(!forbidden.test(id),'Unexpected flat module '+id)
      assert.ok(!init.includes('Cast')&&!init.includes('Game'))
    }
    const fetched=requests.reduce((n,[,size])=>n+size,0)
    Object.assign(report,{probe,requests,init,fetched})
    console.error(path,report.raw,report.gzip,fetched,probe.contexts,init.length)
  }
  let worker
  if(!baseline){
    worker=await evaluate(`new Promise((ok,fail)=>{
      const w=new Worker('/worker/boot.js',{type:'module'})
      w.onmessage=e=>{w.terminate();ok(e.data)}
      w.onerror=e=>{w.terminate();fail(Error(e.message||'Worker module load failed'))}
    })`)
    assert.deepEqual(worker,{from:[0,0,3],to:[0,0,-2],dom:'undefined',window:'undefined',three:'undefined'})
    assert.ok(workerRequests.includes(workerEntry.slice(2)))
    assert.ok(!workerRequests.some(id=>/three/i.test(id)))
    console.error('Runtime physics worker',workerRequests.length)
  }
  const json=JSON.stringify({version,browser:await evaluate('navigator.userAgent'),worker,workerRequests,
    modes:Object.fromEntries([...pages].map(([key,{report}])=>[key,report]))},null,2)
  if(process.argv[3])writeFileSync(process.argv[3],json+'\n')
  else console.log(json)
  await send('Browser.close')
}finally{
  clearTimeout(timeout)
  ws?.close()
  edge.kill()
  server.close()
}

