// Run from the repository root. Only the listed fixtures and local browser modules are served.
import {encodeFixture} from './glb-probe.mjs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import http from 'node:http'
import {spawn} from 'node:child_process'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import {randomUUID} from 'node:crypto'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'

const consumer=createRequire(new URL('../../examples/spatial/package.json',import.meta.url))
const {compareGLBVariants3D}=await import(pathToFileURL(consumer.resolve('@morvillestudios/maverick/production')).href)
const model=process.argv.includes('--amara')?'amara':'rowan'
const original=fs.readFileSync('docs/tutorial/town/'+model+'.glb')
const meta=JSON.parse(original.subarray(20,20+original.readUInt32LE(12)))
const bin=original.subarray(28+original.readUInt32LE(12))
const mesh='EXT_meshopt_compression'
const images=new Set(meta.images.map(i=>i.bufferView))
const chunks=[]
let saved=0,compressed=0
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
for(const [i,v] of meta.bufferViews.entries()){
  const offset=v.byteOffset??0
  const bytes=bin.subarray(offset,offset+v.byteLength)
  if(!images.has(i)&&bytes.length%4===0){
    const data=MeshoptEncoder.encodeGltfBuffer(bytes,bytes.length/4,4,'ATTRIBUTES')
    if(data.length<bytes.length){
      const roundtrip=new Uint8Array(bytes.length)
      MeshoptDecoder.decodeGltfBuffer(roundtrip,bytes.length/4,4,data,'ATTRIBUTES')
      if(!bytes.equals(roundtrip))throw Error('Buffer mismatch '+i)
      v.buffer=1
      v.extensions={[mesh]:{buffer:0,byteOffset:saved,byteLength:data.length,byteStride:4,count:bytes.length/4,mode:'ATTRIBUTES'}}
      chunks.push(data)
      saved+=data.length
      compressed++
    }
  }
  if(!v.extensions){
    v.byteOffset=saved
    chunks.push(bytes)
    saved+=bytes.length
  }
  const pad=(-saved)&3
  chunks.push(Buffer.alloc(pad))
  saved+=pad
}
meta.buffers=[{byteLength:saved},{byteLength:bin.length,extensions:{[mesh]:{fallback:true}}}]
meta.extensionsRequired=meta.extensionsUsed=[mesh]
const variant=encodeFixture(meta,chunks,saved)
const files=new Map([['/original',original],['/compressed',variant],['/test.js',fs.readFileSync(new URL('./backend-probes.mjs',import.meta.url))]])
files.set('/glb-probe.js',fs.readFileSync(new URL('./glb-probe.mjs',import.meta.url)))
const sizes={}
for(const name of ['three.module','three.core','three.webgpu']){
  files.set('/'+name+'.js',fs.readFileSync('node_modules/three/build/'+name+'.js'))
  const bytes=fs.readFileSync('node_modules/three/build/'+name+'.min.js')
  sizes[name]=[bytes.length,gzipSync(bytes).length]
}
for(const name of ['loaders/GLTFLoader.js','utils/BufferGeometryUtils.js'])files.set('/'+name,fs.readFileSync('node_modules/three/examples/jsm/'+name))
files.set('/decoder.js',fs.readFileSync('node_modules/meshoptimizer/meshopt_decoder.module.js'))
for(const name of ['/decoder.js','/original','/compressed'])sizes[name]=[files.get(name).length,gzipSync(files.get(name)).length]
const token='/'+randomUUID()
const report=Promise.withResolvers()
const server=http.createServer(async(req,res)=>{
  if(req.url===token+'/variant'&&req.method==='POST'&&req.headers.origin===origin){
    const chunks=[]
    let length=0
    for await(const chunk of req){
      length+=chunk.length
      if(length>original.length*2)return res.destroy()
      chunks.push(chunk)
    }
    const variants=await compareGLBVariants3D([
      {id:'original',bytes:Uint8Array.from(original).buffer},
      {id:'meshopt',bytes:variant.buffer},
      {id:'color',bytes:Buffer.concat(chunks).buffer}
    ])
    res.end(JSON.stringify(variants))
    return
  }
  if(req.url===token&&req.method==='POST'&&req.headers.origin===origin){
    let data=''
    for await(const part of req){data+=part;if(data.length>100000)return res.destroy()}
    res.end()
    report.resolve(data)
    return
  }
  if(!files.has(req.url)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',req.url==='/'?'text/html':req.url.endsWith('.js')?'text/javascript':'application/octet-stream')
  res.end(files.get(req.url))
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const origin='http://127.0.0.1:'+server.address().port
files.set('/',`<script type=importmap>{"imports":{"three":"/three.module.js"}}</script>
<script type=module>import('/test.js').then(m=>m.probe('${token}/variant')).catch(e=>({error:e.stack})).then(x=>fetch('${token}',{method:'POST',body:JSON.stringify(x)}))</script>`)
const dir=await mkdtemp(join(tmpdir(),'mav-probe-'))
const browser=spawn(process.env.EDGE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ['--headless=new','--remote-debugging-port=0','--no-first-run','--no-proxy-server','--disable-background-networking','--enable-precise-memory-info','--user-data-dir='+dir,origin],{stdio:'ignore',windowsHide:true})
const timer=setTimeout(()=>report.reject(Error('Probe timeout')),180000)
browser.on('error',report.reject)
browser.on('exit',code=>{if(code)report.reject(Error('Browser exited '+code))})
try{
  const result=JSON.parse(await report.promise)
  console.log(JSON.stringify({model,compressed,sizes,...result},null,2))
  if(result.actor?.clips?.length!==4||result.actor.materials!==24)process.exitCode=1
  for(const branch of [result.gpu,result.fallback]){
    if(branch?.error||branch?.actor?.errors?.length!==5)process.exitCode=1
    if(branch?.native){
      const {motion,native,actor}=branch.recovery??{}
      if(!branch.loss||!native||motion?.clip!=='walk'||motion.held.different||motion.advanced.different||
        actor?.repeat?.length!==5||actor.repeat.some(e=>e.different))process.exitCode=1
    }
  }
  const [source,geometry,color]=result.textures?.policy??[]
  if(!source||source.unsupported||!geometry?.unsupported?.includes(mesh)||!color?.unsupported?.includes('EXT_texture_webp'))process.exitCode=1
  if(!result.textures?.colorModels?.rows?.length||result.error||result.textures?.error||result.models?.error||result.models?.rows.some(row=>row.packed&&row.pixels.some(Boolean))||!result.models?.unsupported)process.exitCode=1
}finally{
  clearTimeout(timer)
  try{
    const [port,path]=fs.readFileSync(join(dir,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/)
    const socket=new WebSocket('ws://127.0.0.1:'+port+path)
    socket.onopen=()=>socket.send(JSON.stringify({id:1,method:'Browser.close'}))
    await new Promise(resolve=>{socket.onclose=resolve;setTimeout(resolve,1000)})
  }catch{browser.kill()}
  server.close()
  await rm(dir,{recursive:true,force:true,maxRetries:6}).catch(()=>console.warn('Temporary profile retained',dir))
}
