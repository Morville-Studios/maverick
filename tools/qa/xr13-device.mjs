// Extend the existing two-eye emulator only at browser-owned boundaries.
export function instrumentSessions(){
  const xr=navigator.xr,request=xr.requestSession
  const sessions=[]
  const audit=window.audit={mode:'deny',requests:0,tracking:true,peakSessions:0,peakCallbacks:0}
  audit.report=()=>sessions.map(({session,pending,bindings})=>({
    ended:!!session.ended,pending:pending.size,
    listeners:bindings.filter(b=>!b.signal.aborted).map(b=>b.name)
  }))
  xr.requestSession=async(...args)=>{
    audit.requests++
    if(audit.mode==='deny')throw new DOMException('XR permission denied','NotAllowedError')
    const session=await request.apply(xr,args)
    const pending=new Set(),bindings=[]
    sessions.push({session,pending,bindings})
    audit.peakSessions=Math.max(audit.peakSessions,sessions.filter(s=>!s.session.ended).length)
    audit.session=session
    const on=session.addEventListener.bind(session)
    session.addEventListener=(name,fn,options)=>{
      if(options?.signal)bindings.push({name,signal:options.signal})
      return on(name,fn,options)
    }
    const raf=session.requestAnimationFrame.bind(session),cancel=session.cancelAnimationFrame.bind(session)
    session.cancelAnimationFrame=id=>{pending.delete(id);cancel(id)}
    session.requestAnimationFrame=callback=>{
      const id=raf((ms,frame)=>{
        pending.delete(id)
        const pose=frame.getViewerPose
        frame.getViewerPose=()=>{
          const p=pose()
          if(!audit.tracking){audit.lost=true;return null}
          if(audit.mode==='mono'&&p){
            stereo.stall=true
            return {...p,views:p.views.slice(0,1)}
          }
          return p
        }
        callback(ms,frame)
      })
      pending.add(id)
      audit.peakCallbacks=Math.max(audit.peakCallbacks,pending.size)
      return id
    }
    return session
  }
}
