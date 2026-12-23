// Standalone browser test, invoked by browser.mjs. Only Maverick assets.
export async function checkCameraPreparation(glb,textured) {
  const {createViewport,prepareGLB}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const canvas=document.createElement('canvas')
  canvas.width=192;canvas.height=96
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
    const out=new Uint8Array(192*96*4)
    gl.readPixels(0,0,192,96,gl.RGBA,gl.UNSIGNED_BYTE,out)
    return out
  }
  const expectAbort=async promise=>{
    try{await promise}catch(e){if(e.name==='AbortError')return;throw e}
    throw Error('Expected cancellation')
  }
  const prepare=(signal)=>bank.prepareFrameAsync(frame,panels,{signal})
  async function measure(){
    const before=bank.evaluations,calls=presentations,links=programs
    const tasks=[]
    const observer=PerformanceObserver.supportedEntryTypes.includes('longtask')
      ? new PerformanceObserver(list=>tasks.push(...list.getEntries())) : null
    observer?.observe({entryTypes:['longtask']})
    const start=performance.now()
    const pending=prepare()
    const queueMs=performance.now()-start
    const stats=await pending
    const elapsedMs=performance.now()-start
    const image=pixels()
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
    return {...stats,longestTaskMs,queueMs,elapsedMs,linked:programs-links}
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
    const cold=await measure(),warm=await measure()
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
    assert(retry.geometries===warm.geometries&&retry.textures===warm.textures&&retry.linked===0,'Resources grew on retry')
    const final=prepare()
    bank.dispose()
    await expectAbort(final)
    return {parallel,cold,warm,retry}
  }finally{bank.dispose();view.dispose()}
}
