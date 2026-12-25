import type {Vec3} from './scene.js'
import {add,sub,mul,dot,cross,length,identity,vector,quat,zero,type Q} from './rig-math.js'
import {type Body} from './rig-contact.js'
import {stepFall} from './rig-fall.js'
import {angularChange,Articulation,Constraint,Motion,type Joint} from './rig-impulse.js'
import {advanceContinuous,firstImpact,type WorldImpact3D} from './world-sweep.js'
export type {WorldImpact3D} from './world-sweep.js'
import {prepared,validateColliderGeometry,type Collider3D} from './world-query.js'

export interface Surface3D {
  friction?:number
  restitution?:number
  impact?:string
  footstep?:string
}
export interface RigidBody3D extends Omit<Collider3D,'rotation'|'trigger'> {
  rotation?:Q
  /** Kilograms. Omit or use zero for a fixed body. */
  mass?:number
  velocity?:Vec3
  angular?:Vec3
  surface?:Surface3D
  /** Velocity-driven body with infinite effective mass. Omit mass. */
  kinematic?:boolean
  /** Include angular and translational impacts during the tick. */
  continuous?:boolean
}
export type Link3D={id:string;a:string;b:string} & (
  {kind:'hinge';pivotA:Vec3;pivotB:Vec3;axisA:Vec3;axisB:Vec3;limits?:readonly [number,number];stiffness?:number;damping?:number}|
  {kind:'spring';length:number;stiffness:number;damping:number}|
  {kind:'rope';length:number})
export interface PhysicsWorldOptions3D {
  bodies:readonly RigidBody3D[]
  links?:readonly Link3D[]
  gravity?:Vec3
  floor?:number
  hz?:number
  iterations?:number
  /** Maximum impacts per tick, 1..256. Default 32. */
  maxImpacts?:number
}

/** @internal */
export function worldBody(spec:RigidBody3D):Body {
  const {id,mass=0,geometry,group=1,accepts=-1,surface={},velocity=zero,angular=zero}=spec
  const {friction=.5,restitution=0}=surface
  validateColliderGeometry(geometry)
  if(!id||![mass,friction,restitution].every(Number.isFinite)||mass<0||friction<0||
    restitution<0||restitution>1||![group,accepts].every(Number.isInteger)||
    spec.kinematic&&mass>0||!mass&&!spec.kinematic&&(length(velocity)||length(angular)))
    throw RangeError('Invalid rigid body '+id)
  return {id,anchor:id,role:'solid',group,accepts,authority:'live',
    ...(prepared(geometry)?{solid:geometry,geometry:{kind:'sphere' as const,radius:geometry.radius}}:{geometry:structuredClone(geometry)}),
    offset:zero,localRotation:identity,rotation:quat(spec.rotation??identity),position:vector(spec.position),
    velocity:vector(velocity),angular:vector(angular),kinematic:spec.kinematic,dynamic:mass>0,inverseMass:mass?1/mass:0,
    friction,restitution,excludes:[]}
}

function hinge(link:Extract<Link3D,{kind:'hinge'}>):Joint {
  const {id,a,b,limits=[-Math.PI,Math.PI],stiffness=0,damping=0}=link
  const axisA=vector(link.axisA),axisB=vector(link.axisB)
  if(![axisA,axisB].every(axis=>Math.abs(length(axis)-1)<1e-6)||
    ![stiffness,damping].every(n=>Number.isFinite(n)&&n>=0)||
    limits.length!==2||!limits.every(n=>Math.abs(n)<=Math.PI)||limits[0]>limits[1])
    throw RangeError('Invalid hinge '+id)
  return {id,a,b,axisA,axisB,pivotA:vector(link.pivotA),pivotB:vector(link.pivotB),
    limitsRad:[...limits],stiffness,damping}
}

type DistanceLink=Exclude<Link3D,{kind:'hinge'}>
function distanceRow(link:DistanceLink,a:Motion,b:Motion,h:number){
  const delta=sub(b.body.position,a.body.position),size=length(delta)
  const n=size?mul(delta,1/size):[1,0,0] as Vec3
  const error=size-link.length
  if(link.kind==='rope')return new Constraint(a,b,n,zero,zero,error/h,0)
  // Implicit damped spring along the line between the mass centres.
  const speed=dot(n,sub(a.v,b.v)),w=(a.im+b.im)*h
  const target=(speed+w*link.stiffness*error)/(1+w*(link.damping+h*link.stiffness))
  return new Constraint(a,b,n,zero,zero,target)
}

/** Shares contact, inertia and joint solving with CharacterPhysics3D. One step is one fixed tick. */
export class PhysicsWorld3D {
  protected readonly bodies=new Map<string,Body & {queryRole?:string}>()
  private readonly surfaces=new Map<string,Surface3D>()
  private readonly continuous=new Set<string>()
  private readonly hinges:Joint[]=[]
  private readonly links:DistanceLink[]=[]
  private readonly config=new Articulation({descriptor:{shapes:[],constraints:[]}}, {})
  protected readonly gravity:Vec3
  private floor:number
  private moving=false
  private readonly limit:number
  private last={impacts:0,remaining:0}
  /** Remaining seconds are motion withheld when an impact or search limit is reached. */
  get lastSweep(){return {...this.last}}
  private readonly iterations:number
  readonly secondsPerTick:number
  private currentTick=0
  get tick(){return this.currentTick}
  constructor({bodies,links=[],gravity=[0,-9.81,0],floor,hz=120,iterations=12,maxImpacts=32}:PhysicsWorldOptions3D){
    if(!Number.isSafeInteger(hz)||hz<1||hz>1000||!Number.isSafeInteger(iterations)||iterations<1||
      iterations>64||floor!==undefined&&!Number.isFinite(floor))throw RangeError('Invalid physics world clock, floor or iterations')
    if(!Number.isInteger(maxImpacts)||maxImpacts<1||maxImpacts>256)throw RangeError('Invalid impact limit')
    this.limit=maxImpacts
    this.gravity=vector(gravity)
    this.floor=floor??-Infinity
    this.secondsPerTick=1/hz
    this.iterations=iterations
    for(const spec of bodies){
      if(this.bodies.has(spec.id))throw RangeError('Duplicate body '+spec.id)
      this.bodies.set(spec.id,{...worldBody(spec),queryRole:spec.role})
      this.surfaces.set(spec.id,{...spec.surface})
      if(spec.kinematic)this.moving=true
      if(spec.continuous)this.continuous.add(spec.id)
    }
    const ids=new Set<string>()
    for(const link of links){
      if(!link.id||ids.has(link.id)||link.a===link.b||!this.bodies.has(link.a)||!this.bodies.has(link.b))
        throw RangeError('Invalid body link '+link.id)
      ids.add(link.id)
      if(link.kind==='hinge')this.hinges.push(hinge(link))
      else{
        if(!Number.isFinite(link.length)||link.length<0||
          link.kind==='spring'&&![link.stiffness,link.damping].every(n=>Number.isFinite(n)&&n>=0))
          throw RangeError('Invalid distance link '+link.id)
        this.links.push({...link})
      }
    }
  }
  private require(id:string){
    const b=this.bodies.get(id)
    if(!b)throw RangeError('Unknown body '+id)
    return b
  }
  surface(id:string){this.require(id);return {...this.surfaces.get(id)}}
  state(id:string){
    const b=this.require(id)
    return {id,position:vector(b.position),rotation:quat(b.rotation),velocity:vector(b.velocity),angular:vector(b.angular)}
  }
  colliders():Collider3D[]{
    return Array.from(this.bodies.values(),({id,position,rotation,group,accepts,geometry,solid,queryRole})=>
      ({id,role:queryRole??'solid',position:vector(position),rotation:quat(rotation),group,accepts,geometry:solid??structuredClone(geometry)}))
  }
  impulse(id:string,value:Vec3,point?:Vec3){
    const b=this.require(id),j=vector(value)
    if(!b.dynamic)throw RangeError('Fixed body '+id)
    const torque=point?cross(sub(vector(point),b.position),j):zero
    b.velocity=add(b.velocity,mul(j,b.inverseMass))
    b.angular=add(b.angular,angularChange(b,torque))
  }
  /** Shift all positions and the floor together, preserving velocities, local pivots and time. */
  translate(offset:Vec3){
    const shift=vector(offset),floor=this.floor+shift[1]
    if(Number.isFinite(this.floor)&&!Number.isFinite(floor))throw RangeError('Floor overflow')
    const moved=Array.from(this.bodies.values(),b=>({b,p:vector(add(b.position,shift))}))
    for(const {b,p} of moved)b.position=p
    this.floor=floor
  }
  setKinematicVelocity(id:string,velocity:Vec3,angular:Vec3=zero){
    const b=this.require(id)
    if(!b.kinematic)throw RangeError('Expected kinematic body '+id)
    const v=vector(velocity),w=vector(angular)
    b.velocity=v
    b.angular=w
  }
  /** First contact at constant velocities, including initial overlap. Leaves the world unchanged. */
  sweep(id:string,seconds=this.secondsPerTick):WorldImpact3D|undefined{
    const body=this.require(id)
    if(!Number.isFinite(seconds)||seconds<0)throw RangeError('Invalid sweep duration')
    const all=Array.from(this.bodies.values(),b=>new Motion(b))
    const hit=firstImpact(all.find(m=>m.body===body)!,all,this.floor,seconds)
    if(hit)return {seconds:hit.seconds,point:vector(hit.point),normal:vector(hit.normal),obstacle:hit.obstacle}
  }
  /** @internal */
  protected constrain(_motions:ReadonlyMap<string,Motion>,_rows:Constraint[],_dt:number){}
  step(){
    const h=this.secondsPerTick
    for(const b of this.bodies.values())if(b.dynamic)b.velocity=add(b.velocity,mul(this.gravity,h))
    const contacts=stepFall(this.bodies,this.hinges,this.config,[],this.floor,h,this.iterations,(motions,rows)=>{
      this.constrain(motions,rows,h)
      for(const link of this.links)rows.push(distanceRow(link,motions.get(link.a)!,motions.get(link.b)!,h))
    },this.moving||this.continuous.size?{ids:this.continuous,advance:all=>{
      this.last=advanceContinuous(all,this.continuous,this.floor,h,this.iterations,this.limit)
      return this.last.impacts
    }}:undefined)
    this.currentTick++
    return contacts
  }
}
