import type { Vec3 } from './scene.js'
import type { Body } from './rig-contact.js'
import type { RigPhysicsSnapshot } from './physics.js'
import { zero, add, sub, mul, cross, dot, length, clamp, vector, inverse, rotate } from './rig-math.js'

export type Joint = RigPhysicsSnapshot['descriptor']['constraints'][number]

/** All axes and offsets are body-local. A positive swing allows a cone instead of a single hinge. */
export interface RigLimit3D {
  id:string
  axisA?:Vec3
  axisB?:Vec3
  swing?:number
  limitsRad?:readonly [number,number]
  /** Additional directional stops, e.g. asymmetric shoulder or hip travel. */
  stops?: readonly {axisA:Vec3; axisB:Vec3; angle:number}[]
}

export interface RigArticulation3D {
  /** Opt in to support-aware settling on falls. Disabled by default. */
  rest?:boolean|import('./rig-rest.js').RigRestOptions3D
  /** Extra sphere contacts on a rigid body. They contribute no additional mass. */
  probes?:readonly {body:string; offset:Vec3; radius:number}[]
  joints?:readonly RigLimit3D[]
}

export interface RigImpact3D {
  /** World-space point in metres. Defaults to the centre of mass. */
  point?:Vec3
  /** Initial body velocities in m/s and rad/s, in world space. */
  motion?: readonly {id:string;velocity:Vec3;angular:Vec3}[]
  /** Limit the change in speed per link. Pass excess impulse up the chain to its root. */
  maxSpeedChange?:number
}

function unit(v:Vec3) {
  const n=vector(v)
  if(Math.abs(length(n)-1)>1e-5)throw RangeError('Expected unit articulation axis')
  return n
}

function radians(v:number){
  if(!Number.isFinite(v)||v<0||v>Math.PI)throw RangeError('Invalid swing angle')
  return v
}

export class Articulation {
  readonly probes=new Map<string,{offset:Vec3;radius:number}[]>()
  readonly limits=new Map<string,RigLimit3D>()
  constructor(snapshot:{descriptor:{shapes:readonly {id:string;role:string}[];constraints:readonly {id:string}[]}}, options:RigArticulation3D){
    for(const {body,offset,radius} of options.probes??[]){
      if(!snapshot.descriptor.shapes.some(s=>s.id===body&&s.role==='ragdoll')||!Number.isFinite(radius)||radius<=0)
        throw RangeError('Invalid contact probe '+body)
      const list=this.probes.get(body)??[]
      if(list.length>=32)throw RangeError('Too many contact probes '+body)
      list.push({offset:vector(offset),radius})
      this.probes.set(body,list)
    }
    for(const {id,axisA,axisB,swing,limitsRad,stops} of options.joints??[]){
      if(!snapshot.descriptor.constraints.some(j=>j.id===id)||this.limits.has(id)||(stops?.length??0)>8)
        throw RangeError('Invalid joint override '+id)
      if(limitsRad&&(limitsRad.length!==2||!limitsRad.every(v=>Number.isFinite(v)&&Math.abs(v)<=Math.PI)||limitsRad[0]>limitsRad[1]))
        throw RangeError('Invalid twist limits '+id)
      this.limits.set(id,{id,axisA:axisA&&unit(axisA),axisB:axisB&&unit(axisB),swing:radians(swing??0),
        limitsRad:limitsRad&&[...limitsRad],stops:stops?.map(stop=>({
          axisA:unit(stop.axisA),axisB:unit(stop.axisB),angle:radians(stop.angle)
        }))})
    }
  }
}

// Apply the inverse inertia in principal axes, then rotate back to world space.
// A capsule uses a solid cylinder plus two hemispheres of equal density.
export function angularChange(b:Body, torque:Vec3):Vec3 {
  if(!b.dynamic)return zero
  const g=b.geometry, im=b.inverseMass
  if(b.solid)return mul(b.solid.response(b.rotation,torque),im)
  if(g.kind==='sphere')return mul(torque,2.5*im/(g.radius*g.radius))
  if(g.kind==='box'){
    const [x,y,z]=g.halfExtents,[i,j,k]=rotate(inverse(b.rotation),torque)
    return rotate(b.rotation,[3*im*i/(y*y+z*z),3*im*j/(x*x+z*z),3*im*k/(x*x+y*y)])
  }
  const r=g.radius, h=g.height-2*r, cylinder=h/(h+4*r/3)
  const axial=r*r*(.4+.1*cylinder)
  const side=cylinder*(r*r/4+h*h/12)+(1-cylinder)*(.4*r*r+h*h/4+3*h*r/8)
  const axis=rotate(b.rotation,g.axis)
  return add(mul(torque,im/side),mul(axis,im*dot(axis,torque)*(1/axial-1/side)))
}

/** Compute a complete release before changing the active simulation. */
export function releaseMotion(bodies:Map<string,Body>, joints:readonly Joint[], id:string, impulse:Vec3, options:RigImpact3D, inherit=false){
  const pending=new Map<string,{velocity:Vec3; angular:Vec3}>()
  for(const motion of options.motion??[]){
    const key=motion.id
    if(pending.has(key)||bodies.get(key)?.role!=='ragdoll')throw RangeError('Invalid release motion '+key)
    pending.set(key,{velocity:vector(motion.velocity),angular:vector(motion.angular)})
  }
  const cap=options.maxSpeedChange
  if(cap!==undefined&&(!Number.isFinite(cap)||cap<=0))throw RangeError('Invalid impact speed limit')
  const point=options.point&&vector(options.point)
  const visited=new Set<string>()
  let body=bodies.get(id), remaining=vector(impulse)
  while(body){
    if(visited.has(body.id))throw Error('Cyclic impact chain')
    visited.add(body.id)
    const incoming=inherit?body:pending.get(body.id)??{velocity:zero,angular:zero}
    const parents=cap?joints.filter(j=>j.b===body!.id&&bodies.get(j.a)?.role==='ragdoll'):[]
    if(parents.length>1)throw Error('Ambiguous impact chain '+body.id)
    const parent=parents.length?bodies.get(parents[0].a):undefined
    const speed=length(remaining)*body.inverseMass
    const part=parent&&cap&&speed>cap?mul(remaining,cap/speed):remaining
    const torque=point&&body.id===id?cross(sub(point,body.position),part):zero
    pending.set(body.id,{
      velocity:vector(add(incoming.velocity,mul(part,body.inverseMass))),
      angular:vector(add(incoming.angular,angularChange({...body,dynamic:true},torque)))
    })
    if(part===remaining)break
    remaining=sub(remaining,part)
    body=parent
  }
  return pending
}

// One projected Gauss-Seidel constraint. Precompute both Jacobians and
// velocity deltas once per substep so repeated passes allocate nothing.
type Mutable=[number,number,number]
export class Motion {
  readonly v:Mutable
  readonly w:Mutable
  readonly im:number
  constructor(readonly body:Body){
    this.v=[...body.velocity]
    this.w=[...body.angular]
    this.im=body.dynamic?body.inverseMass:0
  }
}

function accumulate(v:Mutable,delta:Vec3,scale:number){
  v[0]+=delta[0]*scale
  v[1]+=delta[1]*scale
  v[2]+=delta[2]*scale
}

export class Constraint {
  private readonly spinA:Vec3
  private readonly spinB:Vec3
  private readonly mass:number
  private impulse=0
  get applied(){return this.impulse}
  constructor(readonly a:Motion, readonly b:Motion|undefined, private n:Vec3,
    private ta:Vec3, private tb:Vec3, private target:number, private lo=-Infinity,
    private normal?:Constraint, private friction=0){
    this.spinA=ta===zero?zero:angularChange(a.body,ta)
    this.spinB=b&&tb!==zero?angularChange(b.body,tb):zero
    const denom=dot(n,n)*(a.im+(b?.im??0))+dot(ta,this.spinA)+dot(tb,this.spinB)
    this.mass=denom>1e-12?1/denom:0
  }

  solve(){
    const {a,b,n,ta,tb}=this
    const velocity=dot(n,a.v)+dot(ta,a.w)-(b?dot(n,b.v)+dot(tb,b.w):0)
    const limit=this.normal?this.friction*this.normal.impulse:Infinity
    const next=clamp(this.impulse+(this.target-velocity)*this.mass,this.normal?-limit:this.lo,limit)
    const delta=next-this.impulse
    if(!delta)return
    this.impulse=next
    accumulate(a.v,n,a.im*delta)
    accumulate(a.w,this.spinA,delta)
    if(b?.im){
      accumulate(b.v,n,-b.im*delta)
      accumulate(b.w,this.spinB,-delta)
    }
  }
}
