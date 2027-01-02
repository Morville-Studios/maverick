// V11-07. Run through tools/qa/portrait11.mjs. The browser harness serializes check().
export async function check(baseline=false){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const {FrameProfiler3D,createGraphicsSession3D,projectedDetail3D,CharacterQuality3D}=await import('@morvillestudios/maverick/production')
  const assets={
    original:'1b5025406521112875666417610d4d9ee315b28a08c56a509e2f1340ad587522',
    cinematic:'db3939214a5578e6af4ef9aa766f5f9641e7fa97508f32e41cbdae9eb9e52e26',
    gameplay:'a619a0b8563f8a7b88fef67a9e88dfe0b601c5de86ed3eee1e5a0c6814144ce2',
    crowd:'21a5041209b316f118941a4f53059e74d92971eebb27ad1a54337b9088a70162',
    rts:'0ea388c58a4ce9c95b968c7d50e5187667c597b77309872fc09f11097ed6868c'
  }
  const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
    v=>v.toString(16).padStart(2,'0')).join('')
  const materials={
    bodySkin:{role:'skin',thickness:.44,scattering:.67,gloss:.21},
    eyeBallMat:{role:'eye',irisDepth:.68,moisture:.75},
    corneaMat:{role:'eye',irisDepth:.18,moisture:.92},
    lashMat:{role:'lash'},lidWaterMat:{role:'tear',moisture:.9},
    inkMat:{role:'hair'},tongueMat:{role:'oral'},teethMat:{role:'oral'}
  }
  const seed=1107, exposure=0, pixels=400
  const sun=[3,4,5],back=[1,1,-4],side=[-4,3,1]
  const shots={
    neutral:{},harsh:{sun:side,ambient:.54,key:3.8},backlight:{sun:back,ambient:.8,key:4},
    indoor:{lamp:true,ambient:.58,key:.35},
    smile:{morphs:{smile:.85}},frown:{morphs:{frown:.75}},blink:{morphs:{blink:1}},speech:{morphs:{jawOpen:.65,mouth_O:.6}},
    turnLeft:{angle:-.65},turnRight:{angle:.65},
    hairLeft:{sway:-.13},hairRight:{sway:.13},
    medium:{distance:1.68,y:1.28},distant:{distance:6,y:.88},six:{distance:7,y:.88,count:6},
    nine:{distance:10,y:.88,count:9}
  }
  function scene(shot,quality){
    const {angle=0,distance=.69,y=1.51,count=1,ambient=1.45,key=1.9}=shot
    const camera={kind:'perspective',position:[Math.sin(angle)*distance,y,Math.cos(angle)*distance],
      target:[0,y,.05],fov:.63}
    const actors=Array.from({length:count},(_,i)=>({
      id:'person'+i,asset:'celia',position:[(i-(count-1)/2)*.67,0,0],
      motion:{clip:count===1?'idle':'walk',seconds:.25+i*.09},morphs:shot.morphs,
      jointOffsets:shot.sway?{secondary_hair_front_r_0:[0,0,shot.sway],secondary_hair_front_l_0:[0,0,shot.sway]}:undefined,
      portrait:quality?{version:1,quality,materials}:undefined
    }))
    const panel={...camera,id:'portrait',seed,rect:[0,0,1,1],settings:{look:'realistic',exposure},
      lights:shot.lamp?[{kind:'area',position:[-.5,1.85,.74],target:camera.target,
        intensity:7,width:.7,height:1,kelvin:3500}]:[]}
    return {frame:{camera,nodes:[],actors,ambient,background:0x273346,
      sun:{position:shot.sun??sun,intensity:key,shadows:false}},panel}
  }
  function difference(a,b){
    let sum=0,large=0,changed=0
    for(let i=0;i<a.length;i+=4){
      const x=Math.abs(a[i]-b[i]),y=Math.abs(a[i+1]-b[i+1]),z=Math.abs(a[i+2]-b[i+2])
      sum+=x+y+z
      if(x+y+z)changed++
      if(Math.max(x,y,z)>12)large++
    }
    return {mean:sum/(a.length*.75),above12:large/(a.length/4),changed}
  }
  function assertParity(a,b,label){
    const diff=difference(a,b)
    if(diff.mean>2||diff.above12>.01)throw Error(label+' '+JSON.stringify(diff))
    return diff
  }
  // The cinematic bank requires WebGL2. Test the same asset in a basic, eligible gameplay scene.
  async function compareBackend(bytes){
    const host=document.createElement('div')
    document.body.append(host)
    let session
    try{
      session=await createGraphicsSession3D(host,{backend:'auto'})
      const {actual,reason}=session.info
      if(actual!=='webgpu')return {actual,reason,compared:false}
      session.resize(pixels,pixels)
      await session.loadGLB('celia',bytes.slice(0))
      const frame=scene(shots.medium).frame
      session.render(frame)
      const gpu=(await session.capture()).data.slice()
      await session.switchBackend('webgl2')
      session.render(frame)
      const gl=(await session.capture()).data
      return {actual,compared:true,...assertParity(gpu,gl,'Celia WebGPU/WebGL2')}
    }finally{session?.dispose();host.remove()}
  }
  const reports=[],scheduled=[],pictures={}
  const canvas=document.createElement('canvas')
  const view=createViewport(canvas,{studio:true}),bank=createCameraBank(view),meter=new FrameProfiler3D(view,128)
  const gl=canvas.getContext('webgl2')
  const adapter=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=adapter?gl.getParameter(adapter.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
  function draw(shot,quality,revision){
    const {frame,panel}=scene(shot,quality)
    meter.measure(revision,()=>bank.render(frame,[panel]))
    const out=new Uint8Array(canvas.width*canvas.height*4)
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,out)
    if(gl.getError()!==gl.NO_ERROR||!meter.latest()?.triangles)throw Error('Invalid portrait draw')
    return out
  }
  function snapshot(name,width){
    const crop=document.createElement('canvas')
    crop.width=crop.height=width
    const offset=(pixels-width)/2
    crop.getContext('2d').drawImage(canvas,offset,offset,width,width,0,0,width,width)
    pictures[name]=crop.toDataURL()
  }
  async function capture(tier,quality,controls){
    const images={},hashes={},changes={},start=performance.now()
    let revision=0
    for(const [name,shot] of Object.entries(shots)){
      const image=images[name]=draw(shot,quality,++revision)
      if(canvas.width===pixels&&(!quality||quality==='quality')&&
          (name==='neutral'||tier==='original')){
        snapshot(tier+'-'+(quality??'legacy')+'-'+name,shot.distance>1?pixels:300)
      }
      hashes[name]=await digest(image)
      if(controls)changes[name]=difference(controls[name],image)
      await new Promise(resolve=>setTimeout(resolve,0))
    }
    const repeat=assertParity(images.neutral,draw(shots.neutral,quality,++revision),'Reverse seek')
    if(hashes.frown===hashes.neutral||hashes.smile===hashes.neutral||hashes.blink===hashes.neutral||hashes.speech===hashes.neutral||
        hashes.hairLeft===hashes.hairRight||hashes.turnRight===hashes.turnLeft)
      throw Error('No motion '+JSON.stringify({tier,quality,hashes}))
    if(quality==='quality'&&!changes.neutral.changed)throw Error('Portrait material had no effect '+tier)
    const memory=meter.memory(),span=performance.now()-start
    await new Promise(resolve=>setTimeout(resolve,30))
    const samples=meter.report().samples.slice(-revision)
    const stats=samples.map(({draws,triangles,programs,newPrograms,submitMs,gpuMs})=>
      ({draws,triangles,programs,newPrograms,submitMs,gpuMs}))
    const sorted=stats.map(s=>s.submitMs).sort((a,b)=>a-b)
    const percentile=q=>sorted[Math.ceil(sorted.length*q)-1]
    reports.push({tier,quality:quality??'legacy',pixels:canvas.width,hashes,changes,repeat,memory,stats,
      submitP50:percentile(.5),submitP95:percentile(.95),submitP99:percentile(.99),captureSpanMs:span})
    return images
  }
  // Hold the display and actor set fixed. Only the backing resolution varies.
  function schedule(tier,profile,count){
    const {frame,panel}=scene(count===9?shots.nine:count===6?shots.six:shots.distant,profile)
    const scheduler=new CharacterQuality3D()
    const views=[{camera:frame.camera,width:pixels,height:pixels}]
    const actors=frame.actors.map(({id,position:[x]})=>({
      id,screen:projectedDetail3D([x,.85,0],.9,views),motion:'baked'
    }))
    const focus=actors.at(-1).id
    const decisions=scheduler.plan(.25,actors,{profile,focus})
    for(const [i,actor] of frame.actors.entries()){
      const d=decisions[i]
      if(!d.visible||d.secondary||d.poseTime!==.25)throw Error('Unexpected baked actor decision '+d.id)
      actor.castShadow=d.castShadow
      actor.portrait.quality=d.material
    }
    if(decisions.at(-1).material!==profile||!decisions.at(-1).castShadow)throw Error('Lost focus '+focus)
    frame.sun.shadows=true
    frame.nodes=[{id:'floor',shape:'box',position:[0,-.06,0],scale:[10,.1,4],color:0x808080}]
    meter.measure(count,()=>bank.render(frame,[panel]))
    const {draws,triangles,programs,submitMs}=meter.latest()
    if(gl.getError()!==gl.NO_ERROR||!draws||!triangles)throw Error('Invalid scheduled draw')
    const shadows=decisions.filter(d=>d.castShadow).length
    const materials=decisions.map(d=>d.material)
    const prior=scheduled.find(r=>r.tier===tier&&r.profile===profile&&r.count===count)
    if(prior&&(prior.shadows!==shadows||prior.materials.join()!==materials.join()))
      throw Error('Resolution affected the actor budget')
    scheduled.push({tier,profile,count,pixels:canvas.width,materials,shadows,draws,triangles,
      programs,submitMs,...meter.memory()})
  }
  let backend
  try{
    for(const [tier,hash] of Object.entries(assets)){
      const bytes=await (await fetch(tier==='original'?'/celia.glb':'/celia-leung.'+tier+'.glb')).arrayBuffer()
      if(await digest(bytes)!==hash)throw Error('Celia revision changed '+tier)
      if(tier==='crowd')backend=await compareBackend(bytes)
      await view.loadGLB('celia',bytes)
      for(const scale of [.65,.8,1]){
        view.resize(pixels*scale,pixels*scale,1)
        const controls=await capture(tier)
        if(!baseline)for(const profile of ['performance','balanced','quality'])await capture(tier,profile,controls)
      }
      if(!baseline)for(const scale of [.65,.8,1]){
        view.resize(pixels*scale,pixels*scale,1)
        for(const count of [1,6,9]){
          for(const profile of ['performance','balanced','quality'])schedule(tier,profile,count)
          if(count===9&&scheduled.at(-1).draws<=scheduled.at(-3).draws)
            throw Error('Expected fewer performance shadow submissions for nine actors')
          await new Promise(resolve=>setTimeout(resolve,0))
        }
      }
      view.unloadGLB('celia')
    }
    return {assets,ua:navigator.userAgent,renderer,seed,exposure,pixels,shots,materials,
      backend,cinematic:meter.capabilities.backend,baseline,reports,scheduled,pictures}
  }finally{meter.dispose();bank.dispose();view.dispose()}
}
