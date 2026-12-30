import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {execFile, execFileSync} from 'node:child_process'
import {promisify} from 'node:util'
import {gzipSync} from 'node:zlib'
import {assertEngineOnly, inspectFiles, inspectGraph} from './npm-boundary.mjs'

const cli=path.resolve('packages/create-maverick/bin/create-maverick.js')
export function createGame(template,parent=os.tmpdir()){
  const dir=fs.mkdtempSync(path.join(parent,'maverick-consumer-'))
  execFileSync(process.execPath,[cli,dir,'--template',template,'--project-id','consumer'])
  inspectFiles(dir,fs.readdirSync(dir,{recursive:true}).filter(p=>fs.statSync(path.join(dir,p)).isFile()))
  return dir
}

// Observe the built game without replacing its bootstrap or engine.
const monitor=`<script>
// Keep document load pending until the first visible gameplay draw so that
// --dump-dom observes real animation frames on both slow and fast GPUs.
const gate=new Image()
gate.src='/__probe'
function finish(result){
  if(document.body.dataset.verdict)return
  document.body.dataset.verdict=result
  fetch('/__finish')
}
window.addEventListener('error',()=>finish('error'))
window.addEventListener('unhandledrejection',()=>finish('rejection'))
for (const method of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){
  const draw=WebGL2RenderingContext.prototype[method]
  WebGL2RenderingContext.prototype[method]=function(...args){
    const result=draw.apply(this,args)
    if(this.canvas.isConnected&&!document.querySelector('[data-maverick-loading]')){
      finish(document.querySelector('[data-maverick-ide],iframe,[src*="/tools/editor/"]')?'ide':'played')
    }
    return result
  }
}
</script>`

export function checkStartupTransfer(files,profile,limit){
  assert.ok(files.length>0&&files.some(f=>f.file.endsWith('.js')),'Missing game startup requests')
  let bytes=0
  for(const {file,encoded} of files){
    assertEngineOnly(file,'startup request')
    if(profile==='blank')assert.doesNotMatch(file,/\.wasm(?:$|\?)|meshopt.decoder|basis.transcoder|three\.webgpu|draco.decoder|\.worker\./i,
      'Unexpected accelerator in 2D startup')
    assert(Number.isSafeInteger(encoded)&&encoded>0)
    bytes+=encoded
  }
  if(limit!==undefined)assert(bytes<=limit,profile+' startup exceeds '+limit+' bytes')
  return bytes
}

export async function play(dir,profile='blank',{strict=false,limit,report,blocked=[]}={}){
  const out=path.join(dir,'dist')
  const paths=fs.readdirSync(out,{recursive:true}).filter(p=>fs.statSync(path.join(out,p)).isFile())
  inspectFiles(out,paths)
  const files=new Set(paths.map(f=>f.replaceAll('\\','/')))
  const requests=[]
  const startup=[]
  let gate,done=false
  const server=createServer((req,res)=>{
    const file=req.url==='/'?'index.html':req.url.slice(1).replace(/^version\.json\?_t=\d+$/,'version.json')
    if(file==='__probe'&&!done){gate=res;return}
    if(file==='__finish'||file==='__probe'){
      done=true
      gate?.writeHead(204).end()
      gate=undefined
      res.writeHead(204).end()
      return
    }
    if(file==='favicon.ico'){res.writeHead(204).end();return}
    requests.push(file)
    if(!files.has(file)){res.writeHead(404).end();return}
    if(blocked.includes(file)){res.writeHead(403).end();return}
    const mime={'.json':'application/json','.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png'}
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream')
    const content=fs.readFileSync(path.join(dir,'dist',file))
    let body=content
    if(file==='index.html'){
      body=content.toString().replace('<body',monitor+'<body')
      if(strict){
        // Fixed nonce for a disposable loopback fixture only.
        body=body.replaceAll('<script>', '<script nonce="dGVzdA==">')
        res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'nonce-dGVzdA=='; worker-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'")
      }
    }
    const encoded=gzipSync(body)
    if(!done)startup.push({file,encoded:encoded.length,raw:content.length})
    res.setHeader('Content-Encoding','gzip')
    res.setHeader('Content-Length',encoded.length)
    res.end(encoded)
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  try {
    const browser=process.env.CHROME_BIN || (process.platform==='win32'?
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
    const {stdout}=await promisify(execFile)(browser,[
      '--headless=new',...(process.platform==='win32'?['--edge-skip-compat-layer-relaunch']:[]),
      '--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-first-run','--disable-background-networking',
      '--user-data-dir='+path.join(dir,'starter-profile'),'--dump-dom',
      'http://127.0.0.1:'+server.address().port+'/'],{timeout:60000,windowsHide:true})
    for(const file of requests){
      assertEngineOnly(file,'browser request')
      assert.ok(files.has(file),'Unexpected browser request '+file)
    }
    assert.match(stdout.match(/<body[^>]*>/)?.[0]??'',/data-verdict="played"/)
    const result={profile,bytes:checkStartupTransfer(startup,profile,limit),startup}
    report?.(result)
    console.log('Startup gzip body bytes including test monitor',JSON.stringify(result))
    console.log('Starter rendered without IDE services',requests)
    return requests
  } finally {
    server.close()
    server.closeAllConnections()
  }
}

export async function checkHeadlessGame(npm, archive, engine, parent){
  const dir=createGame('starter',parent)
  const read=file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'))
  const manifest=read('package.json')
  assert.equal(manifest.devDependencies[engine.name],engine.version)
  npm(dir,'install','--include=dev','--ignore-scripts','--no-audit','--no-fund','--save-dev',archive)
  const lock=read('package-lock.json').packages
  assert.equal(lock['node_modules/'+engine.name].integrity,engine.integrity)
  for(const file of Object.keys(lock))assertEngineOnly(file,'starter lockfile')
  npm(dir,'ls','--all','--json')

  const scene='src/content/scenes/starter.scene.json'
  const data=read(scene),marker=data.elements[0]
  const save=()=>fs.writeFileSync(path.join(dir,scene),JSON.stringify(data,null,2)+'\n')
  marker.type='missing-object'
  save()
  assert.throws(()=>execFileSync(process.execPath,['tools/project.cjs','check'],{cwd:dir,stdio:'pipe'}),
    error=>error.status===1&&/unknown object type/.test(String(error.stderr)))
  marker.type='marker'
  marker.pos.x=128
  save()
  for(const script of ['generate:project','check:project','test','build'])npm(dir,'run',script)
  assert.equal(read(scene).elements[0].pos.x,128)
  await play(dir,'starter')
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:4})
}

// Inspect the actual Vite graph behind content-hashed startup URLs.
export async function checkStartupGraph(dir,profile,result,limit){
  const accelerator=/\.wasm\b|meshopt.decoder|basis.transcoder|three\.webgpu|draco.decoder|\.worker\./i
  inspectGraph(result)
  const chunks=[result].flat().flatMap(r=>r.output).filter(c=>c.type==='chunk')
  const modules=Object.fromEntries(chunks.map(c=>[c.fileName,Object.entries(c.modules)
    .filter(([,m])=>m.renderedLength>0).map(([id])=>id.replaceAll('\\','/').split('/node_modules/').at(-1).replace(dir.replaceAll('\\','/'),'game'))]))
  const blocked=Object.keys(modules).filter(file=>modules[file].some(id=>accelerator.test(id)))
  const record={js:0,gzipJs:0,blocked,modules}
  for(const chunk of chunks){
    const bytes=fs.readFileSync(path.join(dir,'dist',chunk.fileName))
    record.js+=bytes.length
    record.gzipJs+=gzipSync(bytes).length
  }
  await play(dir,profile,{limit,report:r=>Object.assign(record,r)})
  record.loaded=record.startup.filter(f=>f.file.endsWith('.js')).map(f=>f.file)
  for(const file of record.loaded){
    assert.ok(modules[file],file)
    if(profile==='blank')assert(!blocked.includes(file),'Unexpected accelerator in '+file)
  }
  if(profile==='room')assert(record.startup.some(f=>f.file==='room.json'))
  await play(dir,profile,{strict:true,limit,blocked:Object.keys(modules).filter(file=>!record.loaded.includes(file))})
  return record
}
