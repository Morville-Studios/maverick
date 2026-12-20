import * as T from 'three'
import {createViewport} from '@morvillestudios/maverick-render3d'
import {surface} from '../bridge.js'
import {square,greet} from './square.js'
import {advance,actor,createTown,pads,release,select,timing,turns} from './model.js'
import {attachXR} from './xr.js'

const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),note=$('note')
const town=square(),state=createTown()
const desktopTiming=timing(),sessions=[]
let capture
const view=createViewport(canvas), renderer=surface(canvas)
const rig=new T.Group(), eye=new T.PerspectiveCamera(), ray=new T.Raycaster()
const desktop={id:'mouse'},mouse=new T.Vector2()
const live=new Map()
let savedCamera,previous,angle=0,pitch=-.14,drag,ready=false,raf,scale=1
town.root.add(rig)
rig.add(eye)
function layout(){
  if(renderer.xr.isPresenting)return
  view.resize(canvas.clientWidth,canvas.clientHeight,Math.min(devicePixelRatio,1.6))
}
new ResizeObserver(layout).observe(canvas)
function turn(direction){
  state.yaw+=direction*turns
  state.last='turn'
}
function hit(pointer) {
  town.root.updateWorldMatrix(true,true)
  if(pointer===desktop){
    if(!savedCamera)return
    ray.setFromCamera(mouse,savedCamera)
  }else {
    pointer.updateWorldMatrix(true,false)
    ray.setFromXRController(pointer)
  }
  const contact=ray.intersectObjects(town.targets,false)[0]
  if(pointer.line)pointer.line.scale.z=contact?.distance??4
  if(state.owner===pointer){
    const v=ray.ray.at(1.25,new T.Vector3())
    v.y=Math.max(.2,v.y)
    state.ball=v.toArray()
  }
  return contact?.object.userData.action
}
function press(pointer) {
  const action=hit(pointer)
  if(action==='exit'){renderer.xr.getSession()?.end();return true}
  if(action==='left'||action==='right'){turn(action==='left'?1:-1);return true}
  if(!select(state,action,pointer))return false
  if(state.last==='teleport'){angle=0;pitch=-.14}
  note.textContent=state.last==='teleport'?'Moved to marker '+(state.pad+1):action==='ball'?'Release to drop':'Hello!'
  return true
}
const up=source=>release(state,source)
const xr=attachXR({renderer,rig,town,press,up,turn,hit,live})
renderer.present=(scene,camera,draw)=>{
  if(town.root.parent!==scene)scene.add(town.root)
  savedCamera=camera
  const restore=greet(scene,current,state)
  try{draw(renderer.xr.isPresenting?eye:camera)}finally{restore()}
}
let current=[]
function frame(ms) {
  if(!ready)return
  const elapsed=previous===undefined?0:ms-previous
  previous=ms
  const session=renderer.xr.getSession()
  const dt=Math.min(.08,Math.max(0,elapsed/1000))
  advance(state,dt)
  const [x,z]=pads[state.pad]
  rig.position.set(x,0,z);rig.rotation.y=state.yaw
  rig.updateMatrixWorld()
  current=[0,1,2].map(i=>actor(state,i))
  current.forEach((a,i)=>{
    const {hit,shadow}=town.people[i]
    const [x,,z]=a.position
    hit.position.set(x,.91,z);shadow.position.set(x,.025,z)
  })
  if(session)xr.update(dt)
  else if(state.owner===desktop)hit(desktop)
  town.prop.position.fromArray(state.ball)
  const yaw=state.yaw+angle
  const position=[x,1.64,z]
  const target=[x-Math.sin(yaw)*Math.cos(pitch),1.64+Math.sin(pitch),z-Math.cos(yaw)*Math.cos(pitch)]
  const stats=view.render({camera:{kind:'perspective',position,target,fov:1.15,near:.04,far:80},
    nodes:[],actors:current,sun:{position:[5,9,5],intensity:2.15,shadows:scale===1},ambient:1.65,background:0x8dd8f5})
  const moving=session && xr.turning
  if(session && capture){
    for(const source of live.values())capture.input.add(source.handedness+' '+(source.hand?'hand':'controller'))
    capture.timing.add(state.last==='walk'&&moving?'head':state.last,elapsed,session.frameRate??0)
  }else desktopTiming.add(state.last,elapsed,0)
  state.last='walk'
  canvas.dataset.draws=stats.draws
  if(location.search==='?qa'){
    const project=v=>{
      const p=v.clone().project(savedCamera)
      const r=canvas.getBoundingClientRect()
      return [r.x+(1+p.x)*r.width/2,r.y+(1-p.y)*r.height/2]
    }
    canvas.dataset.points=JSON.stringify([town.people[0].hit,town.prop,town.targets.find(m=>m.userData.action==='pad1')].map(m=>project(m.position)))
  }
  canvas.dataset.pad=state.pad
  canvas.dataset.held=state.owner!==null
  canvas.dataset.waving=state.wave.filter(t=>t>state.time).length
}
function preview(ms){frame(ms);raf=requestAnimationFrame(preview)}
function cursor(e){
  const rect=canvas.getBoundingClientRect()
  mouse.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
}
canvas.onpointerdown=e=>{
  if(!ready||renderer.xr.isPresenting)return
  canvas.setPointerCapture(e.pointerId)
  cursor(e)
  if(!press(desktop))drag=[e.clientX,e.clientY]
}
canvas.onpointermove=e=>{
  cursor(e)
  if(!drag)return
  angle-=(e.clientX-drag[0])*.005
  pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.005,-1.12,.75)
  drag=[e.clientX,e.clientY];state.last='turn'
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=null;up(desktop)}
window.addEventListener('blur',()=>{drag=null;up(desktop)})
$('left').onclick=()=>turn(1)
$('right').onclick=()=>turn(-1)
$('report').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({agent:navigator.userAgent,desktop:desktopTiming.report(),
    sessions:sessions.map(({scale,input,timing})=>({scale,shadows:scale===1,input:[...input],frames:timing.report()}))},null,2)],{type:'application/json'}))
  a.download='town-timings.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
}
const enter=$('enter'),quality=$('quality')
let active=null
function resume(){
  capture=null;active=null;previous=undefined;renderer.xr.setAnimationLoop(null);xr.reset()
  renderer.xr.enabled=false;scale=1;quality.disabled=false;enter.disabled=false;enter.textContent='Enter VR'
  layout();cancelAnimationFrame(raf);raf=requestAnimationFrame(preview)
}
enter.onclick=async()=>{
  if(active){await active.end();return}
  enter.disabled=true
  try{
    const session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor'],optionalFeatures:['hand-tracking']})
    active=session
    session.addEventListener('end',()=>queueMicrotask(resume),{once:true})
    cancelAnimationFrame(raf);up(desktop);previous=undefined
    renderer.xr.enabled=true;scale=Number(quality.value)
    renderer.xr.setFramebufferScaleFactor(scale)
    await renderer.xr.setSession(session)
    if(active!==session)return
    capture={scale,input:new Set(),timing:timing()}
    sessions.push(capture)
    quality.disabled=true;enter.disabled=false;enter.textContent='Exit VR'
    renderer.xr.setAnimationLoop(frame)
  }catch(error){
    if(active)await active.end().catch(resume)
    enter.disabled=false;note.textContent='VR unavailable: '+error.message
  }
}
async function init(){
  layout()
  for(const asset of ['rowan','amara']){
    const r=await fetch('./'+asset+'.glb')
    if(!r.ok)throw Error(asset+' asset unavailable')
    await view.loadGLB(asset,await r.arrayBuffer())
  }
  ready=true;raf=requestAnimationFrame(preview)
  note.textContent='Drag to look around · Select a walker to say hello'
  const available=isSecureContext && await navigator.xr?.isSessionSupported('immersive-vr').catch(()=>false)
  enter.disabled=!available
  $('support').textContent=available?'VR headset ready':isSecureContext?'Desktop · immersive VR unavailable':'Desktop · VR requires HTTPS'
}
init().catch(error=>{note.textContent=error.message;console.error(error)})
