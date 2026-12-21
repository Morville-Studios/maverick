import * as T from 'three'
import {createViewport} from '@morvillestudios/maverick-render3d'
import {surface} from '../bridge.js'
import {square,greet} from './square.js'
import {advance,actor,createTown,pads,release,select,timing,turns} from './model.js'
import {headset} from './headset.js'
import {attachXR} from './xr.js'

const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),note=$('note')
const town=square(),state=createTown()
const desktopTiming=timing(),sessions=[]
let capture
// Set context attributes before the viewport acquires this canvas.
if(navigator.xr)canvas.getContext('webgl2',{xrCompatible:true,alpha:true,antialias:false})
const view=createViewport(canvas), renderer=surface(canvas)
const rig=new T.Group(), headsetView=headset(renderer,rig), ray=new T.Raycaster()
const desktop={id:'mouse'},mouse=new T.Vector2()
const live=new Map()
let savedCamera,previous,angle=0,pitch=-.14,drag,ready=false,raf,scale=1
town.root.add(rig)

function layout(){
  if(active||!canvas.clientWidth||!canvas.clientHeight)return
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
  if(action==='exit'){active?.end();return true}
  if(action==='left'||action==='right'){turn(action==='left'?1:-1);return true}
  if(!select(state,action,pointer))return false
  if(state.last==='teleport'){angle=0;pitch=-.14}
  note.textContent=state.last==='teleport'?'Moved to marker '+(state.pad+1):action==='ball'?'Release to drop':'Hello!'
  return true
}
const up=source=>release(state,source)
const xr=attachXR({renderer:{xr:headsetView},rig,town,press,up,turn,hit,live})
renderer.present=(scene,camera,draw)=>{
  if(town.root.parent!==scene)scene.add(town.root)
  savedCamera=camera
  const restore=greet(scene,current,state)
  try{if(active)headsetView.draw(draw);else draw(camera)}finally{restore()}
}
let current=[]
function frame(ms) {
  if(!ready)return
  const elapsed=previous===undefined?0:ms-previous
  previous=ms
  const session=active
  if(session&&view.status!=='ready')throw Error('Renderer '+view.status)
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
    nodes:[],actors:current,sun:{position:[5,9,5],intensity:2.15,shadows:scale>=1},ambient:1.65,background:0x8dd8f5})
  const moving=session && xr.turning
  if(session && !stats.draws)throw Error('Empty headset frame')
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
  if(!ready||active)return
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
    sessions:sessions.map(({scale,preset,input,timing,size,drawn,error})=>({size,drawn,error,scale,preset,shadows:scale>=1,input:[...input],frames:timing.report()}))},null,2)],{type:'application/json'}))
  a.download='town-timings.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
}
const enter=$('enter'),quality=$('quality')
let active=null
function resume(session){
  if(session!==active)return
  clearTimeout(capture?.timer)
  const reason=capture?.error
  headsetView.stop();xr.reset()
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
  let session
  try{
    session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor'],optionalFeatures:['hand-tracking']})
    active=session
    session.addEventListener('end',()=>resume(session),{once:true})
    cancelAnimationFrame(raf);up(desktop);previous=undefined;drag=null
    quality.disabled=true
    const direct=quality.value==='direct'
    scale=direct?1:Number(quality.value)
    capture={scale,preset:quality.value,input:new Set(),timing:timing(),drawn:0}
    sessions.push(capture)
    const guard=()=>{
      clearTimeout(capture.timer)
      if(session.visibilityState!=='hidden')
        capture.timer=setTimeout(()=>fail(session,Error('No tracked frame received. Recenter and retry.')),10000)
    }
    guard()
    session.addEventListener('visibilitychange',()=>{if(session===active)guard()})
    const gl=renderer.getContext()
    if(!gl.getContextAttributes()?.xrCompatible)await gl.makeXRCompatible()
    const space=await session.requestReferenceSpace('local-floor')
    if(active!==session)return
    capture.size=headsetView.start(session,scale,space,direct)
    enter.disabled=false;enter.textContent='Exit VR'
    function render(ms,xrFrame){
      if(session!==active||capture.error)return
      try{
        if(headsetView.prepare(xrFrame,space)){
          frame(ms)
          if(!capture.drawn){
            const code=gl.getError()
            if(code)throw Error('WebGL error '+code)
          }
          capture.drawn++
          clearTimeout(capture.timer)
        }
        session.requestAnimationFrame(render)
      }catch(error){fail(session,error)}
    }
    session.requestAnimationFrame(render)
  }catch(error){
    if(session)await fail(session,error)
    else{enter.disabled=false;note.textContent='VR unavailable: '+error.message}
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
