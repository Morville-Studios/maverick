import {layerPose3D,type JointOffsets3D} from './pose.js'

export type AnimationNode3D =
  | {states:Readonly<Record<string,AnimationNode3D>>;initial:string}
  | {samples:readonly {clip:string;at:number}[]}
export interface AnimationTransition3D { path:readonly string[]; seconds:number }

/** Evaluate a nested state path and linear blend space. Game logic owns transition choices.
 * Interruptions retain the actual mixed weights and emit events only for changed levels. */
export class AnimationGraph3D {
  private path:string[]=[]
  private from=new Map<string,number>()
  private weights=new Map<string,number>()
  private elapsed=0
  private duration=0
  constructor(private readonly root:AnimationNode3D){}

  step(dt:number,parameter:number,transition?:AnimationTransition3D){
    const requested=transition?.path??this.path
    if(![dt,parameter,transition?.seconds??0].every(Number.isFinite)||dt<0||(transition?.seconds??0)<0)
      throw RangeError('Invalid animation time')
    let node=this.root
    const path:string[]=[],seen=new Set<AnimationNode3D>()
    while('states' in node){
      if(seen.has(node))throw Error('Animation graph cycle')
      seen.add(node)
      const name:string=requested[path.length]??node.initial
      if(!Object.hasOwn(node.states,name))throw Error('Unknown state '+name)
      path.push(name)
      node=node.states[name]
    }
    const {samples}=node
    if(path.length<requested.length||!samples.length||samples.some(({clip,at},i)=>!clip||!Number.isFinite(at)||i&&samples[i-1].at>=at))
      throw Error('Invalid blend space')
    let common=0
    while(common<path.length&&path[common]===this.path[common])common++
    const events=[...this.path.slice(common).reverse().map(state=>({type:'exit',state})),
      ...path.slice(common).map(state=>({type:'enter',state}))]
    if(events.length){
      this.from=this.weights
      this.duration=this.weights.size?(transition?.seconds??0):0
      this.elapsed=0
    }
    this.path=path
    this.elapsed+=dt
    const t=this.duration?Math.min(1,this.elapsed/this.duration):1
    const weights=new Map<string,number>()
    function add(clip:string,w:number){if(w>0)weights.set(clip,(weights.get(clip)??0)+w)}
    this.from.forEach((w,key)=>add(key,w*(1-t)))
    const upper=samples.findIndex(s=>s.at>=parameter)
    if(upper<=0)add(samples[upper===0?0:samples.length-1].clip,t)
    else {
      const a=samples[upper-1],b=samples[upper],u=(parameter-a.at)/(b.at-a.at)
      add(a.clip,t*(1-u));add(b.clip,t*u)
    }
    this.weights=weights
    if(t===1)this.from=new Map()
    return {path:path.slice(),weights:new Map(weights),events}
  }

  pose(base:JointOffsets3D,sample:(clip:string)=>JointOffsets3D,mask?:Readonly<Record<string,number>>){
    let total=0,pose=base
    this.weights.forEach((w,clip)=>{
      total+=w
      const value=sample(clip)
      // A missing channel contributes the base rotation, including when
      // an earlier clip introduced a joint missing from the supplied base.
      const layer=Object.assign(Object.create(null),value)
      for(const joint of Object.keys(pose))if(!Object.hasOwn(value,joint))
        layer[joint]=Object.hasOwn(base,joint)?base[joint]:[0,0,0]
      pose=layerPose3D(pose,layer,w/total)
    })
    return layerPose3D(base,pose,1,mask)
  }
}
