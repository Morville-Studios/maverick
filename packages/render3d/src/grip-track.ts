import type {Vec3} from './scene.js'
import {add,compose,inverse,quat,rotate,sub,vector,type Q} from './rig-math.js'

export interface GripSample3D {
  id:string
  seconds:number
  /** Stable pose source revision. Recompile after changing a rig or motion. */
  revision:string
  position:Vec3
  rotation:Q
}
export interface GripSpan3D {
  /** Inclusive acquisition and exclusive release, in absolute seconds. */
  start:number
  end:number
  support:string
}
interface Binding extends GripSpan3D {
  offset:Vec3
  orientation:Q
  revision:string
}

/** Bind one subject to successive rigid sockets. Provide the uncorrected
 * subject pose at acquisition. Adjacent spans transfer the prior held pose.
 * No mutable cursor, finger generation, timeline decisions or scene writes. */
export function gripTrack3D(subject:string,spans:readonly GripSpan3D[],
  sample:(id:string,seconds:number)=>GripSample3D|undefined){
  if(!subject)throw Error('Missing grip subject')
  const bindings:Binding[]=[]
  function read(id:string,seconds:number){
    const value=sample(id,seconds)
    if(!value||value.id!==id||value.seconds!==seconds||!value.revision)
      throw Error('Stale or unavailable grip pose '+id)
    return {position:vector(value.position),rotation:quat(value.rotation),revision:value.revision}
  }
  function held(b:Binding,seconds:number){
    const reference=read(b.support,seconds)
    if(reference.revision!==b.revision)throw Error('Stale grip support '+b.support)
    return {
      position:add(reference.position,rotate(reference.rotation,b.offset)),
      rotation:compose(reference.rotation,b.orientation),
      support:b.support,
      // Direct inputs for constrainLimb3D or evaluatePose3D.
      constraint:{reference,target:vector(b.offset),orientation:quat(b.orientation)}
    }
  }
  for(const {start,end,support} of spans){
    const previous=bindings.at(-1)
    if(!support||subject===support||!Number.isFinite(start)||!Number.isFinite(end)||end<=start)
      throw RangeError('Invalid grip span')
    if(previous&&previous.end>start)throw Error('Competing or unordered grip writers for '+subject)
    const pose=previous?.end===start?held(previous,start):read(subject,start)
    const anchor=read(support,start),local=inverse(anchor.rotation)
    bindings.push({support,start,end,revision:anchor.revision,
      offset:rotate(local,sub(pose.position,anchor.position)),orientation:compose(local,pose.rotation)})
  }
  return (seconds:number)=>{
    if(!Number.isFinite(seconds))throw RangeError('Invalid grip time')
    const binding=bindings.find(b=>seconds>=b.start&&seconds<b.end)
    return binding?held(binding,seconds):undefined
  }
}
