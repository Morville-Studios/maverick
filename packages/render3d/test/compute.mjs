// Optional local measurement. Build the renderer first. No browser network dependencies.
import {createServer} from 'node:http'
import {readFileSync,mkdtempSync,mkdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

mkdirSync('.artifacts',{recursive:true})
const page='/packages/render3d/test/compute.html'
const files=[page,'/packages/render3d/dist/preflight.js','/docs/tutorial/cinema/amara.glb',
  ...['encoder','decoder'].map(kind=>'/packages/render3d/node_modules/meshoptimizer/meshopt_'+kind+'.module.js'),
  ...['ktx-parse','fflate'].map(name=>'/packages/render3d/node_modules/three/examples/jsm/libs/'+name+'.module.js'),
  ...['encoder','decoder'].map(kind=>'/packages/render3d/node_modules/three/examples/jsm/libs/draco/draco_'+kind+'.js')]
const {promise,resolve,reject}=Promise.withResolvers()
const server=createServer((req,res)=>{
  if(req.url==='/result'&&req.method==='POST'){
    let body=''
    req.on('data',chunk=>body+=chunk)
    req.on('end',()=>{res.end();resolve(body)})
    return
  }
  const file=req.url.split('?')[0]
  if(!files.includes(file)){res.writeHead(404);res.end();return}
  const type=file===page?'text/html':file.endsWith('.js')?'text/javascript':'application/octet-stream'
  res.setHeader('Content-Type',type+'; charset=utf-8')
  const data=readFileSync('.'+file)
  res.end(data)
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const bin=process.env.CHROME_BIN??(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
const browser=spawn(bin,['--headless=new','--disable-background-networking','--no-first-run',
  '--user-data-dir='+mkdtempSync(process.cwd()+'/.artifacts/compute-'),'http://127.0.0.1:'+server.address().port+page+'?report'],
  {stdio:'ignore',windowsHide:true})
browser.on('error',reject)
browser.on('exit',code=>reject(Error('Browser exited '+code)))
const timeout=setTimeout(()=>reject(Error('Comparison timed out')),60000)
try{
  const text=await promise
  console.log(text)
  const result=JSON.parse(text)
  assert.ok(result.meshopt.packedBytes>0&&result.ktx2.packedBytes>0)
  assert.ok(result.draco.maxError<.001)
  assert.ok(result.compute==='unavailable'||result.computeError<1e-5)
}finally{
  clearTimeout(timeout)
  browser.kill()
  server.close()
}
