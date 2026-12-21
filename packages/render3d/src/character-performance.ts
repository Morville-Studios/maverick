import type { Actor3D, AssetInfo, Vec3 } from './scene.js'
import { layerPose3D } from './pose.js'

/** One source channel can drive several morphs and local joint rotations.
 * Key weights are absolute and unitless. Joint deltas are XYZ radians. */
export interface FacialChannel3D {
  name: string
  keys: readonly {frame:number; weight:number}[]
  morphs?: Readonly<Record<string,number>>
  joints?: Readonly<Record<string,Vec3>>
}

function vector(v:Vec3) {
  if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))throw Error('Invalid character vector')
}

/** Bind captured facial channels or authored expression, blink, gaze and
 * speech envelopes once. Sample against the unmodified body pose per frame. */
export function facialTrack3D(info:AssetInfo, channels:readonly FacialChannel3D[]) {
  const names=new Set<string>()
  const tracks=structuredClone(channels).map(({name,keys,morphs={},joints={}})=>{
    if(!name||names.has(name)||!keys.length)throw Error('Invalid facial channel '+name)
    names.add(name)
    let previous=-1
    for(const {frame,weight} of keys) {
      if(!Number.isSafeInteger(frame)||frame<=previous||!Number.isFinite(weight)||Math.abs(weight)>1)
        throw Error('Invalid facial key '+name)
      previous=frame
    }
    const shapes=Object.entries(morphs)
    const bones=Object.entries(joints)
    if(!shapes.length&&!bones.length)throw Error('Unbound facial channel '+name)
    for(const [target,gain] of shapes) {
      if(!info.morphs?.includes(target)||!Number.isFinite(gain)||Math.abs(gain)>1)
        throw Error('Invalid facial morph '+target)
    }
    for(const [target,delta] of bones) {
      if(!info.joints.includes(target))throw Error('Missing facial joint '+target)
      vector(delta)
    }
    function value(frame:number){
      if(frame<keys[0].frame||frame>keys[keys.length-1].frame)return 0
      let lo=0,hi=keys.length-1
      while(lo<hi){
        const mid=(lo+hi)>>>1
        if(keys[mid].frame<frame)lo=mid+1
        else hi=mid
      }
      const b=keys[lo]
      if(frame===b.frame)return b.weight
      const a=keys[lo-1]
      return a.weight+(b.weight-a.weight)*(frame-a.frame)/(b.frame-a.frame)
    }
    return {value,shapes,bones}
  })
  const asset=info.id
  return (actor:Actor3D,frame:number):Actor3D=>{
    if(actor.asset!==asset||!Number.isFinite(frame)||frame<0)throw Error('Invalid facial sample')
    const morphs=new Map(Object.entries(actor.morphs??{}))
    let offsets=actor.jointOffsets??{}
    for(const {value,shapes,bones} of tracks) {
      const weight=value(frame)
      for(const [name,gain] of shapes)morphs.set(name,(morphs.get(name)??0)+weight*gain)
      if(weight&&bones.length){
        const rotations=Object.fromEntries(bones.map(([name,[x,y,z]])=>[name,[x*weight,y*weight,z*weight] as Vec3]))
        offsets=layerPose3D(offsets,rotations,1,undefined,'additive')
      }
    }
    const bounded=Object.fromEntries(Array.from(morphs,([key,v])=>[key,Math.max(-1,Math.min(1,v))]))
    return {...actor,morphs:bounded,jointOffsets:offsets}
  }
}

/** A host-sampled pair of actors. The anchors are world-space hand, foot or
 * socket positions in the original poses. A zero share leaves that actor fixed. */
export interface InteractionPose3D {
  actor: Actor3D
  anchor: Vec3
}

/** Warp roots smoothly toward a shared contact without changing joint poses,
 * clip times or either actor's controller. Supply fresh poses on each sample.
 * The interval ends in full contact. Swap start and end progress to release. */
export function alignInteraction3D(first:InteractionPose3D, second:InteractionPose3D,
  progress:number, firstShare=.5):[Actor3D,Actor3D] {
  if(first.actor.id===second.actor.id||![progress,firstShare].every(n=>Number.isFinite(n)&&n>=0&&n<=1))
    throw Error('Invalid interaction')
  vector(first.anchor)
  vector(second.anchor)
  const amount=progress*progress*(3-2*progress)
  const warp=(actor:Actor3D,share:number):Actor3D=>{
    const root=actor.position??[0,0,0]
    vector(root)
    const coordinate=(i:number)=>root[i]+(second.anchor[i]-first.anchor[i])*amount*share
    return {...actor,position:[coordinate(0),coordinate(1),coordinate(2)]}
  }
  return [warp(first.actor,firstShare),warp(second.actor,firstShare-1)]
}
