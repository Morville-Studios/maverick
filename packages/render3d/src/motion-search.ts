import type {Vec3} from './scene.js'
import {zero,sub,add,mul,vector,clamp} from './rig-math.js'

export interface MotionFeature3D {
  id:string
  /** Supplied joint and trajectory channels in the same order as the query. */
  values:readonly number[]
}

/** Flat exact search with weighted squared distance and nonnegative partial-cost pruning. */
export class MotionSearch3D {
  private ids:string[]
  private data:Float64Array
  private weights:number[]
  constructor(samples:readonly MotionFeature3D[],weights:readonly number[]){
    if(!samples.length||!weights.length||weights.some(w=>!Number.isFinite(w)||w<0))throw RangeError('Invalid motion bank')
    this.weights=weights.slice()
    this.data=new Float64Array(samples.length*weights.length)
    const ordered=samples.slice().sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
    this.ids=ordered.map(({values,id},i)=>{
      if(!id||ordered[i-1]?.id===id||values.length!==weights.length||!values.every(Number.isFinite))
        throw Error('Invalid motion feature')
      this.data.set(values,i*weights.length)
      return id
    })
  }
  nearest(values:readonly number[]){
    const {weights,data,ids}=this
    if(values.length!==weights.length||!values.every(Number.isFinite))throw Error('Invalid motion query')
    let best=0,cost=Infinity
    for(let i=0;i<ids.length;i++){
      let sum=0
      const offset=i*weights.length
      for(let j=0;j<weights.length;j++){
        const d=data[offset+j]-values[j]
        sum+=weights[j]*d*d
        if(sum>=cost)break
      }
      if(sum<cost){cost=sum;best=i}
    }
    return {id:ids[best],cost}
  }
}

export interface MotionEndpoint3D {position:Vec3; yaw:number}

/** Wrap a fresh bindLoadedMotion3D or pose cursor. Endpoints are relative to clip start
 * at the end of the window. Apply only the returned deltas. */
export function warpMotion3D(cursor:{advance:(seconds:number)=>{delta:Vec3;events:{name:string;seconds:number}[]}},
  start:number,end:number,authored:MotionEndpoint3D){
  if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||!Number.isFinite(authored.yaw))
    throw RangeError('Invalid warp window')
  const endpoint=vector(authored.position)
  let offset=zero,yaw=0,finished=false,last=0
  return {
    advance(seconds:number,target:MotionEndpoint3D,authoredYawDelta=0){
      if(seconds<last||![target.yaw,seconds,authoredYawDelta].every(Number.isFinite))throw Error('Invalid warp sample')
      const desired=sub(vector(target.position),endpoint)
      const motion=cursor.advance(seconds)
      if(finished||seconds===last)return {...motion,yawDelta:authoredYawDelta}
      last=seconds
      const u=clamp((seconds-start)/(end-start),0,1),weight=u*u*(3-2*u)
      const correction=mul(desired,weight)
      const angle=target.yaw-authored.yaw
      let shortest=Math.atan2(Math.sin(angle),Math.cos(angle))
      if(weight)shortest+=Math.round((yaw-shortest*weight)/(2*Math.PI))*2*Math.PI
      const turn=shortest*weight
      const delta=add(motion.delta,sub(correction,offset)),yawDelta=authoredYawDelta+turn-yaw
      offset=correction
      yaw=turn
      finished=seconds>=end
      return {...motion,delta,yawDelta}
    }
  }
}
