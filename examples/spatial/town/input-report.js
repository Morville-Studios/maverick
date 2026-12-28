// Keep only aggregate counts, never controller poses or joint coordinates.
export function inputReport(){
  const devices=new Map(),sources=new WeakMap(),events=new Map()
  const pointers=new WeakMap(),cancelled=new WeakSet()
  let stopped=false
  function device(source){
    if(source&&sources.has(source))return sources.get(source)
    const id=(source?.handedness??'unknown')+' '+(source?.hand?'hand':'controller')
    if(!devices.has(id))devices.set(id,{id,visibleFrames:0,targetFrames:0,trackingLosses:0,reacquired:0,
      held:false,gripping:false,cycles:0,grips:0,duplicates:0,unmatched:0,cancelled:0})
    const data=devices.get(id)
    if(source)sources.set(source,data)
    return data
  }
  function lost(data){
    if(data.tracked){data.tracked=false;data.trackingLosses++}
    if(data.gripping){data.gripping=false;data.cancelled++}
    if(data.held){data.held=false;data.cancelled++}
  }
  return {
    stop(){stopped=true},
    cancel(pointer,source){
      if(stopped)return
      const data=source?device(source):pointers.get(pointer)
      if(!data)return
      // A forced up from tracking loss must never complete a test cycle.
      if(data.held)cancelled.add(pointer)
      lost(data)
    },
    track(pointer,source,targeted){
      const data=device(source)
      pointers.set(pointer,data)
      if(!pointer.visible){lost(data);return}
      if(data.tracked===false)data.reacquired++
      data.tracked=true
      data.visibleFrames++
      if(targeted)data.targetFrames++
    },
    event(source,kind,pointer){
      if(stopped)return
      if(pointer&&cancelled.delete(pointer)&&kind==='up')return
      const data=device(source)
      if(pointer)pointers.set(pointer,data)
      const key=data.id+' '+kind
      events.set(key,(events.get(key)??0)+1)
      const grip=kind==='squeeze'||kind==='release',held=grip?'gripping':'held'
      if(kind==='select'||kind==='pinch'||kind==='squeeze'){
        if(data[held])data.duplicates++
        data[held]=true
      }else if(kind==='up'||kind==='release'){
        if(!data[held])data.unmatched++
        else data[grip?'grips':'cycles']++
        data[held]=false
      }
    },
    report(){
      return {interactions:Object.fromEntries(events),devices:Array.from(devices.values(),data=>({...data}))}
    }
  }
}
