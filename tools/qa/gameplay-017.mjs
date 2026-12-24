// Serialized into the same isolated archive harness as the full-detail stress trial.
export async function gameplay(simulationOnly,uncapped){
  const pkg='@morvillestudios/maverick'
  const {createViewport}=await import(pkg+'/render3d')
  const {CrowdDirector3D,FrameProfiler3D,ParticleEmitter3D}=await import(pkg+'/production')
  const {bakeCrowdPoses3D}=await import(pkg+'/crowd')
  const {RuntimeDiagnostics,RuntimeTrace}=await import(pkg)
  const {BoxGeometry,SphereGeometry,Matrix4}=await import('three')
  const canvas=document.querySelector('canvas'),width=1920,height=1080
  const view=createViewport(canvas,{studio:true,shareActorMaterials:true})
  view.resize(width,height,1)
  const gl=canvas.getContext('webgl2'),info=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown'
  const now=()=>performance.now(),next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(now())))
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  let bytes=0
  for(const name of ['texSubImage2D','bufferSubData']){
    const original=gl[name].bind(gl)
    gl[name]=(...a)=>{
      if(name==='texSubImage2D'&&a[8] instanceof Float32Array)bytes+=a[4]*a[5]*16
      if(name==='bufferSubData')bytes+=(a[4]||a[2].length)*a[2].BYTES_PER_ELEMENT
      return original(...a)
    }
  }
  const read=(w=width,h=height)=>{
    const data=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
    check(!gl.getError()&&view.status==='ready','Device failure')
    return data
  }
  function diff(a,b){
    let sum=0,changed=0
    for(let i=0;i<a.length;i++)if(a[i]!==b[i]){sum+=Math.abs(a[i]-b[i]);changed++}
    return {mae:sum/a.length,changed}
  }
  const camera={kind:'perspective',position:[0,5,10],target:[0,1,-5],fov:.87}
  const frame={camera,sun:{position:[3,6,4],intensity:2.75},ambient:2,background:0x475969,nodes:[]}
  const matrix=(x,y,z)=>new Float32Array(new Matrix4().makeTranslation(x,y,z).elements)
  // A rigidly weighted six-joint test rig. Each limb rotates around its own pivot.
  const swing=(seconds)=>{
    const data=new Float32Array(96)
    for(let i=0;i<6;i++){
      const y=i<2?0:i<4?1.38:.8
      const a=i<2?0:Math.sin(seconds*2*Math.PI)*.52*([2,5].includes(i)?1:-1)
      data.set(new Matrix4().makeTranslation(0,y,0).multiply(new Matrix4().makeRotationX(a))
        .multiply(new Matrix4().makeTranslation(0,-y,0)).elements,i*16)
    }
    return data
  }
  const poses=bakeCrowdPoses3D(240,240,swing)
  function part(j,x,y,z,w,h,d,color,round=false){
    const g=round?new SphereGeometry(.5,10,8):new BoxGeometry()
    g.scale(w,h,d).translate(x,y,z)
    const {position,normal,uv}=g.attributes,weights=new Float32Array(position.count*4)
    for(let i=0;i<weights.length;i+=4)weights[i]=1
    g.dispose()
    return {positions:position.array,normals:normal.array,indices:g.index.array,uvs:uv.array,
      joints:new Uint16Array(weights.length).fill(j),weights,color}
  }
  function rig(full){
    const blue=[.09,.39,.7],navy=[.06,.09,.18]
    const parts=[part(0,0,1.1,0,.42,.64,.26,blue,full),part(1,0,1.59,0,.31,.36,.32,[.8,.44,.23],full)]
    for(const sign of [-1,1])parts.push(part(parts.length,sign*.29,1.07,0,.13,.66,.14,blue,full))
    for(const sign of [-1,1])parts.push(part(parts.length,sign*.12,.42,0,.18,.79,.2,navy,full))
    parts.push(part(0,0,1.37,.15,.5,.13,.06,[1,.23,.14]))
    return {parts,changed:[],palette:poses.at(0),partOpacity:[1,1,1,1,1,1,.63]}
  }
  const skins={full:rig(true),reduced:rig(false)}
  const assets={skins:new Map([['test',skins]]),sample:({motion})=>poses.at(motion.seconds)}
  const crowd=Array.from({length:200},(_,i)=>({id:String(i),skin:'test',radius:1,
    model:matrix((i%20-9.5)*1.12,0,-4-Math.floor(i/20)*1.65),motion:{clip:'walk',seconds:0}}))
  const director=new CrowdDirector3D({reduceAt:19,impostorAt:80,hysteresis:0,poseBudget:200,
    physicsBudget:0,reducedFps:24,cacheEntries:0})
  let stats
  function draw(i,n=200){
    for(let j=0;j<n;j++)crowd[j].motion.seconds=i/60+j/200
    frame.actors?.forEach((actor,k)=>actor.motion.seconds=i/60+k/12)
    const result=director.prepare(n===200?crowd:crowd.slice(0,n),{camera,width,height},assets)
    stats=result.stats
    check(stats.full+stats.reduced===n,'Missing crowd members')
    return view.render({...frame,liveGroups:result.liveGroups})
  }
  function baked(enabled){
    for(const skin of Object.values(skins))skin.bakedMotion=enabled?{clip:'walk',poses}:undefined
  }
  const result={renderer,uncapped,width,height,simulationOnly,comparisons:[]}
  if(!simulationOnly){
    for(const id of ['rowan','amara'])await view.loadGLB(id,await (await fetch('/'+id+'.glb')).arrayBuffer())
    frame.actors=Array.from({length:12},(_,k)=>({id:'person'+k,asset:k%2?'amara':'rowan',
      position:[(k%6-2.5)*1.54,0,2-Math.floor(k/6)*2.4],motion:{clip:'idle',seconds:0}}))
  }
  const p95=a=>a.sort((a,b)=>a-b)[Math.ceil(a.length*.95)-1]
  const compare=(tag,run)=>{
    const images=[]
    for(const mode of ['cpu','gpu']){
      const {step,dispose}=run(mode)
      step(0);read(1,1)
      const cpu=[],sync=[]
      for(let i=1;i<=20;i++){
        bytes=0
        const a=now();step(i);const b=now();read(1,1)
        cpu.push(b-a);sync.push(now()-b)
      }
      const start=now()
      images.push(read())
      result.comparisons.push({tag,mode,uploadBytes:bytes,cpu:p95(cpu),sync:p95(sync),readMs:now()-start})
      dispose()
    }
    const delta=diff(...images)
    result.comparisons.at(-1).delta=delta
    check(delta.mae<.05,tag+' parity '+JSON.stringify(delta))
  }
  for(const n of simulationOnly?[20,200]:[200])compare('crowd'+n,mode=>{
    baked(mode==='gpu')
    return {step:i=>draw(i,n),dispose:()=>{}}
  })
  result.stats=stats
  check(stats.full&&stats.reduced&&!stats.samples,'Invalid tiers')
  draw(20)
  result.preview=canvas.toDataURL()
  if(simulationOnly){
    // Exceed this device's maximum animation height without exceeding a normal actor row.
    const heightLimit=gl.getParameter(gl.MAX_TEXTURE_SIZE)
    const oversized=bakeCrowdPoses3D(heightLimit+1,240,t=>poses.at(t))
    for(const skin of Object.values(skins))skin.bakedMotion={clip:'walk',poses:oversized}
    draw(0)
    const fallback=read()
    baked(false)
    draw(0)
    result.fallback=diff(fallback,read())
    check(!result.fallback.changed,'Oversized pose texture failed to fall back')
    baked(true)
    view.render(frame)
    for(const preset of ['snow','magic','sparks','fireworks','explosion']){
      for(const count of preset==='snow'?[128,2048,8192]:[512]){
        const settings={preset,position:[0,2,0],count,seed:91,loop:true}
        const expected=new ParticleEmitter3D(settings)
        expected.update(.4)
        compare(preset+count,mode=>{
          const emitter=new ParticleEmitter3D(settings,undefined,mode)
          check(emitter.simulation===mode,'Wrong kernel')
          emitter.attach(view)
          return {step:i=>{emitter.update(i/50);view.render(frame)},dispose:()=>{
            check(JSON.stringify(emitter.sampleAt(3))===JSON.stringify(expected.sampleAt(3)),'CPU authority')
            emitter.dispose()
          }}
        })
        expected.dispose()
      }
    }
    const snow=new ParticleEmitter3D({preset:'snow',position:[0,3,0]},undefined,'gpu')
    snow.attach(view);snow.update(.71)
    draw(5);const original=read()
    const ext=gl.getExtension('WEBGL_lose_context')
    const event=name=>new Promise(resolve=>canvas.addEventListener(name,resolve,{once:true}))
    const lost=event('webglcontextlost');ext.loseContext();await lost
    await new Promise(r=>setTimeout(r,200))
    const restored=event('webglcontextrestored');ext.restoreContext();await restored
    await next();draw(5);result.restore=diff(original,read())
    check(result.restore.mae<.05,'Restoration '+JSON.stringify(result.restore))
    snow.dispose()
  }else{
    const meter=new FrameProfiler3D(view)
    const idle=[]
    let last=await next()
    for(let i=0;i<60;i++){const start=await next();idle.push(start-last);last=start}
    result.idleP95=p95(idle)
    for(let i=0;i<60;i++){draw(i);await next()}
    const trace=new RuntimeTrace(new RuntimeDiagnostics(),meter)
    last=await next()
    for(let i=0;i<300;i++){
      meter.measure(i,()=>draw(60+i))
      const end=await next()
      trace.record(i,end-last)
      last=end
    }
    await next()
    result.trace=trace.report({device:renderer,workload:'12 GLBs + 200 animated LOD actors',minFrames:300,frameMs:16.67})
    meter.dispose()
  }
  view.dispose()
  return result
}
