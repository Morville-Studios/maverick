// Standalone browser test, invoked by browser.mjs. Only Maverick assets.
export async function checkCameraPreparation(glb,textured) {
  const {createViewport,prepareGLB}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const canvas=document.createElement('canvas')
  canvas.width=640;canvas.height=360
  const view=createViewport(canvas,{studio:true})
  const gl=canvas.getContext('webgl2')
  const parallel=!!gl.getExtension('KHR_parallel_shader_compile')
  let programs=0,presentations=0,cancel
  const link=gl.linkProgram.bind(gl)
  gl.linkProgram=p=>{programs++;link(p)}
  const bank=createCameraBank(view,()=>{presentations++;cancel?.()})
  const camera={kind:'perspective',position:[0,1,4],target:[0,1,0],fov:.9}
  const frame={camera,nodes:[{id:'cube',shape:'box',color:0xff2244,position:[-.6,.5,.25]}],
    actors:[{id:'extra',asset:'rig',clipOrder:['walk'],motion:{clip:'walk',seconds:.37}}]}
  const panels=[
    {...camera,id:'a',rect:[0,0,.5,1],look:'cel',settings:{focus:2.8,aperture:2,depthAwareFocus:true},
      lights:[{kind:'point',position:[2,2,2],intensity:6}]},
    {...camera,id:'b',rect:[.5,0,.5,1],look:'anime',focusOn:{actor:'extra',joint:'fin'},
      position:[.2,1.1,4],fov:1.1,settings:{brushSpace:'surface',bloom:.25,aperture:4,focalLength:25}}
  ]
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  const pixels=()=>{
    const out=new Uint8Array(canvas.width*canvas.height*4)
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,out)
    return out
  }
  const expectAbort=async promise=>{
    try{await promise}catch(e){if(e.name==='AbortError')return;throw e}
    throw Error('Expected cancellation')
  }
  const prepare=(signal,measure)=>bank.prepareFrameAsync(frame,panels,{signal,measure})
  async function measure(){
    const before=bank.evaluations,calls=presentations,links=programs
    const tasks=[]
    const observer=PerformanceObserver.supportedEntryTypes.includes('longtask')
      ? new PerformanceObserver(list=>tasks.push(...list.getEntries())) : null
    observer?.observe({entryTypes:['longtask']})
    const start=performance.now()
    let timing,image
    const pending=prepare(undefined,{report:t=>{timing=t},readback:()=>{image=pixels()}})
    const queueMs=performance.now()-start
    const stats=await pending
    const elapsedMs=performance.now()-start
    assert(timing&&timing.readbackMs!==null&&Object.values(timing).every(v=>Number.isFinite(v)&&v>=0),'Invalid stage timings')
    assert(timing.texturesVisited>=1,'Missing texture preparation')
    const sum=timing.setupMs+timing.compileMs+timing.linkWaitMs+timing.textureUploadMs+timing.presentationMs+timing.readbackMs
    assert(Math.abs(timing.totalMs-sum)<.001,'Unaccounted preparation time')
    assert(bank.evaluations===before+1&&presentations===calls+1,'Repeated evaluation or presentation')
    const pose=view.readPose('extra').worldMatrices
    // Let the browser report any tasks exceeding the 50 ms observer threshold.
    await new Promise(resolve=>setTimeout(resolve,0))
    if(observer){tasks.push(...observer.takeRecords());observer.disconnect()}
    const longestTaskMs=observer?Math.max(0,...tasks.map(t=>t.duration)):null
    const direct=bank.render({...frame},panels)
    assert(stats.draws===direct.draws,'Unexpected preparation draws')
    assert(pixels().every((p,i)=>image[i]===p),'Prepared pixels changed')
    assert(view.readPose('extra').worldMatrices.every((v,i)=>v===pose[i]),'Prepared pose changed')
    assert(new Set(image).size>10,'Blank panels')
    return {...stats,timing,longestTaskMs,queueMs,elapsedMs,linked:programs-links}
  }
  try{
    const source='data:application/octet-stream;base64,'+glb
    const load=new AbortController()
    await expectAbort(prepareGLB(view,'rig',source,{progress:()=>load.abort(),signal:load.signal}))
    await prepareGLB(view,'rig',source)
    // Stall the native decoder to prove the caller can immediately reuse the ID.
    const decode=window.createImageBitmap
    let started,finish
    const entered=new Promise(resolve=>{started=resolve})
    const gate=new Promise(resolve=>{finish=resolve})
    const texture=new AbortController()
    window.createImageBitmap=async(...args)=>{started();await gate;return decode(...args)}
    try{
      const pending=view.loadGLB('tex',Uint8Array.from(atob(textured),s=>s.charCodeAt(0)).buffer,texture.signal)
      await Promise.race([entered,pending.then(()=>{throw Error('Image decoder bypassed')})])
      texture.abort()
      await expectAbort(pending)
      await prepareGLB(view,'tex',source)
      view.unloadGLB('tex')
    }finally{window.createImageBitmap=decode;finish()}
    await view.loadGLB('mapped',Uint8Array.from(atob(textured),s=>s.charCodeAt(0)).buffer)
    frame.actors.push({id:'map',asset:'mapped',position:[-.7,-.3,-.1]},
      {id:'crossing',asset:'rig',motion:{clip:'walk',seconds:.125},position:[30,0,0]})
    frame.boundsRevision=1
    frame.actors.at(-1).animatedBounds={center:[30,0,0],radius:3,revision:1}
    frame.sun={position:[1,2,3],intensity:1,shadows:true}
    const cold=await measure(),warm=await measure()
    frame.actors.at(-1).position=[.3,0,0]
    frame.boundsRevision=2
    frame.actors.at(-1).animatedBounds={center:[.3,0,0],radius:3,revision:2}
    const crossing=await measure()
    assert(crossing.draws>warm.draws,'Hidden rig did not cross into view')
    const pre=new AbortController()
    pre.abort('custom reason')
    await expectAbort(prepare(pre.signal))
    const count=presentations
    for(let i=0;i<3;i++){
      const c=new AbortController(),pending=prepare(c.signal)
      c.abort()
      await expectAbort(pending)
    }
    assert(presentations===count,'Cancelled panel was drawn')
    const latest=Promise.all([expectAbort(prepare()),prepare()])
    await latest
    const c=new AbortController()
    cancel=()=>c.abort()
    await expectAbort(prepare(c.signal))
    cancel=null
    const retry=await measure()
    assert(retry.geometries===crossing.geometries&&retry.textures===crossing.textures&&retry.linked===0,'Resources grew on retry')
    const reference=pixels()
    const precise=settings=>[{...panels[0],rect:[0,0,1,1],settings:{...settings,float32Blend:true}}]
    const samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES))
    const supported=gl.getExtension('EXT_color_buffer_float')&&gl.getExtension('EXT_float_blend')&&
      gl.getExtension('OES_texture_float_linear')&&gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA32F,gl.SAMPLES).includes(samples)
    if(supported){
      const guide=precise({focusGuide:.01,focus:2})
      bank.render(frame,guide)
      const withDepth=pixels()
      bank.render(frame,precise({}))
      assert(pixels().some((v,i)=>v!==withDepth[i]),'Missing depth guide')
      bank.render(frame,guide)
      assert(pixels().every((v,i)=>v===withDepth[i]),'Lost depth after color-only panel')
      // Reuse the same panel ID across a direct beauty and an HDR anime shot.
      // A precision change must not affect the next shot or its exposure.
      const direct=[{...camera,id:'portrait',look:'realistic',rect:[0,0,1,1]}]
      const anime=[{...direct[0],look:'anime',settings:{float32Blend:true}}]
      const capture=async views=>{
        bank.resetHistory()
        const beauty=bank.capture(frame,views).rgba
        const exposure=await bank.expose({frame:12,rate:24,seed:11,count:2},()=>({frame,views}))
        return [beauty,exposure.rgba]
      }
      const normal=await capture(direct),ink=await capture(anime)
      assert(normal[0].some((v,i)=>v!==ink[0][i]),'Camera look did not change')
      for(const [views,expected] of [[direct,normal],[anime,ink]]){
        const actual=await capture(views)
        for(const [i,pass] of ['beauty','exposure'].entries())
          assert(actual[i].length===expected[i].length&&actual[i].every((v,j)=>v===expected[i][j]),
            views[0].look+' '+pass+' changed on return')
      }
    }else{
      let rejected=false
      try{bank.render(frame,precise({}))}catch(error){rejected=/float32Blend unavailable/.test(error.message)}
      assert(rejected,'Unsupported precision silently accepted')
    }
    bank.render(frame,panels)
    assert(gl.getError()===gl.NO_ERROR&&pixels().every((v,i)=>v===reference[i]),'Precision change leaked into ordinary panels')
    const final=prepare()
    bank.dispose()
    await expectAbort(final)
    return {parallel,cold,warm,crossing,retry}
  }finally{bank.dispose();view.dispose()}
}
