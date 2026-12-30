// One fresh browser per arm. Keep profiling overhead and animation inputs identical.
export async function check(short,enhanced,control){
  const start=performance.now()
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank,rendererVersion3D}=await import('@morvillestudios/maverick/cinematic')
  const {FrameProfiler3D,ParticleEmitter3D}=await import('@morvillestudios/maverick/production')
  if(enhanced&&!rendererVersion3D)throw Error('Enhanced capture requires the new camera bank')
  const canvas=document.createElement('canvas')
  document.body.replaceChildren(canvas)
  const view=createViewport(canvas,{studio:true,authoredCel:true})
  view.resize(960,540,1)
  const bank=createCameraBank(view),meter=new FrameProfiler3D(view,10000)
  const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
  const sources=[-1,1].map((sign,i)=>({preset:'smoke',position:[sign*2.94,.045,-1.26],
    seed:400+i,count:156,lifetime:6.5,size:.38,radius:1.8,speed:.054,
    wind:[-sign*.36,.008,.025],gravity:0,color:0x554d73,endColor:0x6581a8}))
  const effects=[...sources,{preset:'sparks',position:[-2,.2,0],seed:30,count:50}]
    .map(options=>new ParticleEmitter3D(options).attach(view))
  const camera={kind:'perspective',position:[0,1.2,6],target:[0,.22,-1.26],fov:.8}
  const floor={id:'floor',shape:'box',scale:[9,.1,6],position:[0,-.05,-1]}
  const lamps=[-1,1].map(sign=>({kind:'spot',position:[sign,3,1],target:camera.target,
    color:sign<0?0x77aaff:0xffaa77,intensity:20,angle:.7,shadows:true}))
  const volumes=sources.map(s=>({center:s.position,radii:[2.3,.6,1.5],density:1,
    wind:s.wind,seed:s.seed,color:s.endColor}))
  function frame(i){
    const seconds=i/24
    for(const effect of effects)effect.update(seconds)
    const nodes=Array.from({length:12},(_,n)=>({id:'proxy'+n,shape:'sphere',
      position:[(n-5.5)*.55,.5+.1*Math.sin(seconds+n),-1.7],scale:[.4,1,.4]}))
    const settings=enhanced?{atmosphere:{seconds,volumes,resolution:.5,samples:12}}:{volume:.1}
    const panel={...camera,id:'main',rect:[0,0,1,1],settings,lights:lamps,
      position:[Math.sin(seconds*.3),1.2,6]}
    return [{camera,nodes:[floor,...nodes],background:0x0a0923,ambient:.85,
      sun:{position:[2.5,4,4.8],intensity:1.75,shadows:true}},[panel]]
  }
  const next=()=>new Promise(requestAnimationFrame)
  function stats(list){
    const sorted=list.filter(Number.isFinite).sort((a,b)=>a-b)
    const at=q=>sorted[Math.ceil(sorted.length*q)-1]??null
    return {n:sorted.length,p50:at(.5),p95:at(.95),p99:at(.99),peak:at(1)}
  }
  try{
    const first=frame(0),before=performance.now()
    await bank.prepareFrameAsync(...first)
    const prepared=performance.now()
    bank.render(...first)
    gl.finish()
    const coldMs=performance.now()-start
    for(let i=0;i<24;i++){await next();bank.render(...frame(i))}
    // Record browser scheduling separately. Frame callbacks alone cannot tell
    // us when a frame reached the display. The finish arm deliberately waits
    // for the GPU, so never substitute its results for interactive playback.
    if(control){
      if(!['idle','simulation','draw','finish'].includes(control))throw Error('Unknown clock control')
      gl.finish()
      const raw=[]
      let stamp=await next(),initial=stamp,previous=performance.now()
      do{
        const data=control==='idle'?null:frame(raw.length)
        const simulated=performance.now()
        if(control==='draw'||control==='finish')bank.render(...data)
        const submitted=performance.now()
        if(control==='finish')gl.finish()
        const ready=performance.now()
        const current=await next(),now=performance.now()
        raw.push([current-stamp,now-previous,simulated-previous,submitted-simulated,ready-submitted,now-ready])
        previous=now
        stamp=current
        if(document.hidden||gl.isContextLost())throw Error('Capture interrupted')
      }while(stamp-initial<(short?1000:60000))
      const [frameTimes,callback,animation,submit,drain,wait]=raw[0].map((_,i)=>stats(raw.map(r=>r[i])))
      return {control,short,enhanced,version:rendererVersion3D,ua:navigator.userAgent,gpu,
        duration:stamp-initial,frame:frameTimes,callback,animation,submit,drain,wait,raw}
    }
    let previous=await next(),initial=previous
    const intervals=[],heap=[]
    do{
      const index=intervals.length
      const data=meter.time('animation',()=>frame(index))
      meter.measure(index,()=>bank.render(...data))
      const now=await next()
      intervals.push(now-previous)
      previous=now
      if(document.hidden||gl.isContextLost())throw Error('Capture interrupted')
      if(performance.memory)heap.push(performance.memory.usedJSHeapSize)
    }while(previous-initial<(short?1000:60000))
    const samples=meter.report().samples
    if(samples.length!==intervals.length)throw Error('Insufficient timing capacity')
    const metric=k=>stats(samples.map(s=>s[k]))
    const missed=intervals.reduce((sum,ms)=>sum+Math.max(0,Math.round(ms*60/1000)-1),0)
    return {version:rendererVersion3D??null,enhanced,short,gpu,ua:navigator.userAgent,
      backend:meter.capabilities.backend,coldMs,prepareMs:prepared-before,duration:previous-initial,
      frame:stats(intervals),missedAt60Hz:missed,submit:metric('submitMs'),gpuMs:metric('gpuMs'),
      draws:metric('draws'),passes:metric('passes'),programs:metric('programs'),heap:stats(heap),
      animation:stats(samples.map(s=>s.stages.animation)),resources:meter.memory(),
      raw:samples.map((s,i)=>[intervals[i],s.submitMs,s.gpuMs,s.stages.animation])}
  }finally{
    meter.dispose()
    for(const effect of effects)effect.dispose()
    bank.dispose()
    view.dispose()
    canvas.remove()
  }
}
