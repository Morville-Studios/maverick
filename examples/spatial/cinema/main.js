import {LoadingSession,mountGameShell} from '@morvillestudios/maverick'
import {models,loadModels} from '../models.js'
import {createViewport} from '@morvillestudios/maverick/render3d'
import {cameraTrack3D,timedTravel3D,temperatureFromWarmth,createCameraBank,frameSeconds,parseCube,scopes,captureRange,captureTake} from '@morvillestudios/maverick/cinematic'
import {PreviewQuality3D,ParticleEmitter3D,FrameProfiler3D,facialTrack3D} from '@morvillestudios/maverick/production'
import {skyline,rooftop} from './sunset.js'
import {referenceVideo} from './reference.js'
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
let pausedAt,budget,lastPreview,reference
const shell=mountGameShell($('display'),{
  title:'Camera study',profile:'manual',independentResolution:true,storageKey:'camera-study',aspectRatio:2,shading:'original',brightness:100,shadows:true,
  onSettings(settings){
    budget=PreviewQuality3D.fromProfile(settings.profile,budget)
    lastPreview=undefined

    layout()
    $('cel').disabled=settings.shading!=='original'
    if(sample){
      if(sample.frame.sun.shadows!==settings.shadows){
        sample.frame={...sample.frame,sun:{...sample.frame.sun,shadows:settings.shadows}}
      }
      present(sample.index)
    }
  },
  onMenuChange(open){
    if(!playing)return
    if(open){
      reference?.pause()
      lastPreview=undefined
      pausedAt=performance.now()
      cancelAnimationFrame(request)
    }else if(pausedAt!==undefined){
      reference?.play()
      start+=performance.now()-pausedAt
      pausedAt=undefined
      request=requestAnimationFrame(tick)
    }
  }
})
budget=PreviewQuality3D.fromProfile(shell.settings.profile)
const loading=new LoadingSession(budget?.loading??{concurrency:1})
shell.surface.append(canvas)
function layout(){viewport.resize(1200,600,shell.settings.renderScale)}
const viewport=createViewport(canvas,{studio:true,authoredCel:true})
const profiler=new FrameProfiler3D(viewport)
const sky=skyline()
const blossoms=new ParticleEmitter3D({preset:'petals',seed:51,count:52,position:[0,3.5,-1.15],
  radius:2.32,height:3.6,lifetime:7.2,wind:[.22,0,0],size:.102})
const outside=()=>$('set').value==='roof'
const bank=createCameraBank(viewport,scene=>outside()?sky.attach(scene):undefined)
const rate={numerator:24,denominator:1}
const cameras={
  wide:{position:[0,1.38,4],target:[0,1,0],fov:.66},
  close:{position:[.44,1.64,1.35],target:[-.76,1.56,0],fov:.44},
  reaction:{position:[-.35,1.62,1.3],target:[.76,1.54,0],fov:.42}
}
const approach=timedTravel3D([-2.56,0,0],[-.76,0,0],{duration:2,stride:.9})
const moves=Object.fromEntries(Object.entries(cameras).map(([id,view])=>[
  id,cameraTrack3D({...view,id,rect:[0,0,1,1]},[{at:0,dolly:0},{at:6,dolly:id==='wide'?.85:.26}],{space:'camera'})
]))
const box=(id,position,scale,color)=>({id,position,scale,shape:'box',color,receiveShadow:true})
const terrace=rooftop(box)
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
const reactions={}
let precisePortrait=true
let gradeLut,sample,count=0,playing=false,start=0,request
function performanceAt(frame,seconds=frameSeconds(frame,rate)){
  count++
  const walk=approach(seconds)
  return {nodes:outside()?[...terrace,...blossoms.nodes('petal',seconds)]:nodes,ambient:outside()?2:1.6,background:0x475969,sun:{position:[3,6,4],intensity:2.75,shadows:shell.settings.shadows},
    camera:{...cameras.wide,kind:'perspective'},actors:[
      {id:'speaker',asset:'rowan',colors:{top:0xa13f27,Hood:0xa13f27},position:walk.position,rotation:[0,1,0],
        motion:{clip:seconds<2?'walk':'idle',seconds:seconds<2?walk.cycles:seconds}},
      reactions[$('listenerModel').value]({id:'listener',asset:$('listenerModel').value,position:[.76,0,0],rotation:[0,-1,0],motion:{clip:'idle',seconds:seconds+.43}},seconds*24)
    ]}
}
function present(index,choice=$('shot').value,reverse=false,cel=$('cel').checked,preview=true){
  if(sample?.index!==index) sample={index,frame:profiler.time('animation',()=>performanceAt(index))}
  const shot=choice==='auto'?(index<48?'wide':index<90?'close':'reaction'):choice
  const views=(shot==='split'?['wide','close','reaction']:[shot]).map((id,i)=>({
    ...($('move').checked?moves[id](frameSeconds(index,rate)):cameras[id]),id,look:shell.settings.shading==='original'?(outside()&&id==='wide'?'anime':cel&&id==='reaction'?'cel':'realistic'):shell.settings.shading,
    rect:shot==='split'?[[0,0,.6,1],[.6,.5,.4,.5],[.6,0,.4,.5]][i]:[0,0,1,1]
  }))
  $('guide').textContent=views.map(v=>({wide:'Wide',close:'Speaker',reaction:'Reaction'})[v.id]+' · '+v.look).join('     /     ')+' — Change the style in Graphics → Shading.'
  const grade=$('grade').value
  if(grade!=='clean')for(const panel of views)panel.settings={
    lamp:grade==='window'?0:6,window:grade==='lamp'?0:4,contacts:.52,fill:.55,
    rolloff:.9,exposure:-.42,focus:panel.id==='wide'?4:1.65,aperture:2.4,vignette:.19}
  for(const panel of views){
    if(grade==='portrait')Object.assign(panel.settings,{float32Blend:precisePortrait,detail:true,environment:.42,volume:.062,key:4,halation:.2,squeeze:1.4,breathing:.04})
    if(grade==='sun')Object.assign(panel.settings,{environment:.3,hour:16.5,cascades:true})
    if($('subject').value){
      panel.focusOn={actor:$('subject').value,joint:'head'}
      panel.settings={...panel.settings,aperture:1.4}
    }
    const shadowStrength=Number($('shadow').value)
    if(panel.look==='anime'||shadowStrength!==.8)
      panel.settings={...panel.settings,shadowStrength,rim:Number($('rim').value)}
    const warmth=Number($('warmth').value)
    if(warmth||panel.settings?.aperture||panel.look==='anime')panel.settings={
      ...panel.settings,temperature:temperatureFromWarmth(warmth),
      depthAwareFocus:$('depth').checked,brushSpace:'surface'
    }
    panel.lut=gradeLut
  }
  if(reverse)views.reverse()
  const shadowSize=budget?.settings.shadowSize
  if(sample.frame.sun.shadowSize!==shadowSize){
    sample.frame={...sample.frame,sun:{...sample.frame.sun,shadowSize}}
  }
  const frame=preview&&!capture&&reference?.loaded?reference.preview(sample.frame):sample.frame
  const result=profiler.measure(sample.index,()=>{
    try{return bank.render(frame,views)}
    catch(error){
      // Some WebGL2 devices cannot blend four-sample floating-point portraits.
      if(grade!=='portrait'||!precisePortrait||!error.message?.startsWith('float32Blend unavailable'))throw error
      precisePortrait=false
      for(const panel of views)delete panel.settings.float32Blend
      return bank.render(frame,views)
    }
  },index)
  const report=profiler.report(),last=report.samples.at(-1)
  const gpu=report.samples.findLast(s=>s.gpuMs!==null)
  $('timing').textContent=views.length+' view'+(views.length===1?'':'s')+' · '+last.draws+' draws · '+last.submitMs.toFixed(1)+' ms CPU · p95 '+report.p95Ms.toFixed(1)+' ms · '+(gpu?gpu.gpuMs.toFixed(1)+' ms GPU':'GPU n/a')
  if(!result.draws)throw Error('Camera draw failed')
  $('status').textContent='Frame '+index+' / 144 · '+shot
  $('frame').value=index
  return {shot,views,count,evaluations:bank.evaluations,pose:JSON.stringify([viewport.joints('speaker'),viewport.joints('listener')])}
}
function stop(){
  reference?.pause()
  lastPreview=undefined
  pausedAt=undefined
  cancelAnimationFrame(request);playing=false;$('play').textContent='Play'
}
function tick(ms){
  // The film advances at 24 fps. Measure display cadence even between film samples.
  if(lastPreview!==undefined&&ms>lastPreview)
    budget?.observe(ms-lastPreview,{hidden:document.hidden,synchronized:true})
  lastPreview=ms
  const frame=Math.min(144,Math.max(0,Math.floor((ms-start)*24/1000)))
  if(frame!==sample.index)present(frame)
  if(frame===144)stop()
  else request=requestAnimationFrame(tick)
}
$('check').disabled=true
let capture,closed=false
function setupTest(){
  const dialog=$('sequence'),button=$('run'),cancel=$('cancel'),results=$('results')
  $('move').onchange=$('depth').onchange=$('warmth').oninput=$('rim').oninput=$('shadow').oninput=()=>present(sample.index)
  let next=0
  const reset=()=>{
    next=0
    $('completion').value=0
    results.textContent='Ready'
    button.textContent='Start'
  }
  $('length').onchange=$('size').onchange=reset
  $('check').onclick=()=>{stop();reset();dialog.showModal()}
  cancel.onclick=()=>capture?capture.abort():dialog.close()
  dialog.oncancel=e=>{if(capture){e.preventDefault();capture.abort()}}
  button.onclick=async()=>{
    if(capture)return
    const width=Number($('size').value),height=width*9/16
    const end=Number($('length').value)*24
    const current=sample.index
    const controller=new AbortController()
    capture=controller
    button.disabled=$('size').disabled=$('length').disabled=true
    cancel.textContent='Stop'
    $('completion').max=end
    try{
      const views=present(current).views
      // Reuse camera definitions for the sequence. Auto cuts follow the take.
      const auto=$('shot').value==='auto'
      const selected=auto?['wide','close','reaction'].map(id=>present(current,id).views):[views]
      viewport.resize(width,height,1)
      results.textContent='Rendering…'
      await captureTake({bank,start:next,end,rate,width,height,signal:controller.signal,yieldEvery:1,
        sample(index){
          const frame=index%144
          return {frame:performanceAt(frame),views:selected[!auto||frame<48?0:frame<90?1:2]}
        },
        write({images}){
          if(!images.beauty.rgba.some(Boolean))throw Error('Empty frame')
        },
        progress(report){
          next=report.next
          $('completion').value=next
          results.textContent=next+' / '+end+' frames · '+report.fps.toFixed(1)+' fps · slowest '+Math.round(report.slowestMs)+' ms'
        }
      })
      if(controller.signal.aborted&&next<end)results.textContent='Stopped at frame '+next
    }catch(error){results.textContent='Stopped at frame '+next+'. '+error.message}
    finally{
      capture=undefined
      button.disabled=$('size').disabled=$('length').disabled=false
      if(next===end)next=0
      button.textContent=next?'Resume':'Start'
      cancel.textContent='Close'
      if(!closed){layout();present(current)}
    }
  }
}
async function init(){
  layout()
  await loadModels(loading,viewport)
  if(closed)return
  for(const id of models){
    const {asset:info}=loading.get(id)
    if(id!=='rowan')reactions[id]=facialTrack3D(info,[{
      name:'answer',joints:{head:[.26,-.09,.06]},
      keys:[{frame:86,weight:0},{frame:96,weight:1},{frame:104,weight:-.25},{frame:114,weight:0}]
    }])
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
    stop();present(sample.index,undefined,false,undefined,false)
    const a=document.createElement('a')
    a.download='maverick-'+sample.index+'.png';a.href=canvas.toDataURL();a.click()
    if(reference.loaded)present(sample.index)
  }
  $('listenerModel').onchange=$('set').onchange=()=>{
    const index=sample.index
    sample=undefined
    present(index)
  }
  $('subject').onchange=$('grade').onchange=$('shot').onchange=$('cel').onchange=()=>present(sample.index)
  $('frame').oninput=()=>{stop();present(Number($('frame').value))}
  $('restart').onclick=()=>{stop();present(0)}
  $('play').onclick=()=>{
    if(playing)return stop()
    reference.play()
    playing=true;$('play').textContent='Pause'
    start=performance.now()-(sample.index===144?0:sample.index)*1000/24
    request=requestAnimationFrame(tick)
  }
  present(84)
  reference=referenceVideo($('check').parentElement,()=>{
    if(!capture&&!closed){stop();present(sample.index)}
  })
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
    const grade=$('grade').value
    $('grade').value='portrait'
    const controls=()=>{
      present(84,'close')
      return digest()
    }
    const base=controls()
    $('move').checked=true
    const push=controls()
    $('move').checked=false
    $('warmth').value='.5'
    const warm=controls()
    $('warmth').value='0'
    $('depth').checked=false
    const blur=controls()
    $('depth').checked=true
    if(new Set([base,push,warm,blur]).size!==4||controls()!==base)
      throw Error('Camera push, warmth and focus must change the frame and reset cleanly')
    $('grade').value=grade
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
    }finally{layout()}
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
    }finally{lut.dispose();layout();present(84)}
  }
  setupTest()
  $('check').disabled=false
  canvas.dataset.ready='yes'
}
window.addEventListener('pagehide',e=>{if(!e.persisted){closed=true;capture?.abort();stop();reference?.dispose();gradeLut?.dispose();bank.dispose();sky.dispose();blossoms.dispose();loading.dispose();viewport.dispose();shell.dispose()}})
init().catch(e=>{$('status').textContent=e.message;console.error(e)})
