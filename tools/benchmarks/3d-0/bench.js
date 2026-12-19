export async function twoD(){
  const {GameViewport,GameLog,GameLogLevels,SpriteManager}=await import('./engine.js')
  const results=[]
  for(const mode of ['default','webgl2','fallback']){
    const logger=new GameLog('probe',GameLogLevels.info)
    const vp=new GameViewport(new SpriteManager(logger),logger,{width:128,height:128,dpr:1,
      ...(mode==='default'?{}:{renderer:'webgl2'})})
    const c=document.createElement('canvas')
    if(mode==='fallback')c.getContext('2d')
    vp.attachCanvas(c)
    vp.drawRect(0,0,128,128,'#00ff00')
    vp.flush()
    const copy=document.createElement('canvas').getContext('2d')
    copy.drawImage(c,0,0)
    const pixel=Array.from(copy.getImageData(64,64,1,1).data)
    results.push({mode,renderer:vp.ActiveRenderer,pixel})
    vp.detachCanvas()
  }
  return results
}

export async function test(name,id,clip,warm,measure){
  const canvas=document.querySelector('canvas')
  const bytes=await (await fetch('./data/'+id+'.glb')).arrayBuffer()
  const now=()=>performance.now()
  const start=now()
  const {create}=await import('./'+name+'.js')
  const loaded=now()
  const actor=await create(canvas,bytes,clip)
  const gl=canvas.getContext('webgl2')
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
  const pixels=new Uint8Array(4)
  function check(){
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    const error=gl.getError()
    if(error||gl.isContextLost())throw Error('GL error '+error)
  }
  actor.draw(0)
  check()
  const first=now()
  const poses=[]
  for(const t of [0,.137,.31,.51]){
    actor.draw(t)
    poses.push(actor.joints())
  }
  const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(now())))
  const intervals=[],cpu=[]
  const begin=await frame()
  let last=begin
  while(last-begin<warm+measure){
    const t=now()
    actor.draw((last-begin)*.001)
    const cost=now()-t
    const end=await frame()
    if(last-begin>=warm){intervals.push(end-last);cpu.push(cost)}
    last=end
  }
  // Separate completion test. No vsync wait between poses. Force completion
  // once per batch and report it separately from normal presentation.
  const batches=[]
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const gpuTimes=[]
  const queries=[]
  check()
  if(timer)gl.getParameter(timer.GPU_DISJOINT_EXT)
  for(let batch=0;batch<12;batch++){
    const q=timer&&gl.createQuery()
    if(q)gl.beginQuery(timer.TIME_ELAPSED_EXT,q)
    const before=now()
    for(let i=0;i<12;i++)actor.draw((batch*12+i)/60)
    check()
    batches.push((now()-before)/12)
    if(q){gl.endQuery(timer.TIME_ELAPSED_EXT);queries.push(q)}
  }
  await frame()
  await frame()
  if(timer&&!gl.getParameter(timer.GPU_DISJOINT_EXT)){
    for(const q of queries){
      if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){
        gpuTimes.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/12e6)
      }
    }
  }
  for(const q of queries)gl.deleteQuery(q)
  actor.draw(.137)
  check()
  const png=canvas.toDataURL().split(',')[1]
  const stats=a=>{
    a.sort((x,y)=>x-y)
    return {n:a.length,p50:a[Math.ceil(.5*a.length)-1],p95:a[Math.ceil(.95*a.length)-1],mean:a.reduce((x,y)=>x+y,0)/a.length}
  }
  const result={name,id,clip,gpu,browser:navigator.userAgent,importMs:loaded-start,firstMs:first-loaded,
    batch:stats(batches),gpuMs:gpuTimes.length?stats(gpuTimes):null,frame:stats(intervals),cpu:stats(cpu),poses,png}
  actor.dispose()
  return result
}
