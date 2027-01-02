import {Quaternion} from 'three'
import {limitJointRotation3D,type JointLimit3D} from '../pose.js'
import {quat} from '../rig-math.js'

// For unit quaternions the shorter chord has length 2 sin(rotation / 4).
// Subtraction preserves small turns where the dot product rounds to one.
function separation(a:Quaternion,b:Quaternion){
  const sign=a.dot(b)<0?-1:1
  const chord=Math.hypot(a.x-sign*b.x,a.y-sign*b.y,a.z-sign*b.z,a.w-sign*b.w)
  return 4*Math.asin(chord/2)
}

/** Inspect a single intended motion interval in local XYZW, including
 * authored keys and intermediate evaluations. The sign of q is immaterial.
 * Endpoints alone never establish travel between keys. Use shortest only
 * for a single directed arc, never a deliberate multi-key turn. */
export function inspectJointPath3D(times:readonly number[],sample:(seconds:number)=>ArrayLike<number>,options:{
  limit?:JointLimit3D
  shortest?:boolean
  /** Maximum cumulative angular distance in radians over this interval. */
  maxTravel?:number
  /** Numerical tolerance in radians. */
  tolerance:number
}){
  const {limit,maxTravel,tolerance}=options
  if(!times.length||!Number.isFinite(tolerance)||tolerance<0||
    maxTravel!==undefined&&(!Number.isFinite(maxTravel)||maxTravel<0))throw RangeError('Invalid joint path')
  let first:Quaternion|undefined,prior:Quaternion|undefined
  let travel=0,distance=0,maxCorrection=0,firstViolation:number|undefined
  for(const [i,t] of times.entries()){
    if(!Number.isFinite(t)||i&&times[i-1]>=t)throw RangeError('Joint sample times must increase')
    const q=new Quaternion(...quat(Array.from(sample(t)))).normalize()
    first??=q
    if(prior)travel+=separation(prior,q)
    // Once a prefix takes a detour, a later sample cannot undo that travel.
    if(options.shortest||i===times.length-1)distance=separation(first,q)
    if(limit){
      const bounded=new Quaternion(...limitJointRotation3D(q.toArray(),limit))
      maxCorrection=Math.max(maxCorrection,separation(q,bounded))
    }
    if(maxCorrection>tolerance||maxTravel!==undefined&&travel>maxTravel+tolerance||
      options.shortest&&travel>distance+tolerance)firstViolation??=t
    prior=q
  }
  return {travel,distance,maxCorrection,firstViolation,
    status:firstViolation!==undefined?'failed':limit?'sampled':'unknown'} as const
}
