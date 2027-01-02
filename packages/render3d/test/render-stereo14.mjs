// Loaded by browser.mjs in its isolated local GPU session. Reuse the generated rig fixture.
export async function check(encoded,size=192,orderTrial=null,angle=null,precise=false,trace=false,buffered=false) {
  if(buffered&&!precise)throw Error('Use precise stereo for buffered capture')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank,captureStereo3D,stereoViews3D}=await import('@morvillestudios/maverick/cinematic')
  const {ParticleEmitter3D,FrameProfiler3D}=await import('@morvillestudios/maverick/production')
  const ok=(pass,message)=>{if(!pass)throw Error(message)}
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const canvas=document.createElement('canvas')
  const view=createViewport(canvas,{studio:true})
  const meter=new FrameProfiler3D(view)
  const start=performance.now()
  const peak={sceneBytes:0,readbackBytes:0,heapBytes:null,groupMs:0}
  function recordMemory(bytes){
    const {geometryBytes,textureBytesRGBA8}=meter.memory()
    peak.sceneBytes=Math.max(peak.sceneBytes,geometryBytes+textureBytesRGBA8)
    peak.readbackBytes=Math.max(peak.readbackBytes,bytes)
    if(performance.memory)peak.heapBytes=Math.max(peak.heapBytes??0,performance.memory.usedJSHeapSize)
  }
  const gl=canvas.getContext('webgl2')
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const adapter=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
  if(angle)ok(adapter&&!/swiftshader|software/i.test(adapter)&&
    (angle==='vulkan'?/Vulkan/i:/Direct3D11/i).test(adapter),'wrong stereo hardware '+adapter)
  const settings={fog:.055,...(precise&&{float32Blend:true})}
  const rig={position:[0,0,0],yaw:0,separation:.064,panel:{settings}}
  const request={rig,frame:17,rate:24,options:{profile:true},readback:buffered?'buffered':'direct'}
  const camera={kind:'perspective',position:[0,0,0],target:[0,0,-1],fov:Math.PI/2}
  const particles=new ParticleEmitter3D({preset:'sparks',count:8,position:[-.5,-.5,-2],seed:422,loop:true})
  let samples=0,unculled=false,bank,stats,sampled
  function sample(seconds) {
    samples++
    const nodes=particles.nodes('spark',seconds)
    // Landmarks cross each of the eight cube boundaries, with parallax and a foreground occluder.
    const points=[[2,0,-2],[-2,0,-2],[0,2,-2],[0,-2,-2],[2,2,0],[2,-2,0],[-2,2,0],[-2,-2,0]]
    points.forEach((position,i)=>nodes.push({id:'mark'+i,position,shape:'sphere',scale:[.87,.87,.87],
      roughness:.26,color:0x6699bb,emissive:0x101625,castShadow:true,receiveShadow:true}))
    nodes.push({id:'post',shape:'box',position:[1.25,-.34,-1.25],scale:[.2,.5,.2],color:0x905050,castShadow:true},
      {id:'floor',shape:'box',position:[0,-2.6,-1],scale:[9,.12,8],color:0x516170,receiveShadow:true},
      {id:'actor',shape:'box',position:[Math.sin(seconds),0,-2],scale:[.45,1,.45],color:0x2070aa,castShadow:true})
    return sampled={camera,nodes,actors:[{id:'hair',asset:'rig',position:[1.05,-.3,-1.43],motion:{clip:'walk',seconds:seconds%1}}],
      ambient:.75,background:0x101018,sun:{position:[1,5,2],intensity:1,shadows:true,shadowSize:256}}
  }
  function open(){
    return createCameraBank(view,scene=>{
      if(stats)stats.push({ready:performance.now()})
      if(!unculled)return
      const restore=[]
      scene.traverse(object=>{if(object.frustumCulled){restore.push(object);object.frustumCulled=false}})
      return ()=>{for(const object of restore)object.frustumCulled=true}
    })
  }
  const hash=bytes=>{
    let h=2166136261
    for(const b of bytes)h=Math.imul(h^b,16777619)
    return h>>>0
  }
  const hashes=group=>group.views.map(v=>hash(v.image.rgba))
  const same=(a,b,why)=>ok(JSON.stringify(a)===JSON.stringify(b),why+' '+JSON.stringify([a,b]))
  // Only retain the ten extra images for an explicit mixed-order diagnostic.
  // Do not mix this memory cost with normal timing or residency results.
  let reference,expected
  function difference(src,dst){
    ok(src.length===dst.length&&src.length===size*size*4,'wrong stereo face length')
    // Compare complete RGBA pixels directly before the slow channel report.
    // A hash collision must not conceal a change during diagnosis.
    const a=new Uint32Array(src.buffer,src.byteOffset,src.length/4)
    const b=new Uint32Array(dst.buffer,dst.byteOffset,dst.length/4)
    let peak=0,total=0
    const first=[]
    for(let p=0;p<a.length;p++){
      if(a[p]===b[p])continue
      for(let k=p*4;k<p*4+4;k++)if(src[k]!==dst[k]){
        total++
        peak=Math.max(peak,Math.abs(src[k]-dst[k]))
        if(first.length<4)first.push([p%size,Math.floor(p/size),k%4,src[k],dst[k]])
      }
    }
    return {peak,total,first}
  }
  function inspect(index,bytes,phase){
    if(!reference)return
    const {panel,image}=reference[index]
    const delta=difference(image.rgba,bytes)
    if(!delta.total)return
    const reread=[]
    // Only the last submitted face is still bound. Read its failing pixels
    // before another capture, converting the bank's top-left coordinates.
    const pixel=new Uint8Array(4)
    for(const [x,y,channel] of delta.first){
      gl.readPixels(x,size-1-y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      ok(!gl.getError()&&!gl.isContextLost(),'failed stereo diagnostic read')
      reread.push(pixel[channel])
    }
    throw Error(JSON.stringify({phase,eye:panel.eye,panel:panel.id,...delta,reread}))
  }
  const run=(changes={})=>{
    const previous=samples
    const t=performance.now()
    const group=captureStereo3D(bank,{...request,...changes},sample)
    peak.groupMs=Math.max(peak.groupMs,performance.now()-t)
    if(!stats)recordMemory(group.bytes)
    ok(group.evaluations===1&&samples===previous+1&&group.views.length===10,'repeated evaluation')
    ok(group.views.every(v=>v.frame===group.frame&&v.seconds===group.frame/24),'time drift')
    return group
  }
  function fixedGroup(phase,changes){
    if(!reference)return run(changes)
    const capture=bank.capture
    bank.capture=function(frame,panels,...args){
      const image=capture.call(this,frame,panels,...args)
      const index=reference.findIndex(v=>v.panel.id===panels[0].id)
      inspect(index,image.rgba,phase)
      return image
    }
    try{return run(changes)}
    finally{bank.capture=capture}
  }
  function seams(group) {
    const result=[]
    for(const eye of ['L','R']){
      const [r,l,u,d,f]=group.views.filter(v=>v.panel.eye===eye).map(v=>v.image.rgba)
      const last=size-1
      const edge=(a,side,i)=>{
        const x=side==='L'?0:side==='R'?last:i
        const y=side==='T'?0:side==='B'?last:i
        return a.subarray(4*(y*size+x),4*(y*size+x)+3)
      }
      for(const [a,s,b,t,reverse] of [[f,'R',r,'L'],[f,'L',l,'R'],[f,'T',u,'B'],[f,'B',d,'T'],
        [r,'T',u,'R',true],[r,'B',d,'R'],[l,'T',u,'L'],[l,'B',d,'L',true]]){
        let sum=0,bad=0
        for(let i=0;i<size;i++){
          const p=edge(a,s,i),q=edge(b,t,reverse?last-i:i)
          const diff=Array.from(p,(v,j)=>Math.abs(v-q[j]))
          sum+=diff[0]+diff[1]+diff[2]
          if(Math.max(...diff)>12)bad++
        }
        result.push({mean:sum/(size*3),above12:bad/size})
      }
    }
    ok(result.every(m=>m.mean<=2&&m.above12<=.01),'seams '+JSON.stringify(result))
    return result
  }
  async function measure(shared){
    // Drain prior timer queries before the uninterrupted wall-clock trial.
    await delay(45)
    bank.diagnostics()
    const panels=stereoViews3D(rig).panels
    const before=bank.evaluations
    stats=[]
    const started=performance.now()
    let images,bytes,previous=started
    const capture=bank.capture
    try{
      bank.capture=function(...args){
        const image=capture.apply(this,args)
        const timing=stats.at(-1)
        timing.end=performance.now()
        timing.setupMs=timing.ready-previous
        timing.wallMs=timing.end-previous
        previous=timing.end
        if(reference){
          const index=stats.length-1
          inspect(index,image.rgba,shared?'shared':unculled?'unculled':'independent')
        }
        return image
      }
      if(shared){
        const group=run()
        images=group.views.map(v=>v.image)
        bytes=group.bytes
      }else{
        images=panels.map(p=>{
          bank.resetHistory()
          return bank.capture(sample(17/24),[p],'beauty',{profile:true})
        })
        bytes=images.reduce((s,p)=>s+p.rgba.byteLength,0)
      }
    }finally{bank.capture=capture}
    const ms=performance.now()-started
    recordMemory(bytes)
    const state=hash(new TextEncoder().encode(JSON.stringify([sampled,view.readPose('hair').worldMatrices])))
    await delay(35)
    const {samples,programs,textures,geometries,gpuTimer}=bank.diagnostics()
    const timings=samples.slice(-10).map((s,i)=>({...s,setupMs:stats[i].setupMs,wallMs:stats[i].wallMs}))
    stats=null
    ok(timings.length===10&&bank.evaluations-before===(shared?1:10),'bad evaluation count')
    const hashes=images.map(i=>hash(i.rgba))
    // GpuTiming bounds the asynchronous query queue to four. Profile missing
    // faces in separate turns without including the waits in the measured group.
    const extraGpuMs={}
    if(gpuTimer){
      const missing=timings.filter(t=>t.gpuMs===null)
      const world=shared?sample(17/24):null
      bank.resetHistory()
      for(let i=0;i<missing.length;i+=4){
        const chunk=missing.slice(i,i+4)
        for(const {panel} of chunk){
          const index=panels.findIndex(p=>p.id===panel)
          if(!shared)bank.resetHistory()
          const image=bank.capture(world??sample(17/24),[panels[index]],'beauty',{profile:true})
          const actual=hash(image.rgba)
          if(reference)inspect(index,image.rgba,'additional GPU pass')
          same(actual,hashes[index],'additional GPU pass '+panel)
        }
        await delay(60)
        for(const t of bank.diagnostics().samples.slice(-chunk.length))extraGpuMs[t.panel]=t.gpuMs
      }
    }
    const gpu=timings.map(t=>t.gpuMs??extraGpuMs[t.panel]??null)
    const totalGpuMs=gpu.includes(null)?null:gpu.reduce((a,b)=>a+b,0)
    const setupMs=timings.reduce((n,t)=>n+t.setupMs,0)
    const draws=timings.reduce((n,t)=>n+t.draws,0)
    return {ms,setupMs,draws,totalGpuMs,timings,extraGpuMs,bytes,programs,textures,geometries,gpuTimer,state,hashes}
  }
  async function interrupt(betweenEyes,expected){
    const ext=gl.getExtension('WEBGL_lose_context')
    ok(ext,'No context loss extension')
    const event=name=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('timeout '+name)),8000)
      canvas.addEventListener(name,()=>{clearTimeout(timer);resolve()},{once:true})
    })
    const lost=event('webglcontextlost')
    let count=0,discarded=false
    const capture=bank.capture,read=gl.readPixels
    try{
      if(betweenEyes)bank.capture=function(...args){
        const result=capture.apply(this,args)
        if(++count===5)ext.loseContext()
        return result
      }
      else gl.readPixels=function(...args){
        if(++count===3)ext.loseContext()
        return read.apply(this,args)
      }
      run()
    }catch(error){discarded=gl.isContextLost()}
    finally{bank.capture=capture;gl.readPixels=read}
    await lost
    ok(discarded,'published partial group')
    await delay(120)
    const restored=event('webglcontextrestored')
    ext.restoreContext()
    await restored
    same(hashes(run()),expected,'restored frame')
  }
  try{
    view.resize(size,size,1)
    await view.loadGLB('rig',Uint8Array.from(atob(encoded),v=>v.charCodeAt(0)).buffer)
    bank=open()
    // Tracing must retain the same direct control as an ordinary run.
    // Keep the reference images out of the timed run unless explicitly requested.
    {
      const direct=run({readback:'direct'})
      expected=hashes(direct)
      if(trace)reference=direct.views
    }
    if(buffered){
      same(hashes(fixedGroup('transfer vs direct')),expected,'transfer vs direct')
    }
    ok(new Set(expected).size>5,'flat output or missing parallax')
    if(trace&&!orderTrial){
      for(let j=0;j<200;j++)fixedGroup('repeat '+(j+1))
      return {adapter,expected,changes:[]}
    }
    const order=stereoViews3D(rig).panels.map(v=>v.id).reverse()
    same(hashes(fixedGroup('view order',{order})),expected,'view order')
    const zero=hashes(run({rig:{...rig,separation:0}}))
    same(zero.slice(0,5),zero.slice(5),'zero baseline')
    const motion=[]
    for(const frame of [0,1,2,3,4822]){
      const t=frame/24
      const movingRig={...rig,position:[.6*Math.sin(t),.3*Math.cos(t),0],yaw:.43*Math.sin(t),separation:.082}
      const group=run({frame,rig:movingRig})
      const moving=hashes(group)
      ok(moving.some((h,i)=>h!==expected[i]),'inactive camera')
      const isolated=group.views.map(({panel})=>{
        bank.resetHistory()
        return hash(bank.capture(sample(t),[panel]).rgba)
      })
      same(moving,isolated,'moving camera '+frame)
      motion.push({frame,seconds:group.seconds,hashes:moving})
    }
    ok(new Set(motion.map(m=>m.hashes.join(','))).size===motion.length,'repeated moving group')
    same(hashes(run()),expected,'reverse seek')
    const fallback=run({rig:{...rig,panel:{settings:{...settings,bloom:.25}},fallback:'omit'}})
    same(fallback.omitted,['bloom'],'fallback')
    same(hashes(fallback),expected,'fallback image')
    const edges=seams(run({rig:{...rig,overlapSize:size}}))
    unculled=true
    const control=await measure(false)
    unculled=false
    const independent=await measure(false),shared=await measure(true)
    for(const run of [control,independent,shared]){
      same(run.hashes,expected,'isolated views or culling')
      same(run.state,control.state,'simulation or pose drift')
    }
    const trials=[]
    if(orderTrial){
      for(const grouped of orderTrial==='forward'?[false,true]:[true,false]){
        const rows=[]
        let measured=0
        while(measured<60000){
          let result
          try{
            result=await measure(grouped)
            same(result.hashes,expected,'timed stereo images')
            same(result.state,control.state,'timed stereo state')
          }catch(error){
            // Keep interrupted arms out of the report, but identify the first failing submission.
            const changed=result?.timings.filter((_,i)=>result.hashes[i]!==expected[i]).map(t=>t.panel)
            const phase=grouped?'shared':'independent'
            const detail=changed?.length?' faces '+changed.join(','):''
            throw Error(`${orderTrial} ${phase} group ${rows.length+1} after ${measured} ms${detail} · ${error.message}`,{cause:error})
          }
          measured+=result.ms
          const {ms,setupMs,draws,totalGpuMs,bytes,programs,textures,geometries,timings}=result
          rows.push({ms,setupMs,draws,totalGpuMs,bytes,programs,textures,geometries,
            setup:timings.map(row=>row.setupMs),submit:timings.map(row=>row.submitMs),
            calls:timings.map(row=>row.draws),
            wall:timings.map(row=>row.wallMs),gpu:timings.map(row=>row.gpuMs??result.extraGpuMs[row.panel])})
        }
        trials.push({grouped,measured,rows,
          wallScope:'synchronous faces',
          gpuScope:'per-face query estimates including separate direct captures'})
      }
    }
    const cycles=[]
    for(let i=0;i<10;i++){
      bank.dispose()
      view.resize(size+(i%2)*32,size+(i%2)*32,1)
      bank=open()
      run()
      const {programs,textures,geometries}=bank.diagnostics()
      cycles.push({programs,textures,geometries})
      same(cycles[0],cycles[i],'resource growth')
    }
    view.resize(size,size,1)
    await interrupt(true,expected)
    await interrupt(false,expected)
    return {size,adapter,precise,buffered,transferBytes:buffered?4*(size+32)**2:0,diagnostic:!!reference,trials,expected,motion,edges,cycles,control,independent,shared,restored:2,peak,elapsedMs:performance.now()-start}
  }finally{bank?.dispose();meter.dispose();particles.dispose();view.dispose()}
}
