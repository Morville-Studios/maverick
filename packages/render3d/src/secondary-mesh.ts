import type {Vec3} from './scene.js'
import type {BoundShape3D} from './physics.js'
import {limits, zero, vector, length, sub, add, mul} from './rig-math.js'
import {penetration} from './rig-contact.js'
import type {TriangleIndices3D,ContactSurface3D} from './contact-surface.js'
import {ClothContacts} from './cloth-contact.js'

export interface ClothGuide3D {
  /** Current world-space targets from the host's animation, one per control. */
  positions:readonly Vec3[]
  /** Critically damped restoring rate, in radians/s. */
  rate:number
  /** Maximum displacement from target before collision response, in metres. */
  travel?:number
}

export type SecondaryEnvironment3D={
  guide?:ClothGuide3D
  /** Optional air velocity in m/s, independent of the existing acceleration input. */
  airVelocity?:Vec3
  surfaces?:readonly ContactSurface3D[]
}

/** Vertex positions in metres. Pin by setting inverse mass to zero. */
export interface SecondaryMeshOptions3D {
  points: readonly { position:Vec3; inverseMass:number; radius:number; layer:string }[]
  edges: readonly { a:number; b:number; length?:number }[]
  /** Explicit artist-reviewed seams. Their overlaps remain visible in the raw counts. */
  joins?: readonly (readonly [number,number])[]
  /** Optional triangle faces for exact self and layer crossing checks. */
  indices?:TriangleIndices3D
  /** Stitch duplicate UV vertices physically, preserving an anchored endpoint. */
  welds?:readonly (readonly [number,number])[]
  /** Earlier layers stay in place while outer layers separate from them. */
  layerOrder?:readonly string[]
  /** Areal mass in kg/m². Enables aerodynamic drag against relative air velocity. */
  surfaceDensity?:number
  /** Effective drag coefficient, accounting for area presented to the air. */
  dragCoefficient?:number
  /** Velocity decay per second in still air. Defaults to 1.5. */
  damping?:number
  /** Fraction of isolated edge error removed per substep, from 0 to 1. */
  edgeStiffness?:number
  group:number
  accepts:number
  iterations?:number
  substeps?:number
  hz?:number
  floor?:number
}

export interface SecondaryMeshFrame3D {
  tick:number
  positions:Vec3[]
  velocities:Vec3[]
  /** Unique overlaps observed across solver iterations, before exclusions. */
  contacts:{proxy:number;self:number;layers:number;joins:number;crossings?:number;surface?:number}
}

function copyMesh(input:SecondaryMeshFrame3D):SecondaryMeshFrame3D {
  return { tick:input.tick,positions:input.positions.map(vector),velocities:input.velocities.map(vector),
    contacts:{...input.contacts} }
}

const pairKey=(i:number,j:number)=>Math.min(i,j)+':'+Math.max(i,j)

/** Small, host-authored hair chains and cloth panels. CPU distance constraints with sphere proxies. */
export class SecondaryMesh3D {
  private state:SecondaryMeshFrame3D
  private readonly points:SecondaryMeshOptions3D['points']
  private readonly edges:{a:number;b:number;length:number}[]
  private readonly joins=new Set<string>()
  private readonly fabric:ClothContacts
  private readonly drag:number
  private readonly velocityRetention:number
  private readonly edgeFraction:number
  private readonly hz:number
  private readonly floor:number
  private readonly iterations:number
  private readonly substeps:number
  private readonly group:number
  private readonly accepts:number
  private disposed=false

  constructor(options:SecondaryMeshOptions3D) {
    this.hz=options.hz??60
    this.floor=options.floor??0
    limits(this.hz,this.floor)
    this.iterations=options.iterations??5
    this.substeps=options.substeps??2
    this.group=options.group
    this.accepts=options.accepts
    if(!Number.isInteger(this.iterations)||this.iterations<1||this.iterations>32||
      !Number.isInteger(this.substeps)||this.substeps<1||this.substeps>16||
      !options.points.length||options.points.length>256||options.edges.length>2048)
      throw RangeError('Unsupported secondary simulation budget')
    const {damping=1.5,edgeStiffness=1}=options
    if(!Number.isFinite(damping)||damping<0||!Number.isFinite(edgeStiffness)||edgeStiffness<0||edgeStiffness>1)
      throw RangeError('Invalid secondary damping or edge stiffness')
    this.velocityRetention=Math.exp(-damping*(1/(this.hz*this.substeps)))
    this.edgeFraction=1-Math.pow(1-edgeStiffness,1/this.iterations)
    this.points=options.points.map(p=>{
      if(!(p.radius>0&&Number.isFinite(p.radius)&&p.inverseMass>=0&&Number.isFinite(p.inverseMass))||!p.layer)
        throw RangeError('Invalid secondary point')
      return {...p,position:vector(p.position)}
    })
    const check=(a:number,b:number)=>{
      if(a===b||!Number.isInteger(a)||!Number.isInteger(b)||!this.points[a]||!this.points[b])
        throw RangeError('Invalid secondary edge')
    }
    this.edges=options.edges.map(({a,b,length:rest})=>{
      check(a,b)
      const distance=rest??length(sub(this.points[a].position,this.points[b].position))
      if(!Number.isFinite(distance)||distance<=0)throw RangeError('Invalid rest length')
      return {a,b,length:distance}
    })
    for(const [a,b] of options.joins??[]){check(a,b);this.joins.add(pairKey(a,b))}
    this.fabric=new ClothContacts({...options,points:this.points})
    if(options.surfaceDensity!==undefined&&(!Number.isFinite(options.surfaceDensity)||options.surfaceDensity<=0))
      throw RangeError('Invalid surface density')
    const coefficient=options.dragCoefficient??1
    if(!(Number.isFinite(coefficient)&&coefficient>=0)||options.dragCoefficient!==undefined&&!options.surfaceDensity)
      throw RangeError('Invalid drag coefficient or missing surface density')
    this.drag=options.surfaceDensity?0.5*1.225*coefficient/options.surfaceDensity:0
    this.state={tick:0,positions:this.points.map(p=>p.position),velocities:this.points.map(()=>zero),
      contacts:{proxy:0,self:0,layers:0,joins:0}}
  }

  get frame(){
    if(this.disposed)throw Error('Secondary mesh disposed')
    return copyMesh(this.state)
  }

  /** Use the same path for baked playback and checkpoint seeking. No forces are added. */
  restore(frame:SecondaryMeshFrame3D){
    if(this.disposed)throw Error('Secondary mesh disposed')
    if(!Number.isSafeInteger(frame.tick)||frame.tick<0||frame.positions.length!==this.points.length||
       frame.velocities.length!==this.points.length)throw Error('Invalid secondary checkpoint')
    this.state=copyMesh(frame)
  }

  step(pins:ReadonlyMap<number,Vec3>,proxies:readonly BoundShape3D[]=[],wind:Vec3=zero,environment:SecondaryEnvironment3D={}){
    if(this.disposed)throw Error('Secondary mesh disposed')
    // Steps replace vectors, never mutate them. Copy only the two lists
    // until a successful solve commits. Public frames remain deep copies.
    const state={...this.state,positions:this.state.positions.slice(),velocities:this.state.velocities.slice()}
    const {positions:p,velocities:v}=state
    const acceleration=add(vector(wind),[0,-9.81,0])
    const air=vector(environment.airVelocity??zero)
    const dt=1/(this.hz*this.substeps)
    const damping=this.velocityRetention
    const {guide}=environment
    if(guide&&(guide.positions.length!==p.length||!Number.isFinite(guide.rate)||guide.rate<0||
      guide.travel!==undefined&&(!Number.isFinite(guide.travel)||guide.travel<0)))throw RangeError('Invalid cloth guide')
    const goals=guide?.positions.map(vector)
    const crossings=new Set<string>(), surfaces=new Set<string>()
    const contacts={proxy:new Set<string>(),self:new Set<string>(),layers:new Set<string>(),joins:new Set<string>()}
    const weights=this.points.map(point=>point.inverseMass)
    const targets=new Map<number,Vec3>()
    for(const [i,pos] of pins){
      if(weights[i]!==0)throw Error('Unknown or unpinned vertex '+i)
      targets.set(i,vector(pos))
    }
    function separate(i:number,j:number,distance:number,wa=weights[i],wb=weights[j],fraction=1){
      if(!wa&&!wb)return
      const delta=sub(p[i],p[j]),n=length(delta)
      const correction=mul(n?mul(delta,1/n):[1,0,0],fraction*(distance-n)/(wa+wb))
      p[i]=add(p[i],mul(correction,wa))
      p[j]=sub(p[j],mul(correction,wb))
    }
    for(let step=0;step<this.substeps;step++){
      const before=p.slice()
      for(let i=0;i<p.length;i++){
        if(!weights[i]){
          const target=targets.get(i)
          if(target)p[i]=step===this.substeps-1?target:add(p[i],mul(sub(target,p[i]),1/(this.substeps-step)))
        }else {
          let velocity=add(mul(v[i],damping),mul(acceleration,dt))
          if(this.drag){
            const relative=sub(air,velocity), k=dt*this.drag*length(relative)
            velocity=add(velocity,mul(relative,k/(1+k)))
          }
          if(guide&&goals){
            const delta=sub(goals[i],p[i]), k=dt*guide.rate
            // Implicit critically damped spring, stable at low sample rates.
            velocity=mul(add(velocity,mul(delta,k*guide.rate)),1/((1+k)*(1+k)))
          }
          p[i]=add(p[i],mul(velocity,dt))
        }
      }
      for(let iter=0;iter<this.iterations;iter++){
        for(const e of this.edges)separate(e.a,e.b,e.length,weights[e.a],weights[e.b],this.edgeFraction)
        if(guide?.travel!==undefined&&goals)for(let i=0;i<p.length;i++){
          if(!weights[i])continue
          const delta=sub(p[i],goals[i]),d=length(delta)
          if(d>guide.travel)p[i]=add(goals[i],mul(delta,guide.travel/d))
        }
        this.fabric.project(p,before,weights,crossings)
        for(let i=0;i<p.length;i++){
          const a=this.points[i]
          for(let j=i+1;j<p.length;j++){
            const b=this.points[j],radius=a.radius+b.radius
            // An earlier contact may have moved either endpoint.
            const x=p[i][0]-p[j][0]
            if(Math.abs(x)>=radius)continue
            const y=p[i][1]-p[j][1],z=p[i][2]-p[j][2]
            if(x*x+y*y+z*z>=radius*radius)continue
            const key=pairKey(i,j)
            contacts[a.layer===b.layer?'self':'layers'].add(key)
            if(this.joins.has(key)||this.fabric.joined(i,j))contacts.joins.add(key)
            else {
              const order=this.fabric.order
              separate(i,j,radius,order[i]<order[j]?0:weights[i],order[j]<order[i]?0:weights[j])
            }
          }
          for(const body of proxies){
            if(!(body.group&this.accepts)||!(body.accepts&this.group)||
              body.role==='hitbox'||body.role==='hurtbox'||body.role==='trigger')continue
            const push=penetration(p[i],a.radius,body)
            if(push){
              contacts.proxy.add(i+':'+body.id)
              if(weights[i])p[i]=add(p[i],push)
            }
          }
          if(environment.surfaces)for(const [k,surface] of environment.surfaces.entries()){
            const corrected=surface.project(p[i],a.radius)
            if(corrected!==p[i]){
              surfaces.add(i+':'+k)
              if(weights[i])p[i]=corrected
            }
          }
          if(weights[i]&&p[i][1]<this.floor+a.radius)p[i]=[p[i][0],this.floor+a.radius,p[i][2]]
        }
        this.fabric.weld(p,weights)
      }
      for(let i=0;i<p.length;i++)v[i]=vector(mul(sub(p[i],before[i]),1/dt))
    }
    state.tick++
    state.contacts={proxy:contacts.proxy.size,self:contacts.self.size,layers:contacts.layers.size,joins:contacts.joins.size}
    if(crossings.size)state.contacts.crossings=crossings.size
    if(surfaces.size)state.contacts.surface=surfaces.size
    this.state=state
    return this.frame
  }

  dispose(){
    this.disposed=true
    this.state.positions.length=0
    this.state.velocities.length=0
    this.joins.clear()
  }
}
