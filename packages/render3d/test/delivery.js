import {createViewport,layoutScreenText,snapshotScreenImage,screenTextRuns} from '@morvillestudios/maverick/render3d'
import {ParticleEmitter3D,FrameProfiler3D} from '@morvillestudios/maverick/production'
import {accumulate,createCameraBank,safeAreas,shutterSamples} from '/dist/cinematic/index.js'

function check(ok,message){if(!ok)throw Error(message)}
function pixel({width,rgba},x,y){
  const i=4*(y*width+x)
  return [...rgba.subarray(i,i+4)]
}

export async function verify(){
  const canvas=document.querySelector('canvas')
  const w=192,h=192
  const view=createViewport(canvas)
  view.resize(w,h)
  const bank=createCameraBank(view)
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:Math.PI/2}
  const panels=[{...camera,id:'main',rect:[0,0,1,1]}]
  const frame={nodes:[],camera,background:0x122135}
  const output={width:w,height:h,rgba:new Uint8ClampedArray(w*h*4)}
  const image=new OffscreenCanvas(8,8)
  const paint=image.getContext('2d')
  const sprite={x:0,y:0,width:36,height:36,image,dynamic:true}
  const title={x:5,y:120,width:182,height:56,font:'14px sans-serif',text:'Weather • 天気 • 🌧️'.repeat(10),
    textStyle:{align:'center',lineHeight:24,overflow:'ellipsis',outline:{width:1,color:'black'},
      shadow:{blur:2,x:1,y:2,color:'#000'}}}
  const screen={width:w,height:h,items:[sprite,title]}
  const request={frame:12,rate:24,finalScreen:screen,target:output}
  const sample=()=>({frame,views:panels})
  const report={}
  try{
    const target={...frame,nodes:[{id:'test',shape:'box',position:[0,0,0],color:0xec5e33}]}
    const split=[{...camera,id:'a',rect:[0,0,.5,1]},{...camera,id:'b',rect:[.5,0,.5,1]}]
    const baseline=bank.render(target,panels)
    const evaluations=bank.evaluations
    const cached=bank.render(target,split)
    check(bank.evaluations===evaluations,'Panels should reuse the evaluated scene')
    check(baseline.draws>0&&cached.draws===2*baseline.draws&&cached.triangles===2*baseline.triangles,
      'Cached camera statistics missed a panel')
    const ink=[{...panels[0],look:'anime'}]
    const painted=bank.render({...target},ink)
    check(painted.draws>baseline.draws&&painted.triangles>baseline.triangles,'Lost geometry before postprocessing')
    const meter=new FrameProfiler3D(view)
    try{
      const measured=meter.measure(0,()=>bank.render(target,ink))
      const sample=meter.report().samples[0]
      check(sample.draws===painted.draws&&sample.triangles===painted.triangles&&measured.draws===sample.draws,
        'Camera and frame profiler disagree')
    }finally{meter.dispose()}
    const single=bank.render(target,panels)
    check(single.draws===baseline.draws&&single.triangles===baseline.triangles,'Counts leaked across renders')
    let rejected=false
    try{bank.render(target,[{...panels[0],rect:[0,0,.00001,1]}])}
    catch(e){rejected=e.message.includes('smaller than one pixel')}
    check(rejected&&view.render(target).draws===baseline.draws,'Failed panel left counters accumulating')
    report.panelDraws=[baseline.draws,cached.draws,painted.draws]
    const first=bank.capture(target,panels,'beauty',{precompile:true})
    check(first.rgba.some((v,i)=>i%4===0&&v>50),'Prepared mesh missing')
    const repeat=bank.capture({...target},panels)
    check(first.rgba.every((value,i)=>value===repeat.rgba[i]),'Shader preparation changed the image')
    for(const count of [2,5,1,2]){
      const settings={frame:12,rate:24,seed:11,count}
      const colorSample=seconds=>({frame:{...frame,background:Math.floor(seconds*0xffffff)},views:panels})
      const reference=await accumulate(shutterSamples(settings),({seconds,jitter})=>{
        const pose=colorSample(seconds)
        return bank.capture(pose.frame,pose.views.map(v=>({...v,jitter})))
      })
      const actual=await bank.expose(settings,colorSample)
      check(reference.rgba.every((v,i)=>v===actual.rgba[i]),'Cached exposure changed RGBA bytes')
    }
    paint.fillStyle='#ff0000'
    paint.fillRect(0,0,8,8)
    let reference
    for(const count of [1,2,8]){
      let draws=0
      const finalScreen={...screen,get items(){draws++;return screen.items}}
      const pixels=await bank.expose({...request,count,finalScreen},sample)
      check(pixels===output,'Capture buffer was replaced')
      check(draws===2,'Expected one validation and one final graphic pass')
      check(pixel(pixels,12,12)[0]>250,'Overlay missing or vertically flipped')
      const region=pixels.rgba.slice(4*w*120,4*w*176)
      check(region.some((v,i)=>i%4===0&&v>200),'Caption missing')
      if(reference)check(region.every((v,i)=>v===reference[i]),'Caption changed with shutter count')
      reference=region
    }
    const before=pixel(output,90,90)
    const noTitle=await bank.expose({frame:12,rate:24,count:1},sample)
    check(before.every((v,i)=>Math.abs(v-pixel(noTitle,90,90)[i])<=1),'Integrated plate color changed')
    paint.fillStyle='#00ff00'
    paint.fillRect(0,0,8,8)
    await bank.expose(request,sample)
    check(pixel(output,12,12)[1]>250,'Dynamic screen image was cached')
    const still=await snapshotScreenImage(image)
    try{
      paint.fillStyle='#ff0000'
      paint.fillRect(0,0,8,8)
      const layers=[{width:w,height:h,items:[{...sprite,image:still},{...sprite,x:48}]}]
      const a=await bank.expose({frame:12,rate:24,count:2},()=>({frame:{...frame,overlays:layers},views:panels}))
      await bank.expose({...request,count:2,finalScreen:layers,screenTiming:'sample'},sample)
      check(output.rgba.every((v,i)=>a.rgba[i]===v),'Sample screen changed legacy bytes')
      check(pixel(output,12,12)[1]>250&&pixel(output,60,12)[0]>250,'Recycled frame overwrote borrowed offset')
    }finally{still.close()}
    paint.fillStyle='#00ff00'
    paint.fillRect(0,0,8,8)
    const text='東京e\u0301🚀A'.repeat(682)+'ABCD'
    paint.font='14px sans-serif'
    const runs=screenTextRuns(text,s=>paint.measureText(s).width,{maxWidth:128})
    check(Array.from(text).length===4096&&runs.map(r=>r.text).join('')===text&&
      runs.every(run=>run.width<=128),'Unbounded ticker')
    if(typeof VideoFrame!=='undefined'){
      const video=new VideoFrame(image,{timestamp:0})
      try{
        sprite.image=video
        await bank.expose(request,sample)
        check(video.displayWidth===8&&pixel(output,12,12)[1]>250,'Video frame upload or ownership failed')
        report.video=true
      }finally{video.close();sprite.image=image}
    }
    await bank.expose({...request,finalScreen:[screen,{width:96,height:96,items:[{...sprite,x:60,y:20}]}]},sample)
    check(pixel(output,140,55)[1]>250&&pixel(output,12,12)[1]>250,'Mixed graphic and caption sizes')
    const controller=new AbortController()
    let cancellation=false
    try{await bank.expose({...request,signal:controller.signal},()=>{
      controller.abort()
      return sample()
    })}catch(e){cancellation=e.name==='AbortError'}
    check(cancellation,'Cancellation ignored')
    const {image:fit}=safeAreas(720,1280,16/9)
    check(fit[2]===720&&fit[3]===405,'Portrait fit')
    const weather=layoutScreenText('🇯🇵a🇯🇵b',12,100,{lineHeight:12},s=>Array.from(s).length*6)
    check(weather.lines.map(line=>line.text).join('|')==='🇯🇵|a|🇯🇵|b','Flag split between lines')
    const settings={preset:'snow',position:[0,.5,0],height:.5,count:3,size:.32,radius:1,seed:63,lifetime:8}
    const batch=new ParticleEmitter3D(settings,'flake').attach(view)
    const individual=new ParticleEmitter3D(settings)
    const light=bank.capture(frame,panels)
    batch.update(.4)
    const previous=bank.reference(frame,panels)
    batch.update(.6,[.25,.5,0])
    const ids=bank.capture(frame,panels,'id')
    const motion=bank.capture(frame,panels,'motion',{previous})
    const nodes=individual.nodes('flake',.6,[.25,.5,0])
    for(const node of nodes){
      const [x,y,z]=node.position
      const u=Math.round(96+96*x/(3-z)),v=Math.round(96-96*y/(3-z))
      const [r,g,b]=pixel(ids,u,v)
      check(ids.labels[(r<<16)|(g<<8)|b]===node.id,'Missing '+node.id+' at '+u+','+v)
      const expected=255*(.5+.25*.25/(3-z))
      check(Math.abs(pixel(motion,u,v)[0]-expected)<2,'Unexpected particle velocity')
    }
    batch.update(0)
    const restored=bank.capture(frame,panels)
    check(restored.rgba.every((v,i)=>v===light.rgba[i]),'Particle tint or seek was lost')
    report.particles=nodes.length
    batch.dispose();individual.dispose()
    return {...report,passed:true}
  }finally{bank.dispose();view.dispose()}
}
