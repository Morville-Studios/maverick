import {dot,length,mul,sub,vector} from '../rig-math.js'
import type {Vec3} from '../scene.js'

/** Closed contact interval in seconds and metres. One point per interval.
 * Anchor is on the receiving plane. Supply its own interval for each pivot. */
export interface SupportWindow3D {
  id:string
  start:number
  end:number
  anchor:Vec3
  normal:Vec3
  maxSlip:number
  maxClearance:number
  /** Trusted stage-space speed bound in metres/second, including rotation. */
  maxSpeed?:number
}

/** Include authored boundaries even when keys and uniform samples miss them.
 * Missing windows or speed bounds cannot qualify the continuous path.
 * Sample a point on the actual sole or attachment, already transformed to stage space. */
export function measureSupport3D(windows:readonly SupportWindow3D[],times:readonly number[],
  sample:(seconds:number,id:string)=>Vec3){
  if(!times.every(Number.isFinite))throw RangeError('Invalid support time')
  const reports=windows.map(w=>{
    const {start,end,maxSlip,maxClearance,maxSpeed}=w
    const size=length(vector(w.normal))
    const anchor=vector(w.anchor)
    if(!w.id||![start,end,maxSlip,maxClearance,size].every(Number.isFinite)||start>end||
      size<1e-12||maxSlip<0||maxClearance<0||maxSpeed!==undefined&&(!Number.isFinite(maxSpeed)||maxSpeed<0))
      throw RangeError('Invalid support window')
    const normal=mul(w.normal,1/size)
    const keys=[...new Set([start,...times.filter(t=>t>start&&t<end),end])].sort((a,b)=>a-b)
    let peakSlip=0,lowest=Infinity,highest=-Infinity,unknown=maxSpeed===undefined
    let firstViolation:number|undefined
    let prior:Vec3|undefined
    for(const [i,t] of keys.entries()){
      const position=vector(sample(t,w.id)),offset=sub(position,anchor)
      const clearance=dot(normal,offset),slip=length(sub(offset,mul(normal,clearance)))
      if(!Number.isFinite(slip))throw RangeError('Invalid support point')
      if(slip>maxSlip||Math.abs(clearance)>maxClearance)firstViolation??=t
      if(prior){
        const travel=maxSpeed===undefined?Infinity:maxSpeed*(t-keys[i-1])
        // Every intermediate point is within half the travel bound of one endpoint.
        const previous=dot(prior,normal)
        if(length(sub(offset,prior))>travel+1e-12)throw RangeError('Observed travel exceeds speed bound')
        if(Math.max(slip,length(sub(prior,mul(normal,previous))))+travel/2>maxSlip||
          Math.max(Math.abs(previous),Math.abs(clearance))+travel/2>maxClearance)unknown=true
      }
      peakSlip=Math.max(peakSlip,slip)
      lowest=Math.min(lowest,clearance)
      highest=Math.max(highest,clearance)
      prior=offset
    }
    return {id:w.id,start,end,samples:keys.length,peakSlip,minClearance:lowest,maxClearance:highest,firstViolation,
      status:firstViolation!==undefined?'failed':unknown?'unknown':'passed'} as const
  })
  const status=reports.some(r=>r.status==='failed')?'failed':
    !reports.length||reports.some(r=>r.status==='unknown')?'unknown':'passed'
  return {status,reports} as const
}
