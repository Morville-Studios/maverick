// Run after build:renderer, or pass an isolated compiled renderer folder.
import {browserSession} from './browser-session.mjs'
import {build} from 'vite'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {join,relative,resolve} from 'node:path'
import {IcosahedronGeometry} from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import assert from 'node:assert/strict'

mkdirSync('.artifacts',{recursive:true})
const root=mkdtempSync(resolve('.artifacts/detail-browser-'))
const renderer=resolve(process.argv[2]??'dist/render3d')
const runtime=relative(root,join(renderer,'static-detail.js')).replaceAll('\\','/')
writeFileSync(join(root,'entry.js'),`
  import {StaticDetailCache3D,installStaticDetailWorker3D} from '${runtime}'
  import * as THREE from 'three'
  if(typeof document==='undefined')installStaticDetailWorker3D()
  else (${check})(THREE,StaticDetailCache3D).then(result=>fetch('/report',{method:'POST',body:JSON.stringify(result)}))
    .catch(e=>fetch('/report',{method:'POST',body:JSON.stringify({error:e.stack})}))
`)
// Resolve the fixture and worker against the same Three.js installation as the selected renderer.
await build({root:renderer,resolve:{dedupe:['three']},configFile:false,logLevel:'error',build:{outDir:join(root,'dist'),lib:{entry:join(root,'entry.js'),formats:['es'],fileName:()=> 'entry.js'}}})
const files=new Map()
for(const [name,detail] of [['source',11],['offline',7]]){
  const shape=new IcosahedronGeometry(1,detail).deleteAttribute('uv').deleteAttribute('normal')
  const g=mergeVertices(shape)
  files.set('/'+name,JSON.stringify({positions:[...g.attributes.position.array],indices:[...g.index.array]}))
}
let finish
const report=new Promise(resolve=>{finish=resolve})
const app=createServer(async(req,res)=>{
  if(req.url==='/report'){
    let body=''
    for await(const chunk of req)body+=chunk
    res.end()
    finish(JSON.parse(body))
  }else if(req.url==='/')res.writeHead(200,{'Content-Type':'text/html'}).end('<script type="module" src="/entry.js"></script>')
  else if(files.has(req.url))res.end(files.get(req.url))
  else if(/^\/[\w.-]+\.m?js$/.test(req.url))res.writeHead(200,{'Content-Type':'text/javascript'}).end(readFileSync(join(root,'dist',req.url)))
  else res.writeHead(404).end()
})
app.listen(0,'127.0.0.1')
await once(app,'listening')
let browser,timer,sampler
try{
  browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??process.env.EDGE??
    (process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
  const socket=browser.socket
  let sequence=0,peakHeap=0,peakWorker=0
  const sessions=new Set()
  const send=(method,params={},sessionId)=>socket.send(JSON.stringify({id:++sequence,method,params,sessionId}))
  socket.onmessage=({data})=>{
    const message=JSON.parse(data)
    if(message.method==='Target.attachedToTarget'&&message.params.targetInfo.type==='worker')
      sessions.add(message.params.sessionId)
    if(message.method==='Target.detachedFromTarget')sessions.delete(message.params.sessionId)
    if(message.result?.usedSize){
      const bytes=message.result.usedSize+(message.result.backingStorageSize??0)
      if(message.sessionId)peakWorker=Math.max(peakWorker,bytes)
      else peakHeap=Math.max(peakHeap,bytes)
    }
  }
  send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true})
  send('Page.navigate',{url:'http://127.0.0.1:'+app.address().port+'/'})
  sampler=setInterval(()=>{
    if(socket.readyState!==WebSocket.OPEN)return
    send('Runtime.getHeapUsage')
    sessions.forEach(id=>send('Runtime.getHeapUsage',{},id))
  },10)
  const data=await Promise.race([report,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Worker timeout')),60000)})])
  assert.ok(!data.error,data.error)
  assert.ok(data.generated.triangles<data.source.triangles)
  assert.ok(data.generated.changedPixels<.02)
  console.log(JSON.stringify({...data,peakHeap,peakWorker},null,2))
}finally{
  clearTimeout(timer)
  clearInterval(sampler)
  browser?.close()
  app.close()
}

async function check(T,Cache){
  const now=()=>performance.now()
  const assert=(value,message)=>{if(!value)throw Error(message)}
  const material=new T.MeshBasicMaterial({color:0xffffff})
  async function load(name){
    const start=now()
    const bytes=await (await fetch('/'+name)).arrayBuffer()
    const raw=JSON.parse(new TextDecoder().decode(bytes))
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(raw.positions,3))
    g.setIndex(new T.Uint32BufferAttribute(raw.indices,1))
    return {mesh:new T.Mesh(g,material),startupMs:now()-start,transferBytes:bytes.byteLength}
  }
  const source=await load('source'),offline=await load('offline')
  let workers=0
  const cache=new Cache(()=>{workers++;return new Worker('/entry.js',{type:'module'})})
  const authored=await cache.prepare(source.mesh,{authored:offline.mesh.geometry})
  assert(authored.source==='authored'&&workers===0,'Authored preference')
  const start=now()
  const cold=await cache.prepare(source.mesh)
  const coldMs=now()-start,warm=await cache.prepare(source.mesh),warmMs=now()-start-coldMs
  assert(warm.source==='cache'&&workers===1&&warm.geometry!==cold.geometry,'Warm reuse')
  warm.geometry.dispose()
  const renderer=new T.WebGLRenderer({antialias:false})
  renderer.setSize(192,192)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.1,10)
  camera.position.z=3
  const gl=renderer.getContext()
  let reference
  function measure({mesh,startupMs,transferBytes}){
    scene.clear()
    scene.add(mesh)
    const g=mesh.geometry
    const frame=()=>{renderer.render(scene,camera);gl.finish()}
    for(let i=0;i<5;i++)frame()
    const begin=now()
    for(let i=0;i<40;i++)frame()
    const frameMs=(now()-begin)/40
    const image=new Uint8Array(192*192*4)
    gl.readPixels(0,0,192,192,gl.RGBA,gl.UNSIGNED_BYTE,image)
    if(!reference)reference=image
    let changed=0,lit=0
    for(let i=0;i<image.length;i+=4){
      if(image[i]!==reference[i])changed++
      if(image[i])lit++
    }
    assert(lit>10000,'Empty reference')
    return {startupMs,transferBytes,triangles:g.index.count/3,geometryBytes:g.index.array.byteLength+g.attributes.position.array.byteLength,
      frameMs,changedPixels:changed/(192*192)}
  }
  const full=measure(source)
  const result={source:full,offline:measure(offline),
    generated:measure({mesh:new T.Mesh(cold.geometry,material),startupMs:source.startupMs+coldMs,transferBytes:source.transferBytes}),
    coldMs,warmMs,workerMs:cold.workerMs,cacheBytes:cache.residentBytes,
    warmSurfaceBytes:full.geometryBytes+2*cold.geometryBytes}
  const ratio=await cache.prepare(source.mesh,{keep:.7})
  source.mesh.geometry.attributes.position.array[0]+=.0001
  const edited=await cache.prepare(source.mesh,{keep:.7})
  assert(ratio.source==='worker'&&edited.source==='worker'&&workers===3,'Cache invalidation')
  cache.clear()
  assert(cache.residentBytes===0,'Release')
  renderer.dispose()
  return result
}
