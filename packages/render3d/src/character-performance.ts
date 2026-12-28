import type { Actor3D, AssetInfo, Vec3 } from './scene.js'
import { layerPose3D } from './pose.js'
import {bindingIndex,morphBindings} from './mesh-morphs.js'
import type {MorphGain3D} from './morph-types.js'

function gains(info:AssetInfo,entries:readonly MorphGain3D[],mask=false){
  const result=new Map<string,MorphGain3D>()
  for(const b of entries){
    const id=bindingIndex(info,b)+':'+b.target
    if(result.has(id)||!Number.isFinite(b.gain)||b.gain<(mask?0:-1)||b.gain>1)
      throw Error('Invalid facial binding '+id)
    result.set(id,typeof b.mesh==='number'?{...b,meshName:info.meshes![b.mesh].name}:{...b})
  }
  return result
}

/** One source channel can drive several morphs and local joint rotations.
 * Key weights are absolute and unitless. Joint deltas are XYZ radians. */
export interface FacialChannel3D {
  name: string
  /** Use one time unit throughout a track. Easing belongs to the outgoing segment. */
  keys: readonly (({frame:number}|{seconds:number}) & {weight:number; ease?:'linear'|'smooth'|'hold'})[]
  morphs?: Readonly<Record<string,number>>
  meshMorphs?:readonly MorphGain3D[]
  joints?: Readonly<Record<string,Vec3>>
}

function vector(v:Vec3) {
  if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))throw Error('Invalid character vector')
}

/** Bind captured facial channels or authored expression, blink, gaze and
 * speech envelopes once. Sample against the unmodified body pose per frame. */
export function facialTrack3D(info:AssetInfo, channels:readonly FacialChannel3D[],
  {relative=false,morphMask,jointMask,meshMask,layer='face'}:{
    layer?:string
    /** Applied to scoped morphs only. An unlisted scoped target is suppressed. */
    meshMask?:readonly MorphGain3D[]
    /** Add on top of the sampled GLB animation without replacing authored speech. */
    relative?:boolean
    /** A supplied mask suppresses unlisted targets. Each gain must be in [0,1]. */
    morphMask?:Readonly<Record<string,number>>
    jointMask?:Readonly<Record<string,number>>
  }={}) {
  for(const [mask,targets] of [[morphMask,info.morphs],[jointMask,info.joints]] as const)
    for(const [id,gain] of Object.entries(mask??{}))
      if(!targets?.includes(id)||!Number.isFinite(gain)||gain<0||gain>1)throw Error('Invalid facial mask '+id)
  const seconds=channels.length>0 && channels[0].keys.length>0 && 'seconds' in channels[0].keys[0]
  const names=new Set<string>()
  const mask=meshMask&&gains(info,meshMask,true)
  if(typeof layer!=='string'||!layer)throw Error('Invalid facial layer')
  const tracks=structuredClone(channels).map(({name,keys:source,morphs={},joints={},meshMorphs=[]})=>{
    const keys=source.map(key=>({frame:'seconds' in key?key.seconds:key.frame,weight:key.weight,ease:key.ease}))
    if(!name||names.has(name)||!keys.length)throw Error('Invalid facial channel '+name)
    names.add(name)
    let previous=-1
    for(const [i,{frame,weight,ease}] of keys.entries()) {
      if(seconds!==('seconds' in source[i])||!['linear','smooth','hold'].includes(ease??'linear')||
        !Number.isFinite(frame)||frame<0||(!seconds&&!Number.isSafeInteger(frame))||frame<=previous||!Number.isFinite(weight)||Math.abs(weight)>1)
        throw Error('Invalid facial key '+name)
      previous=frame
    }
    const shapes=Object.entries(morphs)
    const bones=Object.entries(joints)
    if(!shapes.length&&!bones.length&&!meshMorphs.length)throw Error('Unbound facial channel '+name)
    const scoped=[]
    for(const [id,b] of gains(info,meshMorphs)){
      if(Object.hasOwn(morphs,b.target))throw Error('Duplicate facial binding '+id)
      const gain=b.gain*(mask?(mask.get(id)?.gain??0):1)
      if(gain)scoped.push({...b,gain})
    }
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
      const t=(frame-a.frame)/(b.frame-a.frame)
      const progress=a.ease==='hold'?0:a.ease==='smooth'?t*t*(3-2*t):t
      return a.weight+(b.weight-a.weight)*progress
    }
    const masked=shapes.map(([id,gain])=>[id,gain*(morphMask?(morphMask[id]??0):1)] as const).filter(([,gain])=>gain)
    return {value,shapes:masked,bones,scoped,name}
  })
  const asset=info.id
  return (actor:Actor3D,frame:number):Actor3D=>{
    if(actor.asset!==asset||!Number.isFinite(frame)||frame<0)throw Error('Invalid facial sample')
    const morphs=new Map(Object.entries((relative?actor.morphOffsets:actor.morphs)??{}))
    let offsets=actor.jointOffsets??{}
    const next=[...actor.meshMorphs??[]]
    for(const {value,shapes,bones,scoped,name} of tracks) {
      const weight=value(frame)
      for(const {gain,...binding} of scoped)
        next.push({...binding,layer,channel:name,weight:weight*gain,mode:relative?'add':'replace'})
      for(const [name,gain] of shapes)morphs.set(name,(morphs.get(name)??0)+weight*gain)
      if(weight&&bones.length){
        const rotations=Object.fromEntries(bones.map(([name,[x,y,z]])=>[name,[x*weight,y*weight,z*weight] as Vec3]))
        offsets=layerPose3D(offsets,rotations,1,jointMask,'additive')
      }
    }
    const result:Actor3D={...actor,jointOffsets:offsets}
    if(relative)result.morphOffsets=Object.fromEntries(morphs)
    else result.morphs=Object.fromEntries(Array.from(morphs,([key,v])=>[key,Math.max(-1,Math.min(1,v))]))
    if(next.length)result.meshMorphs=next
    if(next.length||result.bakedMorphs)morphBindings(result,info)
    return result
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
