import type {Body} from './rig-contact.js'
import {bottom,separation} from './rig-contact.js'
import type {Articulation,Joint} from './rig-impulse.js'
import type {BoundShape3D} from './rig-runtime.js'
import {proxies,marginShape} from './rig-fall.js'
import {dot,length,mul,sub,zero} from './rig-math.js'

export interface RigRestOptions3D {
  /** Maximum speed for every body, m/s. Default 0.035. */
  linear?:number
  /** Maximum angular speed for every body, rad/s. Default 0.25. */
  angular?:number
  /** Consecutive supported ticks. Default 33. */
  quietTicks?:number
}

export interface RigMotion3D {
  linear:number
  angular:number
  /** Largest positional change of a dynamic centre over the last tick, metres. */
  jitter:number
  supported:boolean
  quietTicks:number
  sleeping:boolean
}

export interface RigRestState3D {
  quietTicks:number
  sleeping:boolean
  jitter:number
  environment:string
}

export function restOptions(value?:boolean|RigRestOptions3D){
  if(!value)return
  const {linear=.035,angular=.25,quietTicks=33}=value===true?{}:value
  if(!Number.isFinite(linear)||linear<=0||!Number.isFinite(angular)||angular<=0||
    !Number.isSafeInteger(quietTicks)||quietTicks<1)throw RangeError('Invalid rig rest thresholds')
  return {linear,angular,quietTicks}
}

export function environment(solids:readonly BoundShape3D[]){
  return solids.length?JSON.stringify(solids.map(b=>[b.position,b.rotation,b.geometry,b.group,b.accepts])):''
}

// Only a grounded component may sleep. A second, detached falling limb
// cannot inherit the support of the first one.
export function supported(bodies:Map<string,Body>,config:Articulation,joints:readonly Joint[],
  floor:number,solids:readonly BoundShape3D[]){
  const grounded=new Set<string>()
  let count=0
  for(const b of bodies.values())if(b.dynamic){
    if(b.role!=='ragdoll')return false
    count++
    for(const p of proxies(b,config)){
      if(bottom(p)<=floor+.0002||solids.some(o=>{
        if(!(p.group&o.accepts)||!(o.group&p.accepts))return false
        const push=separation(p,marginShape(o,.0002))
        return push&&push[1]>length(push)*.9
      })){
        grounded.add(b.id)
        break
      }
    }
  }
  if(!grounded.size)return false
  for(let prev=0;prev<grounded.size&&grounded.size<count;){
    prev=grounded.size
    for(const {a,b} of joints)if(bodies.get(a)?.dynamic&&bodies.get(b)?.dynamic){
      if(grounded.has(a))grounded.add(b)
      else if(grounded.has(b))grounded.add(a)
    }
  }
  return grounded.size===count
}

export function motionSummary(bodies:Map<string,Body>,state?:RigRestState3D):RigMotion3D {
  let linear=0,angular=0
  for(const b of bodies.values())if(b.dynamic){
    linear=Math.max(linear,dot(b.velocity,b.velocity))
    angular=Math.max(angular,dot(b.angular,b.angular))
  }
  return {linear:Math.sqrt(linear),angular:Math.sqrt(angular),jitter:state?.jitter??0,
    supported:!!state,quietTicks:state?.quietTicks??0,sleeping:state?.sleeping??false}
}

export function settle(bodies:Map<string,Body>,previous:Map<string,Body>,env:string,
  last:RigRestState3D|undefined,options:Required<RigRestOptions3D>,hz:number):RigRestState3D {
  let jitter=0,sliding=false,minDrift=Infinity
  for(const b of bodies.values())if(b.dynamic){
    const offset=sub(b.position,previous.get(b.id)!.position)
    jitter=Math.max(jitter,length(offset))
    minDrift=Math.min(minDrift,Math.hypot(offset[0],offset[2]))
    if(!b.friction&&Math.hypot(b.velocity[0],b.velocity[2])>1e-6)sliding=true
  }
  const {linear,angular}=motionSummary(bodies)
  // At least one body must be nearly stationary. Uniform slow slides stay live.
  const quiet=minDrift*hz<.002&&!sliding&&linear<=options.linear&&angular<=options.angular&&jitter*hz<=options.linear
  const quietTicks=quiet?(last?.quietTicks??0)+1:0
  const sleeping=quietTicks>=options.quietTicks
  // Supported low-energy joint chains can retain angular noise as floor
  // projection and the joint solver disagree. Damp spin only, never drift.
  for(const b of bodies.values())if(b.dynamic){
    if(sleeping)b.velocity=b.angular=zero
    else if(linear<.075&&angular<1.5)b.angular=mul(b.angular,Math.exp(-28/hz))
  }
  return {quietTicks,sleeping,jitter,environment:env}
}
