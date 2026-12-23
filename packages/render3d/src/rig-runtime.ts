import {closestRigSegment,type RigSegmentFilter3D} from './rig-query.js'
import {environment,motionSummary,restOptions,settle,supported,type RigRestState3D} from './rig-rest.js'
export type {RigMotion3D,RigRestOptions3D,RigRestState3D} from './rig-rest.js'
import { stepFall } from './rig-fall.js'
import { Articulation, releaseMotion, type RigImpact3D, type RigArticulation3D } from './rig-impulse.js'
export type { RigImpact3D, RigArticulation3D, RigLimit3D } from './rig-impulse.js'
import { type Q, zero, limits, identity, add, sub, mul, dot, cross, length, clamp, vector, quat, compose, inverse, rotate, spun } from './rig-math.js'
import { bottom, movePair, separation } from './rig-contact.js'
import type { Body } from './rig-contact.js'
import type { Vec3 } from './scene.js'

type Authority = 'live' | 'baked' | 'inactive'
type Transform = { position: Vec3; rotation?: Q }
type Local = {
  readonly offset: readonly number[]
  readonly rotation: number | readonly number[]
  readonly geometry: {
    kind:string; radius?:number; height?:number; axis?:readonly number[]; halfExtents?:readonly number[]
  }
}

/** Structural view of validatePhysics output. Hosts must validate against the actual asset and binding first. */
export interface RigPhysicsSnapshot {
  readonly descriptor: {
    format:'maverick.physics'; version:1; dimension:'2d'|'3d'; units:'px'|'m'
    assetId:string; bindingId:string
    shapes: readonly (Local & {
      id:string; anchor:string; role:string; region?:string; excludes?:readonly string[]
      material:{ massKg?:number; friction:number; restitution:number }
    })[]
    channels: readonly { id:string; shapes: readonly string[] }[]
    constraints: readonly {
      id:string; a:string; b:string; pivotA:readonly number[]; pivotB:readonly number[]
      axisA?:readonly number[]; axisB?:readonly number[]; limitsRad:readonly number[]
      stiffness:number; damping:number
    }[]
    tracks: readonly {
      shapeId:string; clipId:string; enabled:readonly {start:number;end:number}[]
      keys:readonly (Local & { frame:number })[]
    }[]
  }
  readonly profile: {
    id:string; shapes:readonly string[]; constraints:readonly string[]
    channels:readonly {id:string; authority:Authority}[]
    budget:{ iterations:number; substeps:number }
  }
  readonly masks:readonly { id:string; group:number; accepts:number }[]
}

export interface RigPhysicsPose {
  /** Root is in metres, anchors are model-space transforms before inverse bind. */
  root:Transform
  anchors:Readonly<Record<string,Transform>>
  clip?:{ id:string; frame:number }
}

export type PhysicsGeometry3D =
  | { kind:'sphere'; radius:number }
  | { kind:'capsule'; radius:number; height:number; axis:Vec3 }
  | { kind:'box'; halfExtents:Vec3 }

export interface BoundShape3D {
  id:string; anchor:string; role:string; region?:string
  position:Vec3; rotation:Q; geometry:PhysicsGeometry3D
  authority:Authority; group:number; accepts:number
  /** Recovered model-space bone or socket transform for live shapes. */
  liveAnchor?:Transform
}

function geometry(g:Local['geometry']):PhysicsGeometry3D {
  if(g.kind==='box'&&g.halfExtents)return {kind:g.kind,halfExtents:vector(g.halfExtents)}
  if(g.kind==='sphere'&&g.radius)return {kind:g.kind,radius:g.radius}
  if(g.kind==='capsule'&&g.axis&&g.height&&g.radius)
    return {kind:g.kind,axis:vector(g.axis),height:g.height,radius:g.radius}
  throw Error('Expected a bound 3D shape')
}

function bind(snapshot:RigPhysicsSnapshot,pose:RigPhysicsPose):Map<string,Body> {
  const {descriptor:d,profile,masks}=snapshot
  if(d.format!=='maverick.physics'||d.version!==1||d.dimension!=='3d'||d.units!=='m')
    throw Error('Expected validated 3D physics v1')
  const {iterations,substeps}=profile.budget
  if(!Number.isInteger(iterations)||iterations<1||iterations>32||
    !Number.isInteger(substeps)||substeps<1||substeps>16)throw RangeError('Unsupported physics budget')
  const root=vector(pose.root.position),rotation=quat(pose.root.rotation??identity)
  const owners=new Map<string,Authority>()
  for(const channel of d.channels){
    const mode=profile.channels.find(m=>m.id===channel.id)?.authority
    if(!mode)throw Error('Missing channel authority '+channel.id)
    for(const id of channel.shapes){
      if(mode!=='inactive'&&owners.has(id)&&owners.get(id)!=='inactive')throw Error('Conflicting authority '+id)
      if(mode!=='inactive'||!owners.has(id))owners.set(id,mode)
    }
  }
  const bodies=new Map<string,Body>()
  if(pose.clip&&(!Number.isFinite(pose.clip.frame)||pose.clip.frame<0))throw RangeError('Invalid clip frame')
  for(const id of profile.shapes){
    const shape=d.shapes.find(s=>s.id===id),mask=masks.find(m=>m.id===id)
    if(!shape||!mask)throw Error('Missing bound shape '+id)
    const authority=owners.get(id)??'baked'
    if(authority==='inactive')continue
    let local:Local=shape
    const tracks=d.tracks.filter(t=>t.shapeId===id)
    const track=tracks.find(t=>t.clipId===pose.clip?.id)
    if(track&&pose.clip){
      const frame=pose.clip.frame
      if(!track.enabled.some(r=>r.start<=frame&&frame<r.end))continue
      for(const key of track.keys){
        if(key.frame>frame)break
        local=key
      }
    }else if(tracks.length&&shape.role==='hitbox')continue
    const anchor=shape.anchor==='root'?{position:zero}:Object.hasOwn(pose.anchors,shape.anchor)?pose.anchors[shape.anchor]:undefined
    if(!anchor||typeof local.rotation==='number')throw Error('Missing transform '+shape.anchor)
    const basis=compose(rotation,quat(anchor.rotation??identity))
    bodies.set(id,{
      id,anchor:shape.anchor,role:shape.role,region:shape.region,authority,
      offset:vector(local.offset),localRotation:quat(local.rotation),
      position:add(add(root,rotate(rotation,vector(anchor.position))),rotate(basis,vector(local.offset))),
      rotation:compose(basis,quat(local.rotation)),geometry:geometry(local.geometry),
      group:mask.group,accepts:mask.accepts,excludes:shape.excludes??[],
      velocity:zero,angular:zero,dynamic:authority==='live',inverseMass:1/(shape.material.massKg??1),
      friction:shape.material.friction,restitution:shape.material.restitution
    })
  }
  for(const id of profile.constraints){
    const joint=d.constraints.find(j=>j.id===id)
    if(!joint||!joint.axisA||!joint.axisB||!bodies.has(joint.a)||!bodies.has(joint.b))
      throw Error('Unbound constraint '+id)
  }
  return bodies
}

/** Pure, ordered attack candidates. The game owns action windows, repetition and damage. */
export function queryRigHits3D(source:RigPhysicsFrame,target:RigPhysicsFrame){
  const hits:{sourceShape:string; targetShape:string; region?:string; normal:Vec3; depth:number}[]=[]
  if(source===target)return hits
  for(const a of source.shapes)if(a.role==='hitbox'){
    for(const b of target.shapes)if(b.role==='hurtbox'&&(a.group&b.accepts)&&(b.group&a.accepts)){
      const push=separation(a,b)
      if(push){
        const depth=length(push)
        hits.push({sourceShape:a.id,targetShape:b.id,region:b.region,normal:mul(push,1/depth),depth})
      }
    }
  }
  return hits
}

type Hinge=RigPhysicsSnapshot['descriptor']['constraints'][number]
function solveHinge(a:Body,b:Body,j:Hinge,wa:number,wb:number,h:number) {
  if(!wa&&!wb)return
  // Remove swing, then constrain the remaining relative twist to the hinge interval.
  const [parent,child]=wb?[a,b]:[b,a]
  const axis=vector((wb?j.axisA:j.axisB)!),other=vector((wb?j.axisB:j.axisA)!)
  const alignment=cross(other,axis),cos=dot(axis,other)
  const perpendicular=cross(axis,Math.abs(axis[0])<.9?[1,0,0]:[0,1,0])
  const raw=cos<-.999999?[...perpendicular,0]:[...alignment,1+cos]
  const align=quat(raw.map(v=>v/Math.hypot(...raw)))
  const relative=compose(compose(inverse(parent.rotation),child.rotation),inverse(align))
  const twist=2*Math.atan2(dot(axis,[relative[0],relative[1],relative[2]]),relative[3])
  const [lo,hi]=j.limitsRad
  const angle=clamp(Math.atan2(Math.sin(twist),Math.cos(twist))*Math.exp(-j.stiffness*h),
    wb?lo:-hi,wb?hi:-lo)
  const s=Math.sin(angle/2)
  child.rotation=compose(parent.rotation,compose([axis[0]*s,axis[1]*s,axis[2]*s,Math.cos(angle/2)],align))
  const pa=add(a.position,rotate(a.rotation,vector(j.pivotA)))
  const pb=add(b.position,rotate(b.rotation,vector(j.pivotB)))
  movePair(a,b,sub(pb,pa),wa,wb)
  if(j.damping>0)child.velocity=add(parent.velocity,mul(sub(child.velocity,parent.velocity),Math.exp(-j.damping*h)))
}

export interface RigPhysicsFrame {
  tick:number
  profile:string
  budget:{iterations:number;substeps:number}
  root:Transform
  owner:'controller'|'ragdoll'
  shapes:BoundShape3D[]
  /** Raw overlap corrections applied before floor projection. */
  contacts:number
}

export interface RigCheckpoint {
  readonly assetId:string
  readonly bindingId:string
  readonly profile:string
  readonly tick:number
  readonly root:Transform
  readonly falling?:string
  readonly rest?:RigRestState3D
  readonly contacts:number
  readonly state:readonly {id:string; position:Vec3; rotation:Q; velocity:Vec3; angular:Vec3}[]
}

function copyRoot(root:Transform):Transform {
  return {position:vector(root.position),rotation:quat(root.rotation??identity)}
}

function modelAnchor(root:Transform,b:Body):Transform {
  const worldBasis=compose(b.rotation,inverse(b.localRotation))
  const worldPosition=sub(b.position,rotate(worldBasis,b.offset))
  const toModel=inverse(root.rotation??identity)
  return {position:rotate(toModel,sub(worldPosition,root.position)),rotation:compose(toModel,worldBasis)}
}

/** Fixed-step proxy simulation. One instance per actor. Never call step from a draw pass. */
export class CharacterPhysics3D {
  private bodies:Map<string,Body>
  private tick=0
  private contacts=0
  private root:Transform
  private falling?:string
  private disposed=false
  private readonly thresholds:ReturnType<typeof restOptions>
  private rest?:RigRestState3D

  private readonly articulation:Articulation

  constructor(private snapshot:RigPhysicsSnapshot, pose:RigPhysicsPose, readonly hz=60,readonly floor=0, options:RigArticulation3D={}) {
    this.articulation=new Articulation(snapshot,options)
    this.thresholds=restOptions(options.rest)
    limits(hz,floor)
    this.root=copyRoot(pose.root)
    this.bodies=bind(snapshot,pose)
  }

  private check(){
    if(this.disposed)throw Error('Physics instance disposed')
  }

  /** Current peak speeds, without a frame or checkpoint copy. Enable rest for support tracking. */
  get motion(){
    this.check()
    return motionSummary(this.bodies,this.rest)
  }

  /** Inclusive world segment. Inside hits start at zero with the opposing direction.
   * Ties follow profile then probe order. Empty segments miss. */
  segment(from:Vec3,to:Vec3,filter:RigSegmentFilter3D={}){
    this.check()
    return closestRigSegment(this.bodies.values(),this.articulation,from,to,filter)
  }

  get frame():RigPhysicsFrame {
    this.check()
    return this.sample(this.bodies,this.root)
  }

  /** Bind a candidate pose without advancing time, applying forces or changing ownership. */
  preview(pose:RigPhysicsPose):RigPhysicsFrame {
    this.check()
    const root=this.falling?this.root:pose.root
    return this.sample(this.prepare(this.snapshot,{...pose,root}),root)
  }

  private sample(bodies:Map<string,Body>,root:Transform):RigPhysicsFrame {
    return {tick:this.tick,profile:this.snapshot.profile.id,budget:{...this.snapshot.profile.budget},root:copyRoot(root),
      contacts:this.contacts,owner:this.falling?'ragdoll':'controller',
      shapes:Array.from(bodies.values(),b=>({
        id:b.id,anchor:b.anchor,role:b.role,region:b.region,position:vector(b.position),
        rotation:quat(b.rotation),geometry:geometry(b.geometry),group:b.group,accepts:b.accepts,
        authority:b.dynamic?'live':b.authority,liveAnchor:b.dynamic?modelAnchor(root,b):undefined
      }))}
  }

  private prepare(snapshot:RigPhysicsSnapshot,pose:RigPhysicsPose,falling=this.falling,targets?:Map<string,Vec3>){
    const next=bind(snapshot,pose)
    if(falling&&next.get(falling)?.role!=='ragdoll')throw Error('Profile drops active ragdoll')
    for(const body of next.values()){
      if(falling&&body.role==='ragdoll'){
        if(snapshot.descriptor.channels.some(channel=>channel.shapes.includes(body.id))&&body.authority!=='live')
          throw Error('Ragdoll authority is baked')
        body.dynamic=true
      }
      targets?.set(body.id,body.position)
      const old=this.bodies.get(body.id)
      if(body.dynamic&&old?.dynamic){
        body.position=old.position
        body.rotation=old.rotation
        body.velocity=old.velocity
        body.angular=old.angular
      }
    }
    return next
  }

  /** Commit only after every shape, budget, channel and required joint has resolved. */
  switchProfile(snapshot:RigPhysicsSnapshot,pose:RigPhysicsPose) {
    this.check()
    const d=this.snapshot.descriptor
    if(snapshot.descriptor.assetId!==d.assetId||snapshot.descriptor.bindingId!==d.bindingId)
      throw Error('Incompatible physics binding')
    this.bodies=this.prepare(snapshot,{...pose,root:this.root})
    this.rest=undefined
    this.snapshot=snapshot
    this.contacts=0
  }

  /** Release with one world impulse in N s on the selected body. */
  impact(id:string,impulse:Vec3,options:RigImpact3D={}) {
    this.applyHit(id,impulse,options,true)
  }

  /** Add a world impulse (N s) to an active fall without restarting it or replacing body motion. */
  applyImpulse(id:string,impulse:Vec3,options:Omit<RigImpact3D,'motion'>={}) {
    this.applyHit(id,impulse,options,false)
  }

  private applyHit(id:string,impulse:Vec3,options:RigImpact3D,release:boolean){
    this.check()
    if(!release){
      if(!this.falling||this.bodies.get(id)?.role!=='ragdoll')throw Error('No falling body '+id)
      if(options.motion!==undefined)throw RangeError('Initial motion requires impact')
    }
    const joints=this.snapshot.descriptor.constraints.filter(j=>this.snapshot.profile.constraints.includes(j.id))
    const motion=releaseMotion(this.bodies,joints,id,impulse,options,!release)
    if(release)this.fall(id)
    this.rest=undefined
    for(const [name,values] of motion){
      const b=this.bodies.get(name)!
      b.velocity=values.velocity
      b.angular=values.angular
    }
  }

  /** Legacy launch. Give every ragdoll body the selected body's velocity (impulse / selected mass). */
  fall(id:string,impulse:Vec3=zero,angularVelocity:Vec3=zero) {
    this.check()
    const root=this.bodies.get(id)
    if(this.falling||root?.role!=='ragdoll')throw Error('Unavailable ragdoll root '+id)
    const omega=vector(angularVelocity),velocity=mul(vector(impulse),root.inverseMass)
    for(const b of this.bodies.values()){
      if(b.role==='ragdoll'&&this.snapshot.descriptor.channels.some(c=>c.shapes.includes(b.id))&&!b.dynamic)
        throw Error('Ragdoll authority is baked')
    }
    this.falling=id
    for(const b of this.bodies.values())if(b.role==='ragdoll'){
      b.dynamic=true
      b.velocity=velocity
      b.angular=omega
    }
  }

  /** Return the upright controller position at the impact location. */
  recover(pose:RigPhysicsPose) {
    this.check()
    if(!this.falling)throw Error('No active fall')
    const [x,,z]=this.root.position
    const root=copyRoot({position:[x,this.floor,z],rotation:pose.root.rotation})
    const next=bind(this.snapshot,{...pose,root})
    this.bodies=next
    this.rest=undefined
    this.falling=undefined
    this.root=root
    this.contacts=0
    return copyRoot(root)
  }

  /** Baked channels follow supplied anchors exactly. Wind is world acceleration in m/s². */
  step(pose:RigPhysicsPose,wind:Vec3=zero,obstacles:readonly BoundShape3D[]=[]):RigPhysicsFrame {
    // Static world geometry and snapshots from other actors act as kinematic
    // colliders for this tick. Filter before solving so triggers exert no force.
    if(obstacles.length>256)throw RangeError('Too many nearby colliders')
    const solids=obstacles.filter(b=>!['hitbox','hurtbox','trigger'].includes(b.role))
    for(const body of solids){
      vector(body.position);quat(body.rotation)
      const g=geometry(body.geometry)
      if(g.kind==='box'?g.halfExtents.some(n=>n<=0):
        !(g.radius>0&&Number.isFinite(g.radius))||g.kind==='capsule'&&
        (!Number.isFinite(g.height)||g.height<2*g.radius||Math.abs(length(g.axis)-1)>1e-5))
        throw RangeError('Invalid nearby collider')
    }
    this.check()
    const acceleration=vector(wind)
    const root=copyRoot(this.falling?this.root:pose.root)
    const {profile,descriptor}=this.snapshot
    const targets=new Map<string,Vec3>()
    const bodies=this.prepare(this.snapshot,{...pose,root},this.falling,targets)
    const {substeps,iterations}=profile.budget
    const dt=1/(this.hz*substeps)
    const joints=descriptor.constraints.filter(j=>profile.constraints.includes(j.id))
    const list=Array.from(bodies.values())
    const dynamic=list.filter(b=>b.dynamic)
    const origin=this.falling?bodies.get(this.falling)!.position:zero
    const enabled=this.falling&&this.thresholds&&length(acceleration)===0&&
      list.every(b=>b.dynamic||['hitbox','hurtbox','trigger'].includes(b.role))
    const env=enabled?environment(solids):''
    const last=enabled&&this.rest?.environment===env?this.rest:undefined
    if(last?.sleeping){
      this.rest={...last,jitter:0}
      this.contacts=0
      this.bodies=bodies
      this.tick++
      return this.frame
    }
    let contacts=0
    for(let step=0;step<substeps;step++){
      for(const b of dynamic){
        const secondary=b.role==='hair'||b.role==='cloth'
        const spring=secondary?mul(sub(targets.get(b.id)!,b.position),70):zero
        const force=add([0,-9.81,0],secondary?add(spring,acceleration):zero)
        b.velocity=mul(add(b.velocity,mul(force,dt)),Math.exp(-(secondary?6:.05)*dt))
        if(!this.falling){
          b.position=add(b.position,mul(b.velocity,dt))
          b.rotation=spun(b.rotation,b.angular,dt)
        }
      }
      if(this.falling){
        contacts+=stepFall(bodies,joints,this.articulation,solids,this.floor,dt,iterations)
        continue
      }
      for(let pass=0;pass<iterations;pass++){
        for(const joint of joints){
          const a=bodies.get(joint.a)!,b=bodies.get(joint.b)!
          solveHinge(a,b,joint,a.dynamic?a.inverseMass:0,b.dynamic?b.inverseMass:0,dt/iterations)
        }
        for(const a of dynamic){
          for(const b of list){
            if(a===b||!(a.group&b.accepts)||!(b.group&a.accepts)||
              a.excludes.includes(b.id)||b.excludes.includes(a.id)||
              ['trigger','hitbox','hurtbox'].includes(a.role)||['trigger','hitbox','hurtbox'].includes(b.role))continue
            if(b.dynamic&&a.id>b.id)continue
            const push=separation(a,b)
            if(push){
              contacts++
              const wa=a.inverseMass,wb=b.dynamic?b.inverseMass:0
              movePair(a,b,push,wa,wb)
              const normal=mul(push,1/length(push))
              const speed=dot(sub(a.velocity,b.velocity),normal)
              if(speed<0){
                const response=mul(normal,-speed*(1+Math.min(a.restitution,b.restitution))/(wa+wb))
                a.velocity=add(a.velocity,mul(response,wa))
                if(wb)b.velocity=sub(b.velocity,mul(response,wb))
              }
            }
          }
          for(const b of solids){
            if(!(a.group&b.accepts)||!(b.group&a.accepts))continue
            const push=separation(a,b)
            if(!push)continue
            contacts++
            a.position=add(a.position,push)
            const normal=mul(push,1/length(push)),speed=dot(a.velocity,normal)
            if(speed<0)a.velocity=sub(a.velocity,mul(normal,speed*(1+a.restitution)))
          }
          const depth=this.floor-bottom(a)
          if(depth>0){
            a.position=add(a.position,[0,depth,0])
            const [vx,vy,vz]=a.velocity,drag=Math.exp(-a.friction*dt*10)
            a.velocity=[vx*drag,vy<0?-vy*a.restitution:vy,vz*drag]
            a.angular=mul(a.angular,drag)
          }
        }
      }
    }
    if(this.falling){
      const delta=sub(bodies.get(this.falling)!.position,origin)
      root.position=add(root.position,delta)
      for(const b of list)if(!b.dynamic)b.position=add(b.position,delta)
    }
    for(const b of dynamic){vector(b.position);vector(b.velocity);quat(b.rotation)}
    this.rest=enabled&&supported(bodies,this.articulation,joints,this.floor,solids)?
      settle(bodies,this.bodies,env,last,this.thresholds!,this.hz):undefined
    this.root=root
    this.bodies=bodies
    this.contacts=contacts
    this.tick++
    return this.frame
  }

  checkpoint():RigCheckpoint {
    this.check()
    const {assetId,bindingId}=this.snapshot.descriptor
    return {...(this.rest?{rest:{...this.rest}}:{}),assetId,bindingId,tick:this.tick,profile:this.snapshot.profile.id,
      root:copyRoot(this.root),falling:this.falling,contacts:this.contacts,
      state:Array.from(this.bodies.values(),b=>({id:b.id,position:vector(b.position),
        rotation:quat(b.rotation),velocity:vector(b.velocity),angular:vector(b.angular)}))}
  }

  /** Restore against the same bound profile and animation sample without advancing the clock. */
  restore(saved:RigCheckpoint,pose:RigPhysicsPose){
    this.check()
    const d=this.snapshot.descriptor
    if(saved.assetId!==d.assetId||saved.bindingId!==d.bindingId||saved.profile!==this.snapshot.profile.id||
       !Number.isSafeInteger(saved.tick)||saved.tick<0||!Number.isSafeInteger(saved.contacts)||saved.contacts<0)
      throw Error('Incompatible physics checkpoint')
    const root=copyRoot(saved.root)
    const next=this.prepare(this.snapshot,{...pose,root},saved.falling??'')
    if(saved.state.length!==next.size||new Set(saved.state.map(s=>s.id)).size!==next.size)
      throw Error('Checkpoint shape mismatch')
    for(const state of saved.state){
      const b=next.get(state.id)
      if(!b)throw Error('Missing checkpoint body '+state.id)
      b.position=vector(state.position)
      b.rotation=quat(state.rotation)
      b.velocity=vector(state.velocity)
      b.angular=vector(state.angular)
    }
    const rest=saved.rest
    if(rest&&(!saved.falling||!this.thresholds||!Number.isSafeInteger(rest.quietTicks)||
      rest.quietTicks<0||rest.quietTicks>this.thresholds.quietTicks||
      rest.sleeping!==(rest.quietTicks===this.thresholds.quietTicks)||
      typeof rest.environment!=='string'||!Number.isFinite(rest.jitter)||rest.jitter<0||
      rest.sleeping&&saved.state.some(b=>length(b.velocity)||length(b.angular))))
      throw Error('Invalid rig rest checkpoint')
    this.rest=rest&&{...rest}
    this.root=root
    this.bodies=next
    this.tick=saved.tick
    this.contacts=saved.contacts
    this.falling=saved.falling
  }

  dispose(){
    this.disposed=true
    this.bodies.clear()
  }
}

/** Dedicated playback solver for one immutable take. The host supplies the
 * pose and forces at an absolute simulation tick. Checkpoints include velocity. */
export function rigPlayback3D(snapshot:RigPhysicsSnapshot,
  sample:(tick:number)=>{pose:RigPhysicsPose;wind?:Vec3;obstacles?:readonly BoundShape3D[]},
  {hz=60,floor=0,interval=30,capacity=60}={}) {
  if(![interval,capacity].every(n=>Number.isSafeInteger(n)&&n>0))throw RangeError('Invalid physics cache')
  const solver=new CharacterPhysics3D(snapshot,sample(0).pose,hz,floor)
  const initial=solver.checkpoint()
  const saved=new Map<number,RigCheckpoint>()
  let tick=0
  function seek(target:number,signal?:AbortSignal):RigPhysicsFrame {
    if(!Number.isSafeInteger(target)||target<0)throw RangeError('Invalid simulation tick')
    signal?.throwIfAborted()
    let best=tick<=target?tick:-1
    for(const key of saved.keys())if(key>best&&key<=target)best=key
    if(best!==tick){
      best=Math.max(0,best)
      solver.restore(saved.get(best)??initial,sample(best).pose)
      tick=best
    }
    while(tick<target){
      signal?.throwIfAborted()
      const input=sample(tick+1)
      solver.step(input.pose,input.wind,input.obstacles)
      tick++
      if(tick%interval===0&&!saved.has(tick)){
        if(saved.size>=capacity)saved.delete(saved.keys().next().value!)
        saved.set(tick,solver.checkpoint())
      }
    }
    return solver.frame
  }
  return {seek,get checkpoints(){return saved.size},dispose(){saved.clear();solver.dispose()}}
}
