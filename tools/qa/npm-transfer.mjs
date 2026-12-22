import {createServer} from 'node:http'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
// Supply the paths of two installed consumers. The test serves only their JS modules.
if(process.argv.length!==4)throw Error('Expected reference and candidate consumer directories')
const reference=resolve(process.argv[2]),candidate=resolve(process.argv[3])
const tabs=[]
for(const [consumer,names] of [[reference,['','cinematic','production']],[candidate,['tween','color','cast','crowd']]]){
  const pkg=JSON.parse(readFileSync(consumer+'/node_modules/@morvillestudios/maverick/package.json'))
  if(consumer===reference)assert.equal(pkg.version,'0.12.0')
  for(const name of names){
    const target=pkg.exports[name?'./'+name:'.'].import
    tabs.push({consumer,name,entry:(target.default??target).slice(2)})
  }
}
const server=createServer((req,res)=>{
  const send=(type,s)=>{
    const body=gzipSync(s)
    res.writeHead(200,{'Content-Type':type,'Content-Encoding':'gzip','Cache-Control':'no-store','Content-Length':body.length})
    res.end(body)
  }
  const path=req.url
  if(path==='/'){
    send('text/html',`<!doctype html><body>waiting<script>
      const data=[]
      addEventListener('message',e=>{
        if(e.origin!==location.origin)return
        data.push(e.data)
        document.querySelector('iframe')?.remove()
        if(data.length===${tabs.length})document.body.textContent='DATA='+JSON.stringify(data)
        else run()
      })
      function run(){
        const frame=document.createElement('iframe')
        frame.src='/'+data.length+'/'
        document.body.append(frame)
      }
      run()
    </script></body>`)
    return
  }
  const m=path.match(/^\/(\d+)\/(.*)$/)
  if(m&&tabs[+m[1]]){
    const {consumer,name,entry}=tabs[+m[1]]
    const prefix='/'+m[1]+'/'
    if(!m[2]){
      send('text/html',`<script type="importmap">{"imports":{"three":"${prefix}three/build/three.module.js","three/addons/":"${prefix}three/examples/jsm/"}}</script>
        <script type="module">
          try {
            await import('${prefix}${entry}')
            const files=performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js'))
            const sum=k=>files.reduce((n,r)=>n+r[k],0)
            parent.postMessage({name:'${name||'root'}',files:files.length,raw:sum('decodedBodySize'),gzip:sum('encodedBodySize'),three:files.filter(r=>r.name.includes('/three/')).length},location.origin)
          }catch(e){parent.postMessage({error:String(e)},location.origin)}
        </script>`)
      return
    }
    if(/^(dist|three)\/[a-zA-Z0-9_.\/-]+\.js$/.test(m[2])&&!m[2].includes('..')){
      const source=consumer+'/node_modules/'+(m[2].startsWith('three/')?'':'@morvillestudios/maverick/')
      try {send('text/javascript',readFileSync(source+m[2]));return}catch(e){console.error(e.message)}
    }
  }
  res.writeHead(404)
  res.end()
})
const profile=mkdtempSync(join(tmpdir(),'maverick-imports-'))
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
try{
  const browser=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
  const edge=spawn(browser,[
    '--headless=new','--disable-gpu','--disable-background-networking','--no-first-run',
    '--user-data-dir='+profile,'--virtual-time-budget=45000','--dump-dom',
    'http://127.0.0.1:'+server.address().port+'/'
  ],{windowsHide:true,stdio:['ignore','pipe','ignore'],timeout:120000})
  let html=''
  edge.stdout.on('data',bytes=>{html+=bytes})
  const code=await new Promise((resolve,reject)=>{edge.on('close',resolve);edge.on('error',reject)})
  assert.equal(code,0)
  const result=JSON.parse(html.match(/DATA=(\[.*\])<\/body>/)?.[1]??'null')
  console.log(result??html.slice(-200))
  assert.equal(result?.length,tabs.length)
  assert.ok(result.every(row=>row.gzip&&row.raw))
  assert.ok(result.slice(-4).every(row=>row.three===0))
}finally{
  server.close()
  rmSync(profile,{recursive:true,force:true,maxRetries:4})
}
