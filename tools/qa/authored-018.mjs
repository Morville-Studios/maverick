// node tools/qa/authored-018.mjs <installed-0.17.0-directory> [installed-candidate-directory]
import {build} from 'vite'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFileSync,readdirSync,mkdirSync,mkdtempSync,writeFileSync,realpathSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {browserSession} from './browser-session.mjs'
import {compareAuthored} from './authored-check018.mjs'

const baseline=realpathSync(process.argv[2])
const candidate=realpathSync(process.argv[3]??'.')
const assets=resolve(process.env.MAVERICK_AUTHORED_ASSETS??'docs/tutorial/cinema')
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n')
if(JSON.parse(read(baseline+'/package.json')).version!=='0.17.0'||baseline===candidate)
  throw Error('Expected an independent installed 0.17.0 reference')
const library=baseline+'/dist/render3d'
const installed=createHash('sha256')
for(const file of readdirSync(library,{recursive:true}).map(p=>p.replaceAll('\\','/')).filter(p=>p.endsWith('.js')).sort())
  installed.update(file).update(readFileSync(library+'/'+file))
if(installed.digest('hex')!=='95860e0df1c2def85628001a4fbf54077aae158415c32461754d6ef06c1dbac7')
  throw Error('The installed renderer does not match the recorded 0.17.0 archive')
const directory='.artifacts/authored018'
mkdirSync(directory,{recursive:true})
const work=mkdtempSync(directory+'/probe-')
const files=new Map(),hashes={}
function serve(name,data){
  hashes[name]=createHash('sha256').update(data).digest('hex')
  files.set('/'+name,data)
}
for(const id of ['rowan','amara'])serve(id+'.glb',readFileSync(assets+'/'+id+'.glb'))
if(hashes['rowan.glb']!=='34f2d285638af10a3776d51e6de5f43156d603222d86e63d2bcfef96eff5de66'||
   hashes['amara.glb']!=='daa5819fe5dc3f5e4af326bf44b06a4957115f311d105729841a0210125a6e92')
  throw Error('Unexpected character fixture')
const office=read('examples/office3d/office.mjs'),cinema=read('examples/spatial/cinema/main.js')
function between(source,start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+1)
  if(a<0||b<0)throw Error('Fixture block missing '+start)
  return source.slice(a,b)
}
const absolute=p=>resolve(p).replaceAll('\\','/')
// Select the demo's room, actor and camera functions directly. Keep DOM, input
// and the normal requestAnimationFrame loop out of the fixed-frame comparison.
async function bundle(root,name){
  const path=absolute(root+'/dist/render3d')
  const simulation=read('examples/office3d/simulation.mjs').replaceAll('@morvillestudios/maverick/render3d',path+'/index.js')
  const module=absolute(work+'/'+name)
  writeFileSync(module+'-sim.mjs',simulation+'\nexport {outfit}')
  const source=`
import {createViewport} from '${path}/index.js'
import {createCameraBank,frameSeconds,timedTravel3D,cameraTrack3D} from '${path}/cinematic/index.js'
import {swapWardrobe3D,facialTrack3D} from '${path}/production.js'
import {createOffice,DESKS,GUIDE,conversationHeading,officeRoster,outfit} from './${name}-sim.mjs'
import {rooftop} from '${absolute('examples/spatial/cinema/sunset.js')}'
function officeFixture(){
  const world=createOffice(),roster=officeRoster(()=>.5),state={dialogue:0},quality={shadows:true}
  const camera={yaw:0,pitch:Math.atan2(10.35,14.35),distance:10}
  const source=undefined,wearable=undefined
  ${between(office,'function box(','// The same actor')}
  ${between(office,'function actor(','function resize(')}
  // This paired comparison is pinned to the original two benchmark GLBs.
  return distance=>{
    camera.distance=distance
    const snapshot=frame()
    const guide=snapshot.actors.find(actor=>actor.id==='guide')
    guide.asset='rowan'
    guide.colors=outfit('rowan',GUIDE.name,1,0x138a80,0x283347,0x113f4d,0xada89d,0x35291e).colors
    return snapshot
  }
}
function cinemaFixture(info){
  const id='amara',$=()=>({value:id})
  const outside=()=>false,shell={settings:{shadows:true}}
  ${between(cinema,'const rate=','function present(')}
  ${between(cinema,"reactions[id]=facialTrack3D",'  }\n  '+ "$('lut')")}
  return performanceAt
}
${read('tools/qa/authored-captures018.mjs')}`
  writeFileSync(module+'.mjs',source)
  const output=await build({configFile:false,publicDir:false,logLevel:'error',build:{
    target:'es2022',write:false,lib:{entry:module+'.mjs',formats:['es']},
    rollupOptions:{output:{codeSplitting:false}}
  }})
  serve(name+'.js',[output].flat()[0].output.find(c=>c.isEntry).code)
}
await bundle(baseline,'reference')
await bundle(candidate,'candidate')
const server=createServer((req,res)=>{
  if(req.url==='/'){res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><body>');return}
  if(!files.has(req.url)){res.writeHead(404);res.end();return}
  res.writeHead(200,{'content-type':req.url.endsWith('.js')?'text/javascript':'model/gltf-binary'})
  res.end(files.get(req.url))
})
const browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'
  ?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port
  const signal=AbortSignal.timeout(600000)
  let id=0
  async function send(method,params){
    browser.socket.send(JSON.stringify({id:++id,method,params}))
    for(;;){
      const message=JSON.parse((await once(browser.socket,'message',{signal}))[0].data)
      if(message.id!==id)continue
      if(message.error||message.result.exceptionDetails)throw Error(message.error?.message??message.result.result.description)
      return message.result
    }
  }
  await send('Page.enable',{})
  await send('Page.navigate',{url})
  while((await send('Runtime.evaluate',{expression:'location.origin'})).result.value!==url)
    await new Promise(resolve=>setTimeout(resolve,50))
  const expression='('+compareAuthored+')('+Boolean(process.env.MAVERICK_MASK_INSPECTION)+')'
  const answer=(await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value
  const report={hashes,...answer}
  if(!process.env.MAVERICK_MASK_INSPECTION){
    report.passed=answer.captures===36&&answer.pan===120&&['realistic','cel','anime'].every(k=>answer.styles[k]===12)&&
      answer.skin>0&&answer.hair>0&&answer.props>0&&answer.transparency>0&&answer.alphaError===0&&
      answer.maxRGB<=3&&answer.panRGB<=3&&answer.changed===0&&answer.disabled===0&&
      answer.marked>0&&answer.retained>=answer.marked*.95&&answer.measurements>0&&answer.outline<=.1
    if(!report.passed)process.exitCode=1
  }
  writeFileSync(work+'/report.json',JSON.stringify(report,null,2))
  console.log(work,report)
}finally{browser.close();server.closeAllConnections();server.close()}
