import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {execFile, execFileSync} from 'node:child_process'
import {promisify} from 'node:util'
import {assertEngineOnly, inspectFiles} from './npm-boundary.mjs'

const cli=path.resolve('packages/create-maverick/bin/create-maverick.js')
export function createGame(template){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'maverick-consumer-'))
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

export async function play(dir){
  const out=path.join(dir,'dist')
  const paths=fs.readdirSync(out,{recursive:true}).filter(p=>fs.statSync(path.join(out,p)).isFile())
  inspectFiles(out,paths)
  const files=new Set(paths.map(f=>f.replaceAll('\\','/')))
  const requests=[]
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
    const mime={'.json':'application/json','.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png'}
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream')
    const content=fs.readFileSync(path.join(dir,'dist',file))
    res.end(file==='index.html'?content.toString().replace('<body',monitor+'<body'):content)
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
    console.log('Starter rendered without IDE services',requests)
    return requests
  } finally {
    server.close()
    server.closeAllConnections()
  }
}

export async function checkHeadlessGame(npm, archive, engine){
  const dir=createGame('starter')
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
  await play(dir)
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:4})
}
