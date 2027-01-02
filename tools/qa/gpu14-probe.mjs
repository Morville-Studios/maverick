// Empty-page controls only. No engine, game code or timer queries. Preserve
// both clocks because delayed callbacks can carry an earlier display stamp.
export async function pacingControl(mode){
  const canvas=document.createElement('canvas')
  canvas.width=1120
  canvas.height=860
  document.body.replaceChildren(canvas)
  let gl
  try{
    if(mode!=='idle'){
      gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:mode==='retained'})
      const attrs=gl?.getContextAttributes()
      if(!attrs?.alpha||!attrs.antialias||attrs.preserveDrawingBuffer!==(mode==='retained'))
        throw Error('Unavailable WebGL2 pacing profile')
    }
    const debug=gl?.getExtension('WEBGL_debug_renderer_info')
    const adapter=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
    if(gl&&(!adapter||/swiftshader|software/i.test(adapter)))throw Error('Hardware control required')
    const frame=[],wall=[]
    let start,previous,clock
    do{
      const stamp=await new Promise(requestAnimationFrame)
      const now=performance.now()
      if(document.hidden||gl?.isContextLost())throw Error('Interrupted pacing control')
      if(start===undefined)start=stamp
      else{
        frame.push(stamp-previous)
        wall.push(now-clock)
      }
      previous=stamp
      clock=now
      if(gl){
        gl.clearColor((frame.length%2)/2,.2,.4,1)
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      }
    }while(previous-start<60000)
    if(gl&&gl.getError()!==gl.NO_ERROR)throw Error('Invalid pacing control')
    return {mode,frame,wall,elapsed:previous-start,adapter,attributes:gl?.getContextAttributes()}
  }finally{
    canvas.remove()
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

// Inject before any game code. Observe actual context acquisition, canvas
// transfers and scene entry rather than treating an engine flag as evidence.
export function installProbe(profile,diagnostic){
  let seed=111
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  let game
  Object.defineProperty(window,'checkGame',{get:()=>game,set(value){
    game=value
    if(document.querySelector('#hud')){
      window.manualStep=game.step.bind(game)
      game.step=()=>0
    }
  }})
  const contexts=new WeakMap(),counts={},gpu=[]
  const increment=key=>counts[key]=(counts[key]??0)+1
  const observe=(type,method,fn)=>{
    const original=type.prototype[method]
    type.prototype[method]=function(...args){
      const result=original.apply(this,args)
      fn(this,args,result)
      return result
    }
  }
  for(const proto of [HTMLCanvasElement,OffscreenCanvas]){
    observe(proto,'getContext',(canvas,[kind],ctx)=>{
      if(ctx&&!contexts.has(canvas)){
        contexts.set(canvas,{kind,ctx})
        if(kind.startsWith('webgl')||kind==='webgpu')gpu.push(ctx)
      }
    })
  }
  window.firstGL=()=>gpu[0]
  if(!profile)return
  if(diagnostic)observe(WebGL2RenderingContext,'compileShader',(gl,[shader])=>{
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
      const source=gl.getShaderSource(shader)
      console.error('Compiler',gl.getShaderInfoLog(shader),source?.length,source?.includes('boxAlpha'))
    }
  })
  let shaderFailure=false
  observe(WebGL2RenderingContext,'getProgramParameter',(gl,[program,param],ok)=>{
    if(shaderFailure||param!==gl.LINK_STATUS||ok)return
    shaderFailure=true
    for(const shader of gl.getAttachedShaders(program)??[]){
      const log=gl.getShaderInfoLog(shader)
      if(log)console.error('Shader compilation failed',log)
    }
    console.error('Link failure',gl.getProgramInfoLog(program),gl.isContextLost())
  })
  observe(CanvasRenderingContext2D,'drawImage',({canvas},[source])=>{
    if(contexts.has(source)&&source!==canvas){
      if(canvas.isConnected)increment('visibleCopy')
      if(contexts.get(source).kind==='webgl2')increment('gpuCopy')
    }
  })
  for(const method of ['texImage2D','texSubImage2D'])observe(WebGL2RenderingContext,method,({canvas},args)=>{
    increment('textureSubmissions')
    const source=args.find(item=>contexts.has(item))
    if(!source)return
    increment('canvasUploads')
    if(contexts.get(source).kind==='webgl2')increment('gpuUpload')
    if(canvas.width===source.width&&canvas.height===source.height)increment('frameUpload')
  })
  for(const method of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'])
    observe(WebGL2RenderingContext,method,()=>increment('draws'))
  for(const method of ['linkProgram','deleteProgram','createTexture','deleteTexture','createFramebuffer','deleteFramebuffer'])
    observe(WebGL2RenderingContext,method,()=>increment(method))
  const programs=new WeakMap()
  observe(WebGL2RenderingContext,'useProgram',(gl,[program])=>{
    if(programs.get(gl)!==program)increment('programSwitches')
    programs.set(gl,program)
  })
  let frames=0
  const request=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window)
  const tickets=new Set()
  window.requestAnimationFrame=fn=>{
    const id=request(time=>{tickets.delete(id);frames++;fn(time)})
    tickets.add(id)
    return id
  }
  window.cancelAnimationFrame=id=>{tickets.delete(id);cancel(id)}
  window.probe={
    reset(){for(const k in counts)counts[k]=0;frames=0},
    read(){
      const visible=[...document.querySelectorAll('canvas')].filter(el=>el.getClientRects().length)
      return {gpuContexts:gpu.length,visible:visible.map(c=>[contexts.get(c)?.kind,c.width,c.height]),frames,
        scheduled:tickets.size,...counts}
    }
  }
}

// Release and restore the same production context. Do not give the test a
// spare context. Keep wall-clock interruption cost outside steady timing.
export async function recover(cycles){
  const gl=firstGL(),canvas=checkGame.Viewport.Canvas
  if(gl.canvas!==canvas)throw Error('The primary context does not own the game surface')
  const next=()=>new Promise(requestAnimationFrame)
  const results=[]
  async function change(type,action){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error(type+' timeout')),6000)
      canvas.addEventListener(type,()=>{clearTimeout(timer);resolve()},{once:true})
      action()
    })
  }
  for(let i=0;i<cycles;i++){
    const controller=gl.getExtension('WEBGL_lose_context')
    if(!controller)throw Error('Missing loss extension')
    const start=performance.now()
    await change('webglcontextlost',()=>controller.loseContext())
    if(!gl.isContextLost())throw Error('Loss did not occur')
    await new Promise(resolve=>setTimeout(resolve,100))
    await change('webglcontextrestored',()=>controller.restoreContext())
    if(gl.isContextLost())throw Error('Restore did not occur')
    probe.reset()
    for(let j=0;j<3;j++){await next();window.redrawPractice()}
    const state=probe.read()
    if(!state.draws||state.gpuContexts!==1||state.visible.length!==1)throw Error('Invalid recovery state')
    results.push({...state,ms:performance.now()-start,meshes:Number(canvas.dataset.handMeshes)})
  }
  return results
}

export async function prepare(game){
  const g=window.checkGame, canvas=g.Viewport.Canvas
  canvas.focus()
  const step=window.manualStep??g.step.bind(g)
  window.resumeGame=()=>g.step=step
  g.step=()=>0
  const key=(key,down)=>canvas.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:key,key,bubbles:true}))
  const next=()=>new Promise(requestAnimationFrame)
  if(game==='circus'){
    g.restartRun()
    for(let i=0;i<25;i++)step(1/60)
    if(!await g.Scenes.Current.chooseStage(1))throw Error('Could not enter stage')
    g.store.set('lives',100)
  }
  if(game==='kungfu')await g.startNewRun()
  let t=0
  const positions=[]
  window.advance=()=>{
    if(game==='cards'){
      // Hold the last pose long enough for deterministic comparison, then
      // resume the same sweep. Never round or replace the resolved angles.
      const sample=t<=120?Math.min(t,90):t-30
      const p={pointerId:1,pointerType:'mouse',isPrimary:true,bubbles:true,buttons:1,
        clientX:560+140*Math.sin(sample/20),clientY:392+60*Math.sin(sample/10)}
      canvas.dispatchEvent(new PointerEvent('pointermove',p))
    }else{
      if(t===84||t===115)positions.push(g.Scenes.Current.player?.x??g.Scenes.Current.sim?.lee?.x??window.__officeTest?.world.player.x)
      if(t===84)key('ArrowRight',true)
      if(t===115)key('ArrowRight',false)
    }
    t++
    step(1/60)
  }
  for(let i=0;i<120;i++){
    await next()
    advance()
  }
  return {id:g.Scenes.Current.Id,loadTime:performance.now(),pose:canvas.dataset.pose,positions}
}

export async function measure(duration,profile){
  if(!profile&&checkGame.Scenes.Current.Id==='fight')checkGame.getRun().lives=100
  const gl=firstGL(),ext=gl?.getExtension('EXT_disjoint_timer_query_webgl2')
  const debug=gl?.getExtension('WEBGL_debug_renderer_info')
  const adapter=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
  const frame=[],cpu=[],gpu=[],pending=[]
  let peakHeap=0,start,previous
  const setup=profile?probe.read():undefined
  if(profile)probe.reset()
  try{
    for(;;){
      const now=await new Promise(requestAnimationFrame)
      const query=ext&&(profile||cpu.length%15===0)
      if(query){
        if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
          for(const q of pending)gl.deleteQuery(q)
          pending.length=0
        }
        while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
          const q=pending.shift()
          gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)
          gl.deleteQuery(q)
        }
        const q=gl.createQuery()
        gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
        pending.push(q)
      }
      const begin=performance.now()
      advance()
      cpu.push(performance.now()-begin)
      if(query)gl.endQuery(ext.TIME_ELAPSED_EXT)
      peakHeap=Math.max(peakHeap,performance.memory?.usedJSHeapSize??0)
      start??=now
      if(previous)frame.push(now-previous)
      previous=now
      if(now-start>=duration)break
    }
    const result={frame,cpu,gpu,peakHeap,adapter,elapsed:previous-start,scene:checkGame.Scenes.Current.Id}
    return profile?{...result,setup,...probe.read()}:result
  }finally{
    for(const q of pending)gl.deleteQuery(q)
  }
}
