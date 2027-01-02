import {RuntimeDiagnostics,RuntimeTrace,mountManagedUI,UIVirtualGrid} from '@morvillestudios/maverick'
import {checkClusters} from './cluster-probe.js'
import {MeshClusters3D,WorldCells3D,TerrainSurface3D,generateTerrain3D} from '@morvillestudios/maverick/production'
import {PhysicsWorld3D} from '@morvillestudios/maverick/runtime-physics'
import {checkMaterials} from './material-probe.js'
import {loadKTX2Texture3D} from '@morvillestudios/maverick/production'
import {checkAnimatedBounds} from './animated-bounds.js'
import {checkRenderParity} from './render-parity.js'
import {testGLB} from './glb-fixture.js'
import {createViewport} from '@morvillestudios/maverick/render3d'
import {shutterSamples} from '@morvillestudios/maverick/cinematic'
import {bindPose3D} from '@morvillestudios/maverick/pose'
import {validatePhysics,openPhysics} from '@morvillestudios/maverick/physics'
import rigText from './rig.physics.json?raw'
import binding from './rig.binding.json'
import manifest from './rig.manifest.json'
import {createHeadset} from '@morvillestudios/maverick/xr'
import {FrameProfiler3D,roomDisplay,performanceTrack,ParticleEmitter3D,WaterSurface3D,Breakable3D} from '@morvillestudios/maverick/production'
import {Group} from 'three'
import {checkSkin} from './skin.browser.mjs'
import {checkGpuDrawing} from './quad-check.mjs'
import {Game, worldToIso, GameLog, GameLogLevels, LoadingSession, Easing} from '@morvillestudios/maverick'
import {mountViewport, prepareGLB, prepareFrame, prepareFrameAsync} from '@morvillestudios/maverick/render3d'
import {createCameraBank, frameSeconds, passes, scopes} from '@morvillestudios/maverick/cinematic'

function check(ok, message) {
  if (!ok) throw Error(message)
}

const crane=bindPose3D({duration:1,tracks:{beam:[{time:0},{time:1,pos:[0,2,0]}]}},
  {joints:{beam:{target:'arm'}}})
check(crane.sampleInto(.5).translations[1]===1,'Independent pose sampler')

// Generate an embedded animated skin. No network, external model or host assets.
function actorURL() {
  const bin = new Uint8Array(144)
  new Float32Array(bin.buffer,0,9).set([-1,-1,0, 1,-1,0, 0,1,0])
  new Float32Array(bin.buffer,48,12).set([1,0,0,0, 1,0,0,0, 1,0,0,0])
  new Float32Array(bin.buffer,96,8).set([0,1, 0,0,0, 1,0,0])
  bin[128]=2
  new Float32Array(bin.buffer,132,3).set([0,-.6,0])
  const doc = {
    asset:{version:'2.0'}, scenes:[{nodes:[0,1]}],
    nodes:[{name:'head'}, {mesh:0,skin:0}], skins:[{joints:[0]}],
    meshes:[{extras:{targetNames:['smile']},primitives:[{targets:[{POSITION:5}],attributes:{POSITION:0,JOINTS_0:1,WEIGHTS_0:2}}]}],
    animations:[{name:'move',samplers:[{input:3,output:4}],
      channels:[{sampler:0,target:{node:0,path:'translation'}}]}],
    buffers:[{byteLength:bin.length}],
    bufferViews:[0,36,48,96,104].map((byteOffset,i)=>({
      buffer:0,byteOffset,byteLength:[36,12,48,8,24][i]
    })),
    accessors:['VEC3','VEC4','VEC4','SCALAR','VEC3'].map((type,i)=>({
      type,bufferView:i,componentType:i===1?5121:5126,count:i<3?3:2,
      ...(i===0?{min:[-1,-1,0],max:[1,1,0]}:i===3?{min:[0],max:[1]}:{})
    }))
  }
  doc.bufferViews.push({buffer:0,byteOffset:128,byteLength:1},{buffer:0,byteOffset:132,byteLength:12})
  doc.accessors.push({componentType:5126,type:'VEC3',count:3,min:[0,-.6,0],max:[0,0,0],
    sparse:{count:1,indices:{bufferView:5,componentType:5121},values:{bufferView:6}}})
  const json=new TextEncoder().encode(JSON.stringify(doc))
  const padded=Math.ceil(json.length/4)*4
  const bytes=new Uint8Array(28+padded+bin.length)
  const view=new DataView(bytes.buffer)
  for(const [offset,value] of [[0,0x46546c67],[4,2],[8,bytes.length],[12,padded],
    [16,0x4e4f534a],[20+padded,bin.length],[24+padded,0x004e4942]])view.setUint32(offset,value,true)
  bytes.fill(32,20,20+padded)
  bytes.set(json,20)
  bytes.set(bin,28+padded)
  return 'data:model/gltf-binary;base64,'+btoa(String.fromCharCode(...bytes))
}

function checkGame() {
  const host=document.querySelector('main')
  class Sample extends Game { onDisengaged(){} }
  const game=new Sample({name:'Unified',viewport:{width:128,height:128}})
  const canvas=game.mount(host,{deferStart:true})
  try{
    check(host.querySelectorAll('canvas').length===1 && game.Viewport.Draw,'Missing Three.js surface')
    const shared=game.Viewport.Three
    check(shared && shared===game.Viewport.Three,'Missing shared view')
    const gl=canvas.getContext('webgl2')
    check(gl,'Missing WebGL2 context')
    const draw=game.Viewport.Draw
    draw.fillStyle='#ff0000'
    draw.fillRect(0,0,128,128)
    const point=worldToIso(1,0)
    draw.fillStyle='#00ff00'
    draw.fillRect(point.x,point.y,16,16)
    game.Viewport.flush()
    const pixel=new Uint8Array(4)
    const read=(x,y)=>gl.readPixels(Math.floor(x*canvas.width/128),canvas.height-1-Math.floor(y*canvas.height/128),
      1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    read(4,4)
    check(pixel[0]>pixel[1],'Default 2D background missing')
    read(40,24)
    check(pixel[1]>pixel[0],'Projected tile missing')

    // A world, projected tile and HUD must all land on the original surface.
    game.Viewport.draw3D({
      camera:{kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.7},
      nodes:[{id:'cube',shape:'box',color:0x0000ff}],background:0,ambient:3
    })
    draw.fillStyle='#00ff00'
    draw.fillRect(point.x,point.y,16,16)
    draw.fillStyle='#ff0000'
    draw.fillRect(0,0,8,8)
    game.Viewport.flush()
    check(host.querySelectorAll('canvas').length===1 && host.querySelector('canvas')===canvas &&
      game.Viewport.Three===shared && canvas.getContext('webgl2')===gl,'Mixed frame replaced its surface')
    read(64,64)
    check(pixel[2]>pixel[0] && pixel[2]>pixel[1],'3D cube missing')
    read(40,24)
    check(pixel[1]>pixel[0],'Mixed projected tile missing')
    read(4,4)
    check(pixel[0]>pixel[1],'Mixed HUD missing')
    checkInterface(game,shared,gl)
    // Loading, camera and effects modules must recognize a view from the root game.
    const bank=createCameraBank(shared)
    bank.dispose()
  }finally{ game.unmount() }
  check(!host.querySelector('canvas'),'Game canvas leaked')
}

function checkInterface(game,view,gl){
  const panel=document.createElement('section')
  document.body.append(panel)
  const profiler=new FrameProfiler3D(view,4,true)
  const detach=profiler.observeGame()
  const original=gl.texSubImage2D
  const actions=[]
  const ui=mountManagedUI(game,{schemaVersion:1,id:'settings',modal:true,nodes:[
    {type:'selection',id:'lang',command:'choose',mode:'dropdown',options:['中文','日本語','한국어'],
      ariaLabel:'Language',bounds:{x:0,y:0,width:100,height:20}},
    {type:'text-input',id:'input',command:'type',bounds:{x:0,y:92,width:100,height:22}}
  ]},{commands:{choose:v=>actions.push(v),type:v=>actions.push(v)},accessibilityHost:panel})
  try{
    const select=panel.querySelector('select')
    check(select.options.length===3 && select.getAttribute('aria-label')==='Language','selection bridge')
    select.selectedIndex=2
    select.dispatchEvent(new Event('change'))
    const field=panel.querySelector('input')
    field.dispatchEvent(new CompositionEvent('compositionstart'))
    field.value='日'
    field.dispatchEvent(new Event('input'))
    check(actions.length===1,'IME submitted a partial character')
    field.value='日本語'
    field.dispatchEvent(new CompositionEvent('compositionend'))
    check(actions.length===2&&actions[0]===2&&actions[1]==='日本語','IME or selection changed')
    ui.update(0)
    game.UI.setFocus(ui.nodes.get('lang'))
    game.UI.handleKeyDown('Enter')
    const grid=new UIVirtualGrid({id:'grid',count:10000,columns:3,rowHeight:10,
      bounds:{x:0,y:80,width:120,height:30},drawItem(v,i,r){v.drawRect(r.x,r.y,8,8,'#ff4411')}})
    const active=RuntimeDiagnostics.gameActivity([game])
    check(active.mountedContexts===1&&active.readyContexts===1,'incorrect scope')
    profiler.noteInput()
    for(let i=0;i<3;i++){
      game.Viewport.clear()
      grid.scrollTo(i*10)
      grid.draw(game.Viewport)
      game.UI.draw(game.Viewport)
      game.Viewport.flush()
    }
    const report=profiler.report()
    check(report.samples.length===3&&report.inputToSubmit.samples===1,'missing measured game submissions')
    for(const entry of report.samples){
      check(entry.screenItems>=9&&entry.commands?.fullSizeUploads===0&&entry.draws>0,'unexpected game transfer')
    }
    check(gl.texSubImage2D===original,'command instrumentation leaked')
    check(gl.getError()===gl.NO_ERROR,'UI draw failed')
  }finally{
    detach()
    profiler.dispose()
    ui.dispose()
    panel.remove()
  }
}

async function probe() {
  await checkClusters({createViewport,MeshClusters3D,WorldCells3D,TerrainSurface3D,generateTerrain3D})
  const barrier=x=>({id:'wall'+x,position:[x,0,0],geometry:{kind:'box',halfExtents:[.1,2,2]},surface:{restitution:1,friction:0}})
  const world=new PhysicsWorld3D({gravity:[0,0,0],bodies:[barrier(-1),barrier(1),{
    id:'cube',position:[0,0,0],geometry:{kind:'box',halfExtents:[.1,.1,.1]},
    velocity:[600,0,0],continuous:true,mass:1,surface:{restitution:1,friction:0}
  }]})
  check(world.step()===3 && world.lastSweep.remaining===0,'continuous box ricochet')
  checkGame()
  checkGpuDrawing({Game})
  const rigData=validatePhysics(JSON.parse(rigText),binding,'cinematic')
  const opened=await openPhysics(manifest,binding,()=>new TextEncoder().encode(rigText),'cinematic')
  check(opened.profile.id===rigData.profile.id && opened.descriptor.dimension==='3d','Physics validation')
  check(Game.prototype.launch && Easing,'Missing base engine exports')
  new GameLog('Avatarium',GameLogLevels.warn)
  const view=mountViewport(document.querySelector('main'),{studio:true})
  view.resize(128,128,1)
  await checkSkin(view)
  const camera={kind:'perspective',position:[0,0,4],target:[0,0,0],fov:0.7}
  const frame={camera,sun:{position:[3,6,3],intensity:3},nodes:[]}
  const meter=new FrameProfiler3D(view,2)
  const testBox={...frame,nodes:[{id:'meter',shape:'box',color:0xffffff}]}
  meter.time('animation',()=>testBox.nodes.length)
  meter.measure(3,()=>view.render(testBox),4)
  const reading=meter.report()
  check(reading.stale===1&&reading.samples[0].draws>0&&reading.samples[0].passes>0&&
    meter.memory().geometryBytes>0&&meter.capabilities.backend==='webgl2','Frame counters')
  check(meter.overdraw(testBox).draws>0,'Overdraw')
  meter.dispose()
  const loading=new LoadingSession()
  let transferred=false,info
  const pose=seconds=>({...frame,actors:[{id:'hero',asset:'rig',motion:{clip:'move',seconds}}]})
  await loading.run('studio',batch=>batch.task('rig',async signal=>{const lease=await prepareGLB(view,'rig',actorURL(),{
    signal,clips:['move'],progress:()=>{transferred=true}
  });info=lease.asset;return lease},false,lease=>lease.release()),()=>prepareFrame(view,pose(0))).ready
  check(transferred && loading.snapshot.phase==='active','Actor loading')
  const bank=createCameraBank(view)
  const panels=['a','b'].map((id,i)=>({...camera,id,rect:[i/2,0,.5,1],
    look:i?'cel':'realistic',focusOn:{actor:'hero',joint:'head'}}))
  const previous=bank.reference(pose(0),panels)
  const sample=pose(frameSeconds(12,{numerator:24,denominator:1}))
  for(const pass of passes) {
    const image=bank.capture(sample,panels,pass,{previous})
    check(image.pass===pass && image.rgba.length===128*128*4,'Invalid '+pass)
  }
  check(bank.evaluations===2 && Math.abs(view.joints('hero').head[0]-.5)<.001,'Pose sampling')
  const perform=performanceTrack({actor:{id:'hero',asset:'rig'},clips:[{clip:'move',frame:0}],
    keys:[{frame:0},{frame:12,morphs:{smile:1},joints:{head:[0,0,.1]}}]},info,24)
  const capture=index=>bank.capture({...frame,actors:[perform(index)]},panels).rgba
  const neutral=capture(0),posed=capture(12),restored=capture(0)
  check(neutral.some((v,i)=>v!==posed[i])&&neutral.every((v,i)=>v===restored[i]),'Performance restore')
  const painted=panels.map((panel,i)=>i?{...panel,look:'anime'}:panel)
  const anime=bank.capture(sample,painted).rgba
  const reversed=bank.capture(sample,[...painted].reverse()).rgba
  check(anime.every((v,i)=>v===reversed[i]),'Anime camera order')
  for(const settings of [{ink:0},{bands:2},{brush:1},{shadowTint:0x44aa77}]){
    const variant=bank.capture(sample,[painted[0],{...painted[1],settings}]).rgba
    check(variant.some((v,i)=>v!==anime[i]),'Anime control ignored '+JSON.stringify(settings))
    check(variant.every((v,i)=>((i>>2)%128>=64)||v===anime[i]),'Anime settings leaked across panels')
  }
  loading.dispose()
  const box={...frame,nodes:[{id:'subject',shape:'box',color:0xff0000}]}
  const shots=panels.map(({focusOn,...panel})=>panel)
  bank.render(box,shots)
  const evaluations=bank.evaluations
  const superseded=prepareFrameAsync(view,frame).then(()=>false,error=>error.name==='AbortError')
  bank.render(box,shots)
  check(await superseded && bank.evaluations===evaluations+1,'Stale camera frame during preparation')
  const image=bank.capture(box,shots)
  check(scopes(image).histogram.reduce((a,b)=>a+b)===128*128,'Histogram')
  for(const x of [32,96]){
    const i=(64*128+x)*4
    check(image.rgba[i]>image.rgba[i+1] && image.rgba[i]>image.rgba[i+2],'Blank panel '+x)
  }
  const display=roomDisplay(view,bank)
  display.draw(box,{look:'anime'},[{preset:'magic',position:[0,-.5,1]}],.2)
  const lit=bank.capture(box,shots).rgba
  check(lit.some((n,i)=>n!==image.rgba[i]),'Missing room particles')
  display.dispose()
  check(bank.capture(box,shots).rgba.every((n,i)=>n===image.rgba[i]),'Room effects leaked')
  const emitter=new ParticleEmitter3D({preset:'magic',position:[0,-.5,1]}).attach(view)
  const pixels=t=>{emitter.update(t);return bank.capture(box,shots).rgba}
  const one=pixels(.2),two=pixels(.7),again=pixels(.2)
  check(one.some((n,i)=>n!==two[i])&&one.every((n,i)=>n===again[i]),'Particle seek')
  const water=new WaterSurface3D({position:[0,-.6,0],reflection:128}).attach(view)
  const wall=new Breakable3D({position:[0,-.6,1],size:[1,1,.2],pieces:[4,4,1]}).attach(view)
  const beforeBreak=pixels(.2)
  wall.breakAt(0);wall.update(.35)
  water.update(.35)
  const pixelsAfter=pixels(.2)
  check(beforeBreak.some((v,i)=>v!==pixelsAfter[i]),'Environment did not change')
  wall.dispose();water.dispose()
  view.resize(0,0)
  let rejected=false
  try { bank.capture(box,shots) } catch(error) { rejected=/suspended/.test(error.message) }
  check(rejected,'Suspended capture returned stale pixels')
  bank.dispose()
  const rig=new Group()
  const headset=createHeadset(view,rig)
  check(headset.getController(0) && headset.getHand(1),'XR input')
  headset.dispose()
  check(!rig.children.length,'XR teardown')
  view.dispose()
  check(emitter.activeCount===0,'Particle cleanup')
  await checkAnimatedBounds({createViewport,createCameraBank},testGLB)
  await checkRenderParity({createViewport,createCameraBank,ParticleEmitter3D,shutterSamples},testGLB)
  await checkMaterials({createViewport,loadKTX2Texture3D})
  const ledger=new RuntimeDiagnostics()
  const trace=new RuntimeTrace(ledger)
  ledger.beginTick(1)
  const release=ledger.acquire('texture','fixture',4096)
  trace.record(1,10)
  release()
  trace.record(2,10)
  const evidence=trace.report({device:navigator.userAgent,workload:'packed browser',minFrames:2,frameMs:16.67,maxRetainedBytes:0})
  if(evidence.failures.length||evidence.frames[0].allocatedBytes!==4096||evidence.frames[1].releasedBytes!==4096)
    throw Error('Packed trace regression')
  document.body.textContent='render-ok'
}
probe().catch(error=>{document.body.textContent=error.stack+' '+(error.reason?.stack ?? '')})
