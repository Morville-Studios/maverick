import {createViewport} from '@morvillestudios/maverick-render3d'
import {createCameraBank,frameSeconds,parseCube,scopes,captureRange} from '@morvillestudios/maverick-render3d/cinematic'
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const viewport=createViewport(canvas,{studio:true})
const bank=createCameraBank(viewport)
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
const walnut=0x462c23,brass=0xba8350
for(const side of [-1,1]){
  nodes.push(box('arm'+side,[1.63*side,.45,-1.52],[.22,.65,.79],0x194649))
  nodes.push(box('curtain'+side,[side*.98,1.89,-2.27],[.38,2.6,.14],0x824437))
  for(let i=0;i<5;i++)nodes.push(box('fold'+side+i,[side*(.8+.09*i),1.89,-2.17],[.045,2.59,.08],0xa75d40))
}
for(let i=0;i<3;i++)nodes.push(box('pillow'+i,[(i-1)*.98,.86,-1.67],[.96,.68,.23],0x245453))
nodes.push(box('sill',[0,.98,-2.29],[2,.08,.34],walnut),
  box('trim',[0,.09,-2.35],[12,.18,.12],walnut),
  box('side-table',[-2,.64,-1.29],[.67,.08,.68],walnut),
  box('table-foot',[-2,.32,-1.29],[.31,.64,.34],0x744931),
  box('brass',[-2,1.07,-1.29],[.055,.79,.055],brass),
  {...box('lamp',[-2,1.43,-1.29],[.55,.49,.55],0xffdf9a),shape:'sphere',castShadow:false},
  box('shelves',[2.18,1.25,-2.25],[1.55,2.5,.32],walnut))
for(let j=0;j<4;j++){
  nodes.push(box('shelf'+j,[2.18,.26+j*.54,-1.98],[1.61,.054,.42],0x8b573e))
  for(let i=0;i<9;i++){
    const height=.25+((i*3+j)%5)*.04
    nodes.push(box('book'+i+j,[1.56+i*.14,.29+j*.54+height/2,-1.99],[.125,height,.23],
      [0x8c3531,0xc89557,0x315c65,0x927651,0x465071][(i+j*2)%5]))
  }
}
let gradeLut,sample,count=0,playing=false,start=0,request
function performanceAt(frame,seconds=frameSeconds(frame,rate)){
  count++
  return {nodes,ambient:1.6,background:0x475969,sun:{position:[3,6,4],intensity:2.75,shadows:true},
    camera:{...cameras.wide,kind:'perspective'},actors:[
      {id:'speaker',asset:'rowan',colors:{top:0xa13f27,Hood:0xa13f27},position:[-.76-Math.max(0,2-seconds)*.9,0,0],rotation:[0,1,0],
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
  const grade=$('grade').value
  if(grade!=='clean')for(const panel of views)panel.settings={
    lamp:grade==='window'?0:6,window:grade==='lamp'?0:4,contacts:.52,fill:.55,
    rolloff:.9,exposure:-.42,focus:panel.id==='wide'?4:1.65,aperture:2.4,vignette:.19}
  for(const panel of views){
    if(grade==='portrait')Object.assign(panel.settings,{detail:true,environment:.42,volume:.062,key:4,halation:.2,squeeze:1.4,breathing:.04})
    if(grade==='sun')Object.assign(panel.settings,{environment:.3,hour:16.5,cascades:true})
    if($('subject').value){
      panel.focusOn={actor:$('subject').value,joint:'head'}
      panel.settings={...panel.settings,aperture:1.4}
    }
    panel.lut=gradeLut
  }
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
  $('lut').onchange=async e=>{
    const file=e.target.files[0]
    if(!file)return
    stop()
    try{
      if(file.size>16*1024*1024)throw Error('LUT exceeds 16 MB')
      const lut=parseCube(await file.text())
      gradeLut?.dispose();gradeLut=lut;present(sample.index)
    }catch(e){$('status').textContent=e.message}
  }
  $('clear').onclick=()=>{gradeLut?.dispose();gradeLut=undefined;$('lut').value='';present(sample.index)}
  $('still').onclick=()=>{
    stop();present(sample.index)
    const a=document.createElement('a')
    a.download='maverick-'+sample.index+'.png';a.href=canvas.toDataURL();a.click()
  }
  $('subject').onchange=$('grade').onchange=$('shot').onchange=$('cel').onchange=()=>present(sample.index)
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
      const gl=canvas.getContext('webgl2')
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
  if(location.search==='?qa')window.captureProbe=async()=>{
    const panels=[{id:'a',...cameras.wide,fov:1.45,rect:[0,0,1,1]}]
    const results={}
    const before=bank.evaluations
    for(const name of ['alpha','depth','normal','id','beauty']){
      const {rgba,labels}=bank.capture(sample.frame,panels,name)
      const colors=new Set(new Uint32Array(rgba.buffer))
      if(colors.size<2||name==='id'&&!Object.keys(labels).length)throw Error('Empty '+name)
      results[name]=colors.size
    }
    if(bank.evaluations!==before)throw Error('Capture evaluated a second time')
    const hashes=[]
    for(const grade of ['lamp','window','dusk','clean']){
      $('grade').value=grade
      present(84,'split')
      const gl=canvas.getContext('webgl2')
      const bytes=new Uint8Array(canvas.width*canvas.height*4)
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
      if(gl.getError())throw Error('WebGL readback failed')
      let hash=0
      for(const n of bytes)hash=(hash*31+n)|0
      hashes.push(hash)
    }
    if(new Set(hashes).size!==4)throw Error('Lighting did not change image')
    const controller=new AbortController(),written=[]
    const job={start:119,end:122,rate:24,sample:performanceAt,
      render:state=>bank.capture(state,panels),write:async({index,images,audioStart})=>{
        if(images.beauty.rgba.length!==1920*1080*4||audioStart!==index*2000)throw Error('bad HD frame')
        written.push(index)
        if(index===119)controller.abort()
      }}
    viewport.resize(1920,1080,1)
    try{
      const checkpoint=await captureRange({...job,signal:controller.signal})
      if(checkpoint.next!==120||checkpoint.complete)throw Error('checkpoint')
      await captureRange({...job,start:checkpoint.next})
      if(written.join()!=='119,120,121')throw Error('frame order')
    }finally{viewport.resize(1200,600,1)}
    $('grade').value='dusk'
    present(84,'split')
    return {results,written,hdr:bank.hdr}
  }
  if(location.search==='?qa')window.finishProbe=async()=>{
    const times={},start=performance.now()
    const frame=performanceAt(84)
    const panel={...cameras.wide,rect:[0,0,1,1],id:'master'}
    const shot=(v={},channel='beauty',options={})=>bank.capture(frame,[{...panel,...v}],channel,options)
    const checksum=({rgba})=>rgba.reduce((a,b)=>Math.imul(a,31)+b|0,0)
    const glass={detail:true,environment:.45,lamp:3,window:3,fill:.2,key:6,volume:.075,rolloff:.65,halation:.4,distortion:.06,aperture:1.4,squeeze:1.4,breathing:.08}
    viewport.resize(360,200,1)
    const lut=parseCube('LUT_3D_SIZE 2\n1 0 0\n0 0 0\n1 1 0\n0 1 0\n1 0 1\n0 0 1\n1 1 1\n0 1 1')
    try{
      const base=checksum(shot()),neutral=checksum(shot({settings:{}}))
      const variants={tracking:{track:{actor:'speaker',joint:'head',boom:[0,0,2]}},grade:{lut},cascade:{settings:{cascades:true,hour:16}},
        focus:{settings:glass,focusOn:{actor:'speaker',joint:'head'}},
        studio:{settings:{detail:true,environment:.4}},
        fog:{settings:{volume:.1,key:8}},film:{settings:{distortion:.22,halation:.4,grain:.02}},
        sky:{settings:{hour:19}},clear:{transparent:true,fov:1.45}}
      for(const [name,v] of Object.entries(variants)){
        const t=performance.now()
        const image=shot(v)
        if(name==='clear'&&![0,255].every(a=>image.rgba.some((b,i)=>i%4===3&&b===a)))throw Error('Missing transparency')
        times[name]=Math.round(performance.now()-t)
        if(checksum(image)===neutral||!scopes(image).histogram.some(Boolean))throw Error('Inactive '+name)
      }
      if(checksum(shot())!==base)throw Error('Look leaked')
      const previous=bank.reference(performanceAt(12),[panel])
      const motion=shot({},'motion',{previous})
      if(!motion.rgba.some((b,i)=>i%4===0&&b>135))throw Error('No displacement')
      const shadow=shot({},'shadow')
      if(!shadow.rgba.some((b,i)=>i%4===0&&b>0))throw Error('No shadows')
      const blur=await bank.expose({frame:20,rate:24,count:3},seconds=>({frame:performanceAt(0,seconds),views:[panel]}))
      if(!blur.rgba.some(Boolean))throw Error('Exposure')
      viewport.resize(3840,2160,1)
      const uhd=shot()
      if(uhd.width!==3840||uhd.height!==2160||!uhd.rgba.some((n,i)=>i%4===0&&n))throw Error('4K unavailable')
      return {times,seconds:(performance.now()-start)/1000,uhd:[uhd.width,uhd.height]}
    }finally{lut.dispose();viewport.resize(1200,600,1);present(84)}
  }
  canvas.dataset.ready='yes'
}
window.addEventListener('pagehide',e=>{if(!e.persisted){stop();gradeLut?.dispose();bank.dispose();viewport.dispose()}})
init().catch(e=>{$('status').textContent=e.message;console.error(e)})
