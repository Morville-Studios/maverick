// Isolate platform faults to one fresh canvas, leaving other views untouched.
export async function checkRecovery(rig,texture){
  const {createViewport,prepareFrameAsync}=await import('/dist/index.js')
  const {FrameProfiler3D}=await import('/dist/diagnostics.js')
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const decode=encoded=>Uint8Array.from(atob(encoded),s=>s.charCodeAt(0)).buffer
  const unavailable=document.createElement('canvas')
  unavailable.getContext=()=>null
  let failure
  try{createViewport(unavailable)}catch(error){failure=error.code}
  assert(failure==='webgl2-unavailable','Missing actionable WebGL2 failure')
  const canvas=document.createElement('canvas')
  canvas.width=128;canvas.height=96
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  const extension=gl.getExtension.bind(gl),param=gl.getParameter.bind(gl)
  const limits={maxTexture:param(gl.MAX_TEXTURE_SIZE),maxTarget:param(gl.MAX_RENDERBUFFER_SIZE),
    maxCube:param(gl.MAX_CUBE_MAP_TEXTURE_SIZE),timer:!!extension('EXT_disjoint_timer_query_webgl2'),
    xr:await navigator.xr?.isSessionSupported('immersive-vr').catch(()=>false)??false}
  const disabled=['KHR_parallel_shader_compile','EXT_disjoint_timer_query_webgl2','EXT_color_buffer_float',
    'EXT_color_buffer_half_float','EXT_texture_filter_anisotropic','WEBGL_compressed_texture_s3tc',
    'WEBGL_compressed_texture_etc','WEBGL_compressed_texture_astc']
  gl.getExtension=name=>disabled.includes(name)?null:extension(name)
  gl.getParameter=name=>name===gl.MAX_TEXTURE_SIZE?128:param(name)
  const view=createViewport(canvas),meter=new FrameProfiler3D(view)
  const frame={camera:{kind:'perspective',position:[0,1,4],target:[0,1,0],fov:.9},screens:[{
      node:'button',width:64,height:64,items:[{x:0,y:0,width:64,height:64,color:0xff1122}]}],nodes:[
    {id:'button',shape:'box',position:[0,1,.4],scale:[.5,.5,.1]},
    {id:'ball',shape:'sphere',position:[-.8,.6,0],color:0x00ff55}],
    actors:[{id:'extra',asset:'rig',motion:{clip:'walk',seconds:.37}}]}
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const event=name=>new Promise(done=>canvas.addEventListener(name,done,{once:true}))
  const read=()=>{
    const pixels=new Uint8Array(canvas.width*canvas.height*4)
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    assert(new Set(pixels).size>5 && gl.getError()===gl.NO_ERROR,'Bad restored image')
    return pixels
  }
  let taps=0,commands=0
  for(const method of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){
    const draw=gl[method].bind(gl)
    gl[method]=(...args)=>{commands++;draw(...args)}
  }
  const tap=()=>taps++
  canvas.addEventListener('pointerdown',tap)
  const bitmap=window.createImageBitmap
  let resume
  try{
    const caps=meter.capabilities
    assert(!caps.gpuTimer&&!caps.floatTargets&&caps.maxTextureSize===128,'Optional feature fallback bypassed')
    let rejected=false
    try{view.resize(129,96)}catch(error){rejected=error instanceof RangeError}
    assert(rejected&&canvas.width===128,'Oversized buffer was accepted')
    const bytes=decode(rig)
    await view.loadGLB('rig',bytes)
    const first=await prepareFrameAsync(view,frame),image=read()
    for(let i=0;i<10;i++){
      const ext=extension('WEBGL_lose_context')
      assert(ext,'No loss simulation')
      let cancelled
      if(i%2===0){
        let notify
        const started=new Promise(done=>{notify=done})
        const gate=new Promise(done=>{resume=done})
        window.createImageBitmap=async(...args)=>{notify();await gate;return bitmap(...args)}
        cancelled=view.loadGLB('pending',decode(texture)).then(()=>false,e=>e.name==='AbortError')
        await Promise.race([started,cancelled.then(()=>{throw Error('Decoder did not stall')})])
      }else view.render(frame)
      const lost=event('webglcontextlost')
      ext.loseContext()
      await lost
      if(cancelled)assert(await cancelled,'Decode survived context loss')
      window.createImageBitmap=bitmap
      resume?.()
      assert(view.status==='lost'&&!view.render(frame).draws&&!view.pickScreen(.5,.5),'Stale draw')
      await pause(100)
      const restored=event('webglcontextrestored')
      ext.restoreContext()
      await restored
      assert(view.status==='ready','Restore failed')
      await view.loadGLB('pending',bytes)
      view.unloadGLB('pending')
      const stats=meter.measure(i,()=>view.render(frame))
      assert(stats.draws===first.draws&&stats.geometries===first.geometries&&stats.textures===first.textures,
        'Changed resources after restore '+i+' '+JSON.stringify({first,stats}))
      assert(read().every((p,j)=>image[j]===p),'Changed image on cycle '+i)
      const hit=view.pickScreen(.5,.5)
      assert(hit?.node==='button'&&Math.abs(hit.x-32)<.1&&Math.abs(hit.y-32)<.1,'Restored hit test')
      canvas.dispatchEvent(new Event('pointerdown'))
      assert(taps===i+1,'Lost or duplicated control')
      const draws=commands
      await new Promise(requestAnimationFrame)
      assert(draws===commands,'Unexpected additional draw')
    }
    return {limits,disabled,cycles:taps,first}
  }finally{
    window.createImageBitmap=bitmap
    resume?.()
    canvas.removeEventListener('pointerdown',tap)
    meter.dispose();view.dispose()
  }
}
