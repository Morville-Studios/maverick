import {townQuality,celiaPortrait} from './quality.js'
import {loadCelia} from './celia.js'
import {poseTime3D,headsetQuality3D,PreviewQuality3D,FrameProfiler3D,ParticleEmitter3D, WaterSurface3D, Breakable3D, mountParticleEditor3D} from '@morvillestudios/maverick/production'
import * as T from 'three'
import {LoadingSession,mountGameShell} from '@morvillestudios/maverick'
import {createCameraBank} from '@morvillestudios/maverick/cinematic'
import {models,loadModels} from '../models.js'
import {createViewport} from '@morvillestudios/maverick/render3d'
import {parade} from './parade.js'
import {townBoard} from './board.js'
import {square} from './square.js'
import {advance,actor,createTown,pads,release,select,setWalkers,timing,turns,home,maxPeople,followDistance,walkRadius,cratePosition,crateSize} from './model.js'
import {createHeadset,pickScene3D,testHeadset3D} from '@morvillestudios/maverick/xr'
import {testDevice3D,describeDevice,inspectDevice3D} from '@morvillestudios/maverick/production'
import {attachXR} from './xr.js'
import {townSession} from './report.js'

const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),note=$('note')
const vrSupport=isSecureContext&&navigator.xr
  ?navigator.xr.isSessionSupported('immersive-vr').catch(()=>false):false
// Context attributes lock on first use. Keep the headset configuration if a
// driver is slow to answer, without blocking desktop startup indefinitely.
let supportTimer
const prepareXR=vrSupport&&await Promise.race([vrSupport,
  new Promise(resolve=>{supportTimer=setTimeout(()=>resolve(true),500)})])
clearTimeout(supportTimer)
let paused=false,disposed=false,desktopBudget,headsetBudget,assetLoadMs
const shell=mountGameShell(canvas.parentElement,{
  deviceScore:{
    run:(signal,progress)=>benchmark(testDevice3D,signal,progress),
    runVR:prepareXR?(signal,progress)=>benchmark(testHeadset3D,signal,progress):undefined
  },
  title:'Town Square',profile:'manual',independentResolution:true,shading:'realistic',brightness:100,shadows:true,storageKey:'town',
  onSettings(settings){
    desktopBudget=PreviewQuality3D.fromProfile(settings.profile,desktopBudget)
    headsetView?.setLook(settings.shading)
    layout()
  },
  onMenuChange(open){
    paused=open
    previous=undefined
    drag=null
    clearCursor()
  }
})
desktopBudget=PreviewQuality3D.fromProfile(shell.settings.profile)
const loading=new LoadingSession(desktopBudget?.loading??{concurrency:1})
shell.surface.append(canvas,note)

const original=new URLSearchParams(location.search).get('models')==='original'
const town=square(!original)
const crowdQuality=townQuality(),portraitToggle=$('portrait')
const closeUp=$('closeUp')
portraitToggle.disabled=original
let state=createTown()
const desktopTiming=timing(),sessions=[]
let capture
// Set context attributes before the viewport acquires this canvas.
if(prepareXR)canvas.getContext('webgl2',{xrCompatible:true,alpha:true,antialias:false})
const view=createViewport(canvas,{authoredCel:true,cacheActorPoses:true,batchActorSkins:!original})
let celia
if(original)$('detail').textContent='Celia · original'
$('modelLink').href=original?'./':'?models=original'
$('modelLink').textContent=original?'Use optimized models':'Compare original models'

const skinned=new Map()
let profiler,trial
const lastClips=new Map()
const frusta=[new T.Frustum(),new T.Frustum()]
const projection=new T.Matrix4(),eyeWorld=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),1)
function visibleEyes(){
  const views=headsetView.views
  for(let i=0;i<views.length;i++){
    const view=views[i]
    eyeWorld.multiplyMatrices(rig.matrixWorld,eyeWorld.fromArray(view.transform.matrix)).invert()
    projection.fromArray(view.projectionMatrix).multiply(eyeWorld)
    ;(frusta[i]??=new T.Frustum()).setFromProjectionMatrix(projection)
  }
  return views.length
}
const rig=new T.Group(),ray=new T.Raycaster()
let bank=createCameraBank(view,beforeDraw),headsetView,xr
const desktop={id:'mouse',inside:false},mouse=new T.Vector2()
const live=new Map()
let worldScene,savedCamera,previous,angle=0,pitch=-.14,drag,ready=false,raf,scale=1
town.root.add(rig)
const board=townBoard(town.root,rig)
if(location.search==='?qa'){
  const signBounds=new T.Box3().setFromObject(board.notice).expandByObject(board.post)
  canvas.dataset.boardClearance=String(signBounds.min.z-walkRadius-followDistance)
}
rig.userData.ignorePicking=true
const hovered=new Map()
let fireworks,hiddenEffect=false
const presets=['fountain','ripple','smoke','fire','magic','explosion','sparks','off']
function toggleBoard(){
  if(board.menu.visible){board.menu.visible=false;return}
  const head=headsetView?.getCamera()
  const facing=head?new T.Euler().setFromQuaternion(head.quaternion,'YXZ'):null
  board.show(facing?.y??angle,facing?.x??pitch,head?.height??1.55,head?.x,head?.z)
}
$('board').onclick=toggleBoard
function keyboard(event){
  if(!event.repeat&&!paused&&event.code==='KeyM')toggleBoard()
}
window.addEventListener('keydown',keyboard)
function cycle(id){
  const select=$(id)
  select.selectedIndex=(select.selectedIndex+1)%select.options.length
  select.onchange?.()
}
function command(action){
  if(trial&&!['close','exit','quality'].includes(action))return
  switch(action){
    case 'weather':cycle('weather');break
    case 'look':shell.cycleShading();break
    case 'particles':{
      const preset=presets[(presets.indexOf(hiddenEffect?'off':effect.preset)+1)%presets.length]
      if(preset==='off'){effect.detach();rings.detach();hiddenEffect=true}
      else {changeEffect({preset,position:preset==='fountain'||preset==='ripple'?fountain.position:[0,1.86,0]});editEffect()}
      break
    }
    case 'fireworks':
      fireworks??=new ParticleEmitter3D({preset:'fireworks',position:[0,4.4,0]}).attach(view)
      fireworks.restart(state.time)
      board.menu.visible=false
      break
    case 'less':case 'more':
      setWalkers(state,T.MathUtils.clamp(state.people+(action==='more'?1:-1),0,maxPeople))
      break
    case 'resetBall':state.owner=null;state.sphere.reset(home);break
    case 'quality':{
      if(!capture&&quality.disabled)break
      cycle('quality')
      const preset=quality.value
      if(capture){
        const direct=preset==='direct'||preset==='auto'
        const next=direct?1:Number(preset)
        try{
          headsetView.setQuality(next,direct)
          headsetBudget=preset==='auto'?headsetQuality3D(active.frameRate||72):undefined
          recordQuality(preset)
          scale=next
        }catch(error){
          capture.failedPreset=preset
          void fail(active,error)
        }
      }
      break
    }
    case 'exit':return 'exit'
    case 'help':break
    default:board.menu.visible=false
  }
}

const fountain={preset:'fountain',position:[0,.58,0]}
const pool=new WaterSurface3D({radius:1,position:[0,.58,0],amplitude:.015,wavelength:.55,speed:.21,reflection:256}).attach(view)
let march
$('parade').onclick=()=>{
  march=march?undefined:parade()
  $('parade').setAttribute('aria-pressed',String(!!march))
  if(march){
    state.pad=0;state.yaw=0;angle=0;pitch=-.08
    note.textContent='80 lanterns · Follow the parade up the steps and down the ramps'
  }else note.textContent='Select a walker to say hello'
}
let rings=new ParticleEmitter3D({preset:'ripple',position:[0,.597,0]}).attach(view)
let effect=new ParticleEmitter3D(fountain).attach(view),weather,editor
const crate=new Breakable3D({position:cratePosition,size:[crateSize,crateSize,crateSize],pieces:[4,4,4],seed:32}).attach(view)
let blast
function changeEffect(config){
  const next=new ParticleEmitter3D(config).attach(view)
  hiddenEffect=false
  next.restart(state.time)
  effect.dispose()
  effect=next
  rings.dispose()
  if(config.preset==='fountain'){
    const {position:[x,y,z],radius,jets}=next.settings
    rings=new ParticleEmitter3D({preset:'ripple',position:[x,y+.017,z],radius,jets,count:jets*2}).attach(view)
  }
  canvas.dataset.effect=config.preset
}
function editEffect(){
  editor?.dispose()
  editor=mountParticleEditor3D($('controls'),effect.settings,config=>{
    if(config.preset!==effect.preset){
      if(config.preset==='fountain'||config.preset==='ripple')config.position=fountain.position
      else if(['rain','snow','petals','wind'].includes(config.preset))config.position=[0,config.height,0]
      else config.position=[0,1.86,0]
      changeEffect(config)
      editEffect()
    }else changeEffect(config)
  })
}
editEffect()
$('reset').onclick=()=>{changeEffect(fountain);editEffect()}
$('replay').onclick=()=>effect.restart(state.time)
$('save-fx').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(effect.settings,null,2)],{type:'application/json'}))
  link.download=effect.preset+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$('weather').onchange=()=>{
  const preset=$('weather').value
  weather?.dispose()
  weather=preset?new ParticleEmitter3D({preset,position:[0,8,0],height:8,radius:8,
    count:preset==='rain'?1700:550,wind:[preset==='rain'?1.3:.45,0,0]}).attach(view):undefined
}
$('break').onclick=()=>{
  if(crate.broken){
    crate.reset()
    blast?.dispose()
    blast=undefined
  }else{
    crate.breakAt(state.time)
    blast=new ParticleEmitter3D({preset:'explosion',position:[cratePosition[0],.55,cratePosition[2]],speed:2.5}).attach(view)
    blast.restart(state.time)
  }
  $('break').textContent=crate.broken?'Restore crate':'Break crate'
}

function layout(){
  if(disposed||active||!canvas.clientWidth||!canvas.clientHeight)return
  view.resize(canvas.clientWidth,canvas.clientHeight,Math.min(devicePixelRatio,1.6)*shell.settings.renderScale)
}
const observer=new ResizeObserver(layout)
observer.observe(canvas)
function turn(direction){
  if(trial)return
  state.yaw+=direction*turns
  state.last='turn'
}
function hit(pointer) {
  if(!worldScene)return
  if(pointer===desktop){
    if(!savedCamera)return
    ray.setFromCamera(mouse,savedCamera)
  }else {
    pointer.updateWorldMatrix(true,false)
    ray.setFromXRController(pointer)
  }
  const contact=pickScene3D(ray,board.menu.visible?board.menu:worldScene)
  const action=contact?.actor?.startsWith('local')?Number(contact.actor.slice(5)):contact?.action
  if(pointer.line){
    const length=contact?.distance??4
    pointer.line.scale.z=length
    pointer.dot.position.z=-Math.max(0,length-.02)
    pointer.dot.material.color.setHex(action!==undefined?0x91ff58:0xffc447)
  }
  hovered.set(pointer,action)
  return action
}
function handTarget(pointer){
  if(pointer!==desktop){
    const grip=pointer.tip?.visible?pointer.tip:pointer.grip?.visible?pointer.grip:pointer
    return grip.localToWorld(new T.Vector3(0,0,grip===pointer.tip?0:-.14)).toArray()
  }
  ray.setFromCamera(mouse,savedCamera)
  return ray.ray.at(1.25,new T.Vector3()).toArray()
}
function grab(pointer){
  if(trial||hit(pointer)!=='ball')return false
  const grabbed=select(state,'ball',pointer,handTarget(pointer))
  if(grabbed)capture?.action('pickup')
  return grabbed
}
function press(pointer,kind) {
  if(pointer!==desktop)capture?.event(live.get(pointer),kind??'select',pointer)
  const action=hit(pointer)
  if(board.menu.visible)return command(action)??true
  if(action==='board'){toggleBoard();return true}
  if(trial)return false
  if(action==='ball'&&pointer!==desktop&&kind!=='pinch'){
    note.textContent='Grip to grab, swing and release to throw'
    toggleBoard()
    return true
  }
  if(!(action==='ball'?grab(pointer):select(state,action,pointer)))return false
  if(Number.isInteger(action))capture?.action('npc')
  if(state.last==='teleport'){angle=0;pitch=-.14}
  note.textContent=state.last==='teleport'?'Moved to marker '+(state.pad+1):action==='ball'?'Release to drop':'Hello!'
  return true
}
const up=source=>{
  if(source!==desktop)capture?.event(live.get(source),'up',source)
  if(source===desktop||live.get(source)?.hand)release(state,source)
}
function cancel(pointer){
  capture?.cancel(pointer,live.get(pointer))
  hovered.delete(pointer)
  release(state,pointer,[0,0,0])
}
// Only one presentation path owns this WebGL canvas at a time.
function releaseHeadset(){
  capture?.stopInput()
  xr?.reset()
  hovered.clear()
  headsetView?.dispose()
  headsetView=xr=undefined
  board.menu.visible=false
  board.menu.removeFromParent()
  rig.traverse(obj=>{
    obj.geometry?.dispose()
    obj.material?.map?.dispose()
    obj.material?.dispose()
  })
  rig.clear();rig.add(board.menu)
}
function beforeDraw(scene,camera){
  if(town.root.parent!==scene)scene.add(town.root)
  camera.updateMatrixWorld()
  savedCamera=camera
  worldScene=scene
}
function frame(ms) {
  if(!ready)return
  const started=performance.now()
  const elapsed=previous===undefined?0:ms-previous
  previous=ms
  const session=active
  if(session&&view.status!=='ready')throw Error('Renderer '+view.status)
  if(elapsed>0){
    if(session && headsetBudget?.observe(elapsed,session.visibilityState!=='visible'))recordQuality('auto')
    if(!session)desktopBudget?.observe(elapsed,{hidden:document.hidden,synchronized:true,loading:paused})
  }
  const budget=(session?headsetBudget:desktopBudget)?.settings
  const dt=Math.min(.08,Math.max(0,elapsed/1000))
  if(session||!paused)advance(state,dt,state.owner?handTarget(state.owner):undefined)
  const [x,z]=pads[state.pad]
  rig.position.set(x,0,z);rig.rotation.y=state.yaw
  rig.updateMatrixWorld()
  if(trial){
    // Keep the rig at the start pad. The viewer always retains real head motion.
    state.people=trial.people
    state.time=(ms-(trial.start??=ms))/1000
    state.clocks.fill(state.time)
    state.wave.fill(0)
  }
  const current=Array.from({length:state.people},(_,i)=>actor(state,i))
  if(celia&&current.length){
    const info=celia.asset
    current[0].asset=info.id
    if(!trial&&!original&&portraitToggle.checked)current[0].portrait=celiaPortrait
    if(!skinned.has(info.id)){
      skinned.clear()
      for(const model of ['amara','rowan'])recordTriangles(model,loading.get(model).asset)
      recordTriangles(info.id,info)
    }
  }
  let reused=0
  if(session){
    const head=headsetView.getCamera()
    const eye=rig.localToWorld(new T.Vector3(head.x,0,head.z))
    const point=new T.Vector3()
    const eyes=headsetBudget&&!original?visibleEyes():0
    for(const person of current){
      const motion=person.motion
      // Only reuse distant walk cycles under load. Translation, interaction and
      // nearby animation remain per-frame, even at the Auto floor.
      const old=lastClips.get(person.id)
      bounds.center.fromArray(person.position).y+=.9
      const inView=!eyes||frusta.some((f,i)=>i<eyes&&f.intersectsSphere(bounds))
      if(headsetBudget)motion.seconds=poseTime3D(motion.seconds,point.fromArray(person.position).distanceTo(eye),
        budget.level,!!person.jointOffsets||inView&&old?.inView===false)
      if(old&&old.clip===motion.clip&&old.seconds===motion.seconds&&!person.jointOffsets)reused++
      if(person.jointOffsets)lastClips.delete(person.id)
      else lastClips.set(person.id,{clip:motion.clip,seconds:motion.seconds,inView})
    }
    for(const id of lastClips.keys())if(!current.some(p=>p.id===id))lastClips.delete(id)
  }
  for(const [i,person] of town.people.entries())person.shadow.visible=i<state.people
  current.forEach((a,i)=>{
    const {hit,shadow}=town.people[i]
    const [x,,z]=a.position
    hit.position.set(x,.91,z);shadow.position.set(x,.025,z)
  })
  if(session)xr.update(dt)
  else if(savedCamera&&!paused&&desktop.inside)hit(desktop)
  let tracking=''
  if(session){
    const pointers=[...live.keys()]
    if(!pointers.length)tracking='No input source · Wake a controller'
    else if(!pointers.some(p=>p.visible))tracking='Tracking lost · Move hands into view'
    if(tracking)capture.input.add(tracking)
  }
  const focus=new Set(hovered.values())
  // Show the target without replacing authored clothing or material layers.
  for(let i=0;i<current.length;i++)
    town.people[i].shadow.material.color.setHex(focus.has(i)?0xffdf43:0xb59e88)
  for(const [key,panel] of board.buttons)panel.material.color.setHex(focus.has(key)?0xffce59:0xffffff)
  for(const pad of town.targets)if(pad!==town.prop)pad.material.color.setHex(focus.has(pad.userData.action)?0xffdf43:0x98e6f3)
  board.notice.material.color.setHex(focus.has('board')?0x9dffad:0xffffff)
  board.update({weather:$('weather').selectedOptions[0].text,look:'Style · '+shell.settings.shading,
    particles:'Effect · '+(hiddenEffect?'off':effect.preset),fireworks:'Launch fireworks',less:'− Walker',more:'+ Walker · '+state.people,
    resetBall:'Return ball · '+state.score+' pts',quality:quality.selectedOptions[0].text,close:'Close ×',exit:'Exit VR'},state.score,!!session,tracking)
  if(!trial)fireworks?.update(state.time)
  pool.setReflections(!session)
  pool.update(state.time)
  if(!hiddenEffect){
    effect.update(state.time)
    if(effect.preset==='fountain')rings.update(state.time)
  }
  weather?.update(state.time)
  if(!trial){blast?.update(state.time);crate.update(state.time)}
  town.prop.position.fromArray(state.sphere.position)
  town.prop.material.emissive.setHex(focus.has('ball')?0x678400:0)
  const yaw=state.yaw+angle
  const position=[x,1.64,z]
  const target=[x-Math.sin(yaw)*Math.cos(pitch),1.64+Math.sin(pitch),z-Math.cos(yaw)*Math.cos(pitch)]
  const snapshot={camera:{kind:'perspective',position,target,fov:1.15,near:.04,far:80},
    nodes:[],actors:current,sun:{position:[5,9,5],intensity:2.15,shadowSize:budget?.shadowSize,shadows:session?(trial?.shadows??budget?.shadows??scale>=1):shell.settings.shadows},ambient:1.65,background:weather?0x879fbf:0x8dd8f5}
  // Leave fixed headset trials at their original workload.
  for(const part of town.basketCasters)part.castShadow=!trial&&snapshot.sun.shadows
  const following=closeUp.checked&&!session&&!trial&&!march&&!board.menu.visible&&current.length>0
  if(following){
    const [cx,cy,cz]=current[0].position
    snapshot.camera.target=[cx,cy+1.52,cz]
    snapshot.camera.position=[cx,cy+1.57,cz+followDistance]
    snapshot.camera.fov=.78
  }
  crowdQuality.apply(snapshot,state.time,original||trial?undefined:budget?.level,focus,canvas,session?headsetView:null,rig)
  if(march&&!session)Object.assign(snapshot,march(paused?0:dt,state.time,snapshot.camera,canvas,shell.settings.shading))
  else delete canvas.dataset.marchers
  const stats=session?profiler.measure(capture.drawn,()=>view.render(snapshot)):bank.render(snapshot,[
    {...snapshot.camera,id:'desktop',rect:[0,0,1,1],look:shell.settings.shading}
  ])
  const moving=session && xr.turning
  if(!trial)celia?.observe(ms,current,shell.settings.profile,snapshot.camera,canvas,session?headsetView:null,rig)
  if(session && !stats.draws)throw Error('Empty headset frame')
  if(session && capture){
    for(const [pointer,source] of live){
      capture.input.add(source.handedness+' '+(source.hand?'hand':'controller'))
      capture.track(pointer,source,hovered.get(pointer)!==undefined)
    }
    const first=capture.checkFrame
    if(capture.checkFrame){
      const code=canvas.getContext('webgl2').getError()
      if(code)throw Error('WebGL error '+code)
      capture.checkFrame=false
    }
    capture.sample(state.last==='walk'&&moving?'head':state.last,elapsed,session.frameRate??0,{
      stereoDrawn:headsetView.stereoDrawn,cpuMs:performance.now()-started,profile:profiler.latest(),updates:current.length-reused,reused,
      floorMiss:budget?.reason==='floor-miss',
      settings:first?{modelSet:original?'original':'adaptive',celia:celia?.tier,eyes:headsetView.eyes,capabilities:profiler.capabilities,memory:profiler.memory(),
        initialActors:current.length,submittedClips:current.length,
        sourceSkinnedTriangles:current.every(a=>skinned.has(a.asset))?
          current.reduce((n,a)=>n+skinned.get(a.asset),0):null,
        comparison:trial?.people??null,trialEffects:trial?.effects,headMotion:'live',shadows:snapshot.sun.shadows,look:shell.settings.shading,weather:weather?$('weather').value:'',effect:hiddenEffect?'off':effect.preset}:undefined
    })
  }else desktopTiming.add(state.last,elapsed,0)
  state.last='walk'
  canvas.dataset.draws=stats.draws
  if(location.search==='?qa'){
    canvas.dataset.focus=JSON.stringify([...focus].filter(v=>v!==undefined))
    canvas.dataset.tracking=tracking
    canvas.dataset.controllers=[...live.keys()].filter(p=>p.visible&&p.model?.visible).length
    canvas.dataset.hands=[...live.keys()].filter(p=>p.visible&&p.tip?.visible).length
    const project=v=>{
      const p=v.clone().project(savedCamera)
      const r=canvas.getBoundingClientRect()
      return [r.x+(1+p.x)*r.width/2,r.y+(1-p.y)*r.height/2]
    }
    canvas.dataset.portrait=current[0]?.portrait?.quality??'original'
    canvas.dataset.basketShadows=String(town.basketCasters.filter(part=>part.castShadow).length)
    canvas.dataset.following=String(following)
    canvas.dataset.celiaTop=String(current[0]?.colors.top)
    canvas.dataset.style=shell.settings.shading
    canvas.dataset.people=state.people
    canvas.dataset.weather=$('weather').value
    const points=[town.people[0].hit,town.prop,town.targets.find(m=>m.userData.action==='pad1'),board.notice]
    canvas.dataset.points=JSON.stringify(points.map(m=>project(m.position)))
    if(!session){
      canvas.dataset.targets=JSON.stringify(points.map(m=>{
        const p=m.position.clone().project(savedCamera)
        ray.setFromCamera(p,savedCamera)
        const target=pickScene3D(ray,worldScene)
        return target?.actor??target?.action
      }))
    }
  }
  canvas.dataset.pad=state.pad
  canvas.dataset.menu=board.menu.visible
  canvas.dataset.score=state.score
  canvas.dataset.held=state.owner!==null
  canvas.dataset.waving=state.wave.filter(t=>t>state.time).length
}
function preview(ms){frame(ms);raf=requestAnimationFrame(preview)}

async function benchmark(test,signal,progress){
  if(active||!ready)throw Error('Return to the loaded desktop preview before testing')
  cancelAnimationFrame(raf)
  try{
    const score=await test({signal,progress,width:canvas.width,height:canvas.height})
    const hints=await inspectDevice3D()
    return describeDevice(score,undefined,{...hints,asset:{operation:'Town models including transfer',ms:assetLoadMs}})
  }finally{
    previous=undefined
    if(!disposed)raf=requestAnimationFrame(preview)
  }
}
function leaveCanvas(){
  desktop.inside=false
  hovered.delete(desktop)
}
function clearCursor(){
  drag=null
  leaveCanvas()
  up(desktop)
}
function cursor(e){
  const rect=canvas.getBoundingClientRect()
  mouse.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
  desktop.inside=Math.abs(mouse.x)<=1&&Math.abs(mouse.y)<=1
  if(!desktop.inside)hovered.delete(desktop)
}
canvas.onpointerdown=e=>{
  if(!ready||active||paused)return
  canvas.setPointerCapture(e.pointerId)
  cursor(e)
  if(!press(desktop))drag=[e.clientX,e.clientY]
}
canvas.onpointermove=e=>{
  if(active||paused)return
  cursor(e)
  if(!drag)return
  angle-=(e.clientX-drag[0])*.005
  pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.005,-1.12,.75)
  drag=[e.clientX,e.clientY];state.last='turn'
}
canvas.onpointerleave=leaveCanvas
canvas.onpointercancel=clearCursor
canvas.onlostpointercapture=canvas.onpointerup=e=>{
  if(e?.pointerType==='touch')leaveCanvas()
  drag=null;up(desktop)
}
window.addEventListener('blur',clearCursor)
$('left').onclick=()=>turn(1)
$('right').onclick=()=>turn(-1)
$('report').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({agent:navigator.userAgent,headsetAndFirmware:$('firmware').value.trim()||null,build:'1.2.0',modelSet:original?'original':'adaptive',adaptive:celia?.report(),characterQuality:crowdQuality.report(),assetSHA256:__TOWN_MODELS__,desktop:desktopTiming.report(),
    sessions:sessions.map(session=>session.report())},null,2)],{type:'application/json'}))
  a.download='town-timings.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
}
const enter=$('enter'),quality=$('quality')
function recordQuality(preset){
  const applied=headsetView.quality
  canvas.dataset.aa=applied.antialias
  const auto=headsetBudget?.settings
  capture.change(preset,{...applied,level:auto?.level,shadowSize:auto?.shadowSize,reason:auto?.reason,targetMs:auto?.targetMs})
  capture.checkFrame=true
}
let active=null
function resume(session){
  if(session!==active)return
  clearTimeout(capture?.timer)
  profiler?.dispose()
  profiler=undefined
  headsetBudget=undefined
  const reason=capture?.error
  if(capture)capture.completed=!reason&&capture.drawn>0
  lastClips.clear()
  celia?.resetView()
  releaseHeadset()
  bank=createCameraBank(view,beforeDraw)
  if(trial){
    for(const emitter of trial.temporary)emitter.dispose()
    ;({state,effect,rings,weather,hiddenEffect}=trial.saved)
    for(const emitter of trial.detached)emitter.attach(view)
    trial=undefined
  }
  capture=null;active=null;previous=undefined
  scale=1;quality.disabled=false;enter.disabled=false;enter.textContent='Enter VR'
  note.textContent=reason?'VR stopped: '+reason:'Desktop preview'
  layout();cancelAnimationFrame(raf);raf=requestAnimationFrame(preview)
}
async function fail(session,error){
  if(active!==session||capture.error)return
  capture.error=error.message||String(error)
  note.textContent='VR stopped: '+capture.error
  try{await session.end()}catch(e){console.warn('VR exit',e)}finally{resume(session)}
}
enter.onclick=async()=>{
  if(active){await active.end();return}
  enter.disabled=true
  quality.disabled=true
  note.textContent='Starting VR…'
  const attempt=townSession(quality.value)
  sessions.push(attempt)
  let session
  try{
    session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor'],optionalFeatures:attempt.features.requested})
    if(session.enabledFeatures)attempt.features.granted=Array.from(session.enabledFeatures)
    if(disposed){await session.end();return}
    active=session
    celia?.resetView()
    session.addEventListener('end',()=>resume(session),{once:true})
    cancelAnimationFrame(raf);clearCursor();previous=undefined
    capture=attempt
    if($('trial').value!==''){
      const effects=$('trialEffects').value==='on'
      const detached=[...(!hiddenEffect?[effect,...(effect.preset==='fountain'?[rings]:[])]:[]),
        weather,fireworks,blast].filter(Boolean)
      trial={people:Number($('trial').value),effects,detached,temporary:[],
        saved:{state,effect,rings,weather,hiddenEffect},
        shadows:$('trialShadows').value?$('trialShadows').value==='on':undefined}
      state=createTown()
      board.menu.visible=false
      for(const emitter of detached)emitter.detach()
      const fresh=source=>{
        const emitter=new ParticleEmitter3D(source.settings).attach(view)
        trial.temporary.push(emitter)
        return emitter
      }
      hiddenEffect=hiddenEffect||!effects
      if(!hiddenEffect){
        effect=fresh(effect)
        if(effect.preset==='fountain')rings=fresh(rings)
      }
      weather=effects&&weather?fresh(weather):undefined
      if(celia){
        const setup=new AbortController()
        const cancel=()=>setup.abort()
        session.addEventListener('end',cancel,{once:true})
        try{await celia.compare(trial.people,setup.signal)}
        finally{session.removeEventListener('end',cancel)}
        if(active!==session)return
      }
    }
    profiler=new FrameProfiler3D(view)
    headsetBudget=attempt.preset==='auto'?headsetQuality3D(session.frameRate||72):undefined
    const direct=attempt.preset==='direct'||!!headsetBudget
    scale=attempt.scale
    // Reschedule only when the deadline expires. A session can stall after
    // successful draws, including after switching presets in Town Hall.
    const timeout=10000
    let lastDraw
    function checkTracking(){
      if(active!==session||session.visibilityState!=='visible')return
      const remaining=lastDraw+timeout-performance.now()
      if(remaining>0)attempt.timer=setTimeout(checkTracking,remaining)
      else {
        const setup=attempt.phase==='setup'
        void fail(session,Error(setup?'VR setup timed out. Retry entry.':'No tracked frame received. Recenter and retry.'))
      }
    }
    function guard(){
      clearTimeout(attempt.timer)
      previous=undefined
      lastDraw=performance.now()
      if(session.visibilityState==='visible')attempt.timer=setTimeout(checkTracking,timeout)
    }
    attempt.phase='setup'
    bank.dispose()
    headsetView=createHeadset(view,rig,beforeDraw)
    hovered.clear()
    headsetView.setLook(shell.settings.shading)
    xr=attachXR({renderer:{xr:headsetView},rig,press,up,exit:()=>void session.end(),
      grab:p=>{capture?.event(live.get(p),'squeeze',p);return grab(p)},
      release:p=>{capture?.event(live.get(p),'release',p);release(state,p)},
      cancel,menu:toggleBoard,turn,hit,live})
    guard()
    session.addEventListener('visibilitychange',()=>{if(session===active){attempt.interrupt();guard()}})
    const gl=canvas.getContext('webgl2')
    if(!gl.getContextAttributes()?.xrCompatible)await gl.makeXRCompatible()
    if(active!==session||attempt.error)return
    const space=await session.requestReferenceSpace('local-floor')
    if(active!==session||attempt.error)return
    capture.size=headsetView.start(session,scale,space,direct)
    capture.xrCapabilities=headsetView.capabilities
    recordQuality(attempt.preset)
    // Device setup has its own deadline. Start tracking time at the first frame request.
    guard()
    enter.disabled=false;enter.textContent='Exit VR'
    note.textContent='VR active · Grip grabs · Trigger selects'
    function render(ms,xrFrame){
      if(session!==active||capture.error)return
      try{
        if(headsetView.prepare(xrFrame,space)){
          frame(ms)
          lastDraw=performance.now()
        }
        session.requestAnimationFrame(render)
      }catch(error){fail(session,error)}
    }
    session.requestAnimationFrame(render)
  }catch(error){
    if(session)await fail(session,error)
    else{
      attempt.error=error.message||String(error)
      quality.disabled=false;enter.disabled=false
      note.textContent='VR unavailable: '+attempt.error
    }
  }
}
function recordTriangles(asset,info){
  if(info.meshes?.every(m=>m.triangles!==undefined))
    skinned.set(asset,info.meshes.reduce((n,m)=>n+(m.skinned?m.triangles:0),0))
}
async function init(){
  layout()
  const started=performance.now()
  await loadModels(loading,view,original?undefined:signal=>loadCelia(view,()=>actor(state,0),signal,$('detail')))
  assetLoadMs=performance.now()-started
  if(disposed)return
  if(!original)celia=loading.get('celia')
  for(const asset of models){
    const info=loading.get(asset).asset
    recordTriangles(info.id,info)
  }
  ready=true;raf=requestAnimationFrame(preview)
  note.textContent='Drag to look around · Select a walker to say hello'
  const available=await vrSupport
  enter.disabled=!available
  $('support').textContent=available?'VR headset ready':isSecureContext?'Desktop · immersive VR unavailable':'Desktop · VR requires HTTPS'
}
window.addEventListener('pagehide',e=>{
  if(e.persisted)return
  disposed=true
  cancelAnimationFrame(raf)
  observer.disconnect()
  clearTimeout(capture?.timer)
  const session=active
  active=null
  void session?.end().catch(()=>{})
  releaseHeadset()
  bank.dispose()
  window.removeEventListener('keydown',keyboard)
  window.removeEventListener('blur',clearCursor)
  board.dispose()
  town.releaseScenery()
  fireworks?.dispose()
  editor.dispose()
  loading.dispose()
  view.dispose()
  shell.dispose()
})
init().catch(error=>{note.textContent=error.message;console.error(error)})
