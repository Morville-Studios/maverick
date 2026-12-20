import {createViewport} from '@morvillestudios/maverick-render3d'
import {surface} from '../bridge.js'
import {createCameraBank,frameSeconds} from '../views.js'
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const viewport=createViewport(canvas,{studio:true}),renderer=surface(canvas)
const bank=createCameraBank(viewport,renderer)
const rate={numerator:24,denominator:1}
const cameras={
  wide:{position:[0,1.38,4],target:[0,1,0],fov:.66},
  close:{position:[.44,1.64,1.35],target:[-.76,1.56,0],fov:.44},
  reaction:{position:[-.35,1.62,1.3],target:[.76,1.54,0],fov:.42}
}
const box=(id,position,scale,color)=>({id,position,scale,shape:'box',color,receiveShadow:true})
const nodes=[
  box('floor',[0,-.1,0],[14,.2,10],0x9f7657),
  box('wall',[0,2,-2.6],[14,5,.2],0x374c61),
  box('window',[0,2,-2.44],[1.52,2,.1],0xebb887),
  box('frame',[0,2,-2.36],[.06,2,.1],0x473329),
  box('rail',[0,2,-2.36],[1.52,.05,.1],0x473329),
  box('seat',[0,.25,-1.5],[3.35,.5,.7],0x348384),
  box('back',[0,.55,-1.85],[3.35,1.1,.22],0x286366)
]
let sample,count=0,playing=false,start=0,request
function performanceAt(frame){
  const seconds=frameSeconds(frame,rate)
  count++
  return {nodes,ambient:1.6,background:0x475969,sun:{position:[3,6,4],intensity:2.75,shadows:true},
    camera:{...cameras.wide,kind:'perspective'},actors:[
      {id:'speaker',asset:'rowan',position:[-.76-Math.max(0,2-seconds)*.9,0,0],rotation:[0,1,0],
        motion:{clip:seconds<2?'walk':'idle',seconds}},
      {id:'listener',asset:'amara',position:[.76,0,0],rotation:[0,-1,0],motion:{clip:'idle',seconds:seconds+.43}}
    ]}
}
function present(index,choice=$('shot').value,reverse=false,cel=$('cel').checked){
  if(sample?.index!==index) sample={index,frame:performanceAt(index)}
  const shot=choice==='auto'?(index<48?'wide':index<90?'close':'reaction'):choice
  const views=(shot==='split'?['wide','close','reaction']:[shot]).map((id,i)=>({
    ...cameras[id],id,look:cel&&id==='reaction'?'cel':'realistic',
    rect:shot==='split'?[[0,0,.6,1],[.6,.5,.4,.5],[.6,0,.4,.5]][i]:[0,0,1,1]
  }))
  if(reverse)views.reverse()
  const result=bank.render(sample.frame,views)
  if(!result.draws)throw Error('Camera draw failed')
  $('status').textContent='Frame '+index+' / 144 · '+shot
  $('frame').value=index
  return {shot,count,evaluations:bank.evaluations,pose:JSON.stringify([viewport.joints('speaker'),viewport.joints('listener')])}
}
function stop(){
  cancelAnimationFrame(request);playing=false;$('play').textContent='Play'
}
function tick(ms){
  const frame=Math.min(144,Math.max(0,Math.floor((ms-start)*24/1000)))
  if(frame!==sample.index)present(frame)
  if(frame===144)stop()
  else request=requestAnimationFrame(tick)
}
async function init(){
  viewport.resize(canvas.width,canvas.height)
  for(const id of ['rowan','amara']){
    const response=await fetch('./'+id+'.glb')
    await viewport.loadGLB(id,await response.arrayBuffer())
  }
  $('shot').onchange=$('cel').onchange=()=>present(sample.index)
  $('frame').oninput=()=>{stop();present(Number($('frame').value))}
  $('restart').onclick=()=>{stop();present(0)}
  $('play').onclick=()=>{
    if(playing)return stop()
    playing=true;$('play').textContent='Pause'
    start=performance.now()-(sample.index===144?0:sample.index)*1000/24
    request=requestAnimationFrame(tick)
  }
  present(84)
  if(location.search==='?qa')window.probe=()=>{
    const digest=()=>{
      const gl=renderer.getContext()
      const pixels=new Uint8Array(canvas.width*canvas.height*4)
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      if(gl.getError())throw Error('WebGL readback failed')
      let hash=0
      for(const v of pixels)hash=Math.imul(hash,31)+v|0
      return hash
    }
    const a=present(84,'split'),first=digest()
    const b=present(84,'split',true),second=digest()
    const c=present(84,'split',false,false),third=digest()
    const d=present(84,'auto'),e=present(84,'reaction')
    present(0);present(24);present(120)
    const f=present(84,'split')
    return {order:first===second,look:third!==first,seek:f.pose===a.pose&&digest()===first,
      same:[b,c,d,e].every(x=>x.count===a.count&&x.evaluations===a.evaluations&&x.pose===a.pose),cut:d.shot,override:e.shot}
  }
  canvas.dataset.ready='yes'
}
window.addEventListener('pagehide',e=>{if(!e.persisted){stop();bank.dispose();viewport.dispose()}})
init().catch(e=>{$('status').textContent=e.message;console.error(e)})
