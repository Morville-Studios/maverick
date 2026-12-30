/** Call from a user gesture. The browser owns permission prompt timing. */
export function supportsVR3D(){
  if(!globalThis.isSecureContext||!globalThis.navigator?.xr)return Promise.resolve(false)
  return Promise.resolve().then(()=>navigator.xr.isSessionSupported('immersive-vr')).catch(()=>false)
}

const owners=new WeakMap()

export function startXRSession3D(canvas,options){
  if(owners.has(canvas))throw Error('VR entry already in progress')
  const timeout=options.timeoutMs??10000
  if(!Number.isFinite(timeout)||timeout<=0||timeout>2147483647)throw RangeError('Invalid VR timeout')
  const controller=new AbortController()
  const {signal}=controller
  let session,headset,space,input,frameId,timer,deadline
  let phase='request'
  const end=error=>finish(error,false)
  const handle={end,signal}
  owners.set(canvas,handle)

  async function close(xr){
    try{await xr.end()}catch(error){console.warn('VR exit',error)}
  }
  function finish(error,native){
    if(signal.aborted)return
    clearTimeout(timer)
    controller.abort()
    if(session&&!native)void close(session)
    try{
      if(frameId!=null)session.cancelAnimationFrame?.(frameId)
    }finally{
      try{headset?.dispose()}finally{
        owners.delete(canvas)
        options.onEnd(error==null?undefined:error instanceof Error?error:Error(String(error)))
      }
    }
  }
  // Refresh the deadline on a complete eye pair without allocating a timer per frame.
  function check(){
    if(signal.aborted)return
    const left=deadline-performance.now()
    if(left>0){timer=setTimeout(check,left);return}
    end(Error(phase==='setup'?'VR setup timed out. Retry entry.':
      phase==='first'?'No stereo frame. No tracked frame received for both eyes. Retry entry.':
      'No tracked frame received. Recenter and retry.'))
  }
  function arm(){
    clearTimeout(timer)
    if(phase==='drawing'&&session.visibilityState==='hidden')return
    deadline=performance.now()+timeout
    timer=setTimeout(check,timeout)
  }
  function visibility(){
    try{
      input?.setEnabled(session.visibilityState==='visible')
      if(phase==='drawing')arm()
      options.onVisibility?.(session.visibilityState)
    }catch(error){end(error)}
  }
  function tick(time,frame){
    frameId=undefined
    if(signal.aborted)return
    try{
      const state=session.visibilityState
      if(state!=='hidden'&&headset.prepare(frame,space)){
        options.onFrame(time,state==='visible')
        if(signal.aborted)return
        if(headset.stereoDrawn){
          phase='drawing'
          deadline=performance.now()+timeout
        }
      }
      if(!signal.aborted)frameId=session.requestAnimationFrame(tick)
    }catch(error){end(error)}
  }
  async function enter(){
    session=await navigator.xr.requestSession('immersive-vr',{
      requiredFeatures:['local-floor'],optionalFeatures:options.optionalFeatures??[]
    })
    if(signal.aborted){void close(session);return}
    session.addEventListener('end',()=>finish(undefined,true),{signal,once:true})
    session.addEventListener('visibilitychange',visibility,{signal})
    canvas.addEventListener('webglcontextlost',()=>end(Error('VR graphics context lost. Retry after recovery.')),{signal})
    phase='setup'
    arm()
    const setup=await options.setup(session,signal)
    if(signal.aborted){setup?.headset?.dispose();return}
    headset=setup.headset
    input=setup.input
    input?.setEnabled(session.visibilityState==='visible')
    const gl=canvas.getContext('webgl2')
    if(!gl||gl.isContextLost())throw Error('WebGL2 unavailable for VR')
    if(!gl.getContextAttributes()?.xrCompatible)await gl.makeXRCompatible()
    if(signal.aborted)return
    space=await session.requestReferenceSpace('local-floor')
    if(signal.aborted)return
    const size=headset.start(session,setup.scale??1,space,setup.direct??false)
    phase='first'
    arm()
    options.onReady?.(size)
    if(!signal.aborted)frameId=session.requestAnimationFrame(tick)
  }
  void enter().catch(end)
  return handle
}
