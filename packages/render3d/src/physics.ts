import type { Vec3 } from './scene.js'

type Q = readonly [number,number,number,number]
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

interface Body extends BoundShape3D {
  offset:Vec3; localRotation:Q
  velocity:Vec3; angular:Vec3; dynamic:boolean; inverseMass:number; friction:number; restitution:number; excludes:readonly string[]
}

const zero:Vec3=[0,0,0], identity:Q=[0,0,0,1]
const add=(a:Vec3,b:Vec3):Vec3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const sub=(a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(a:Vec3,n:number):Vec3=>[a[0]*n,a[1]*n,a[2]*n]
const dot=(a:Vec3,b:Vec3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const length=(a:Vec3)=>Math.hypot(...a)
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
function vector(v:readonly number[]):Vec3 {
  if(v.length!==3||!v.every(Number.isFinite))throw RangeError('Invalid physics vector')
  return [v[0],v[1],v[2]]
}
function quat(v:readonly number[]):Q {
  if(v.length!==4||!v.every(Number.isFinite)||Math.abs(Math.hypot(...v)-1)>1e-5)throw RangeError('Expected normalized xyzw rotation')
  return [v[0],v[1],v[2],v[3]]
}
function compose(a:Q,b:Q):Q {
  const [x,y,z,w]=a,[i,j,k,r]=b
  return [w*i+x*r+y*k-z*j,w*j+y*r+z*i-x*k,w*k+z*r+x*j-y*i,w*r-x*i-y*j-z*k]
}
const inverse=(q:Q):Q=>[-q[0],-q[1],-q[2],q[3]]
function rotate(q:Q,v:Vec3) {
  const u:Vec3=[q[0],q[1],q[2]], t=mul(cross(u,v),2)
  return add(v,add(mul(t,q[3]),cross(u,t)))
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

function bottom(body:BoundShape3D){
  const up=rotate(inverse(body.rotation),[0,1,0]),g=body.geometry
  const reach=g.kind==='box'?dot([Math.abs(up[0]),Math.abs(up[1]),Math.abs(up[2])],g.halfExtents):
    g.kind==='sphere'?g.radius:g.radius+(g.height/2-g.radius)*Math.abs(dot(g.axis,up))
  return body.position[1]-reach
}

/** Minimum world-space translation of a sphere out of an oriented proxy, including interior points. */
function penetration(p:Vec3,r:number,b:BoundShape3D):Vec3|undefined {
  const v=rotate(inverse(b.rotation),sub(p,b.position)),g=b.geometry
  let delta:Vec3=v
  if(g.kind==='box'){
    const h=g.halfExtents
    delta=sub(v,[clamp(v[0],-h[0],h[0]),clamp(v[1],-h[1],h[1]),clamp(v[2],-h[2],h[2])])
    if(length(delta)===0){
      const gaps=h.map((n,i)=>n-Math.abs(v[i]))
      const i=gaps.indexOf(Math.min(...gaps)),axis:[number,number,number]=[0,0,0]
      axis[i]=(gaps[i]+r)*(v[i]<0?-1:1)
      return rotate(b.rotation,axis)
    }
  }else{
    r+=g.radius
    if(g.kind==='capsule'){
      const half=g.height/2-g.radius
      delta=sub(v,mul(g.axis,clamp(dot(v,g.axis),-half,half)))
    }
  }
  const distance=length(delta)
  if(distance>=r)return
  if(distance===0){
    if(g.kind!=='capsule')return [0,r,0]
    const axis=cross(g.axis,Math.abs(g.axis[0])<.9?[1,0,0]:[0,1,0])
    return rotate(b.rotation,mul(axis,r/length(axis)))
  }
  return rotate(b.rotation,mul(delta,(r-distance)/distance))
}


// Candidate separating axes for oriented boxes and rounded segments.
// Include edge/edge, end-cap/face and closest vertex/segment axes.
function features(b:BoundShape3D){
  const g=b.geometry
  if(g.kind==='sphere')return {radius:g.radius,axes:[],vertices:[b.position],edges:[]}
  if(g.kind==='capsule'){
    const axis=rotate(b.rotation,g.axis)
    const extent=mul(axis,g.height/2-g.radius)
    return {radius:g.radius,axes:[axis],vertices:[add(b.position,extent),sub(b.position,extent)],edges:[extent]}
  }
  const axes=[rotate(b.rotation,[1,0,0]),rotate(b.rotation,[0,1,0]),rotate(b.rotation,[0,0,1])]
  const edges=axes.map((axis,i)=>mul(axis,g.halfExtents[i]))
  let vertices=[b.position]
  for(const edge of edges)vertices=vertices.flatMap(v=>[add(v,edge),sub(v,edge)])
  return {radius:0,axes,vertices,edges}
}

function separation(a:BoundShape3D,b:BoundShape3D):Vec3|undefined {
  if(a.geometry.kind==='sphere')return penetration(a.position,a.geometry.radius,b)
  if(b.geometry.kind==='sphere'){
    const translation=penetration(b.position,b.geometry.radius,a)
    return translation&&mul(translation,-1)
  }
  const left=features(a),right=features(b),offset=sub(a.position,b.position)
  const axes=[...left.axes,...right.axes]
  for(const u of left.axes)for(const v of right.axes)axes.push(cross(u,v))
  if(left.radius||right.radius){
    for(const p of left.vertices)for(const q of right.vertices){
      const delta=sub(p,q)
      axes.push(delta)
      for(const axis of [...left.axes,...right.axes])axes.push(sub(delta,mul(axis,dot(delta,axis))))
    }
  }
  let depth=Infinity,normal=zero
  for(const axis of axes){
    const size=length(axis)
    if(size<1e-10)continue
    const n=mul(axis,1/size),distance=dot(n,offset)
    const reach=(f:typeof left)=>f.edges.reduce((sum,edge)=>sum+Math.abs(dot(n,edge)),f.radius)
    const overlap=reach(left)+reach(right)-Math.abs(distance)
    if(overlap<=0)return
    if(overlap<depth){depth=overlap;normal=distance<0?mul(n,-1):n}
  }
  return mul(normal,depth)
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

function movePair(a:Body,b:Body,push:Vec3,wa:number,wb:number){
  if(wa+wb===0)return
  if(wa)a.position=add(a.position,mul(push,wa/(wa+wb)))
  if(wb)b.position=sub(b.position,mul(push,wb/(wa+wb)))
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

function limits(hz:number,floor:number){
  if(!Number.isFinite(floor)||!Number.isSafeInteger(hz)||hz<1||hz>1000)throw RangeError('Invalid fixed clock or floor')
}

function spun(rotation:Q,omega:Vec3,dt:number){
  const speed=length(omega)
  if(!speed)return rotation
  const angle=speed*dt/2,[x,y,z]=mul(omega,Math.sin(angle)/speed)
  return quat(compose([x,y,z,Math.cos(angle)],rotation))
}

/** Fixed-step proxy simulation. One instance per actor. Never call step from a draw pass. */
export class CharacterPhysics3D {
  private bodies:Map<string,Body>
  private tick=0
  private contacts=0
  private root:Transform
  private falling?:string
  private disposed=false

  constructor(private snapshot:RigPhysicsSnapshot, pose:RigPhysicsPose, readonly hz=60,readonly floor=0) {
    limits(hz,floor)
    this.root=copyRoot(pose.root)
    this.bodies=bind(snapshot,pose)
  }

  private check(){
    if(this.disposed)throw Error('Physics instance disposed')
  }

  get frame():RigPhysicsFrame {
    this.check()
    return {tick:this.tick,profile:this.snapshot.profile.id,budget:{...this.snapshot.profile.budget},root:copyRoot(this.root),
      contacts:this.contacts,owner:this.falling?'ragdoll':'controller',
      shapes:Array.from(this.bodies.values(),b=>({
        id:b.id,anchor:b.anchor,role:b.role,region:b.region,position:vector(b.position),
        rotation:quat(b.rotation),geometry:geometry(b.geometry),group:b.group,accepts:b.accepts,
        authority:b.dynamic?'live':b.authority,liveAnchor:b.dynamic?modelAnchor(this.root,b):undefined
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
    this.snapshot=snapshot
    this.contacts=0
  }

  /** Transfer to a named ragdoll body with a world impulse in N s and optional angular velocity in rad/s. */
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
    let contacts=0
    for(let step=0;step<substeps;step++){
      for(const b of dynamic){
        const secondary=b.role==='hair'||b.role==='cloth'
        const spring=secondary?mul(sub(targets.get(b.id)!,b.position),70):zero
        const force=add([0,-9.81,0],secondary?add(spring,acceleration):zero)
        b.velocity=mul(add(b.velocity,mul(force,dt)),Math.exp(-(secondary?6:.05)*dt))
        b.position=add(b.position,mul(b.velocity,dt))
        b.rotation=spun(b.rotation,b.angular,dt)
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
    this.root=root
    this.bodies=bodies
    this.contacts=contacts
    this.tick++
    return this.frame
  }

  checkpoint():RigCheckpoint {
    this.check()
    const {assetId,bindingId}=this.snapshot.descriptor
    return {assetId,bindingId,tick:this.tick,profile:this.snapshot.profile.id,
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

/** Vertex positions in metres. Pin by setting inverse mass to zero. */
export interface SecondaryMeshOptions3D {
  points: readonly { position:Vec3; inverseMass:number; radius:number; layer:string }[]
  edges: readonly { a:number; b:number; length?:number }[]
  /** Explicit artist-reviewed seams. Their overlaps remain visible in the raw counts. */
  joins?: readonly (readonly [number,number])[]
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
  contacts:{proxy:number;self:number;layers:number;joins:number}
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

  step(pins:ReadonlyMap<number,Vec3>,proxies:readonly BoundShape3D[]=[],wind:Vec3=zero){
    const state=this.frame
    const {positions:p,velocities:v}=state
    const acceleration=add(vector(wind),[0,-9.81,0])
    const dt=1/(this.hz*this.substeps)
    const contacts={proxy:new Set<string>(),self:new Set<string>(),layers:new Set<string>(),joins:new Set<string>()}
    const weights=this.points.map(point=>point.inverseMass)
    const targets=new Map<number,Vec3>()
    for(const [i,pos] of pins){
      if(weights[i]!==0)throw Error('Unknown or unpinned vertex '+i)
      targets.set(i,vector(pos))
    }
    function separate(i:number,j:number,distance:number){
      if(!weights[i]&&!weights[j])return
      const delta=sub(p[i],p[j]),n=length(delta)
      const correction=mul(n?mul(delta,1/n):[1,0,0],(distance-n)/(weights[i]+weights[j]))
      p[i]=add(p[i],mul(correction,weights[i]))
      p[j]=sub(p[j],mul(correction,weights[j]))
    }
    for(let step=0;step<this.substeps;step++){
      const before=p.slice()
      for(let i=0;i<p.length;i++){
        if(!weights[i]){
          const target=targets.get(i)
          if(target)p[i]=add(p[i],mul(sub(target,p[i]),1/(this.substeps-step)))
        }else p[i]=add(p[i],mul(add(mul(v[i],Math.exp(-1.5*dt)),mul(acceleration,dt)),dt))
      }
      for(let iter=0;iter<this.iterations;iter++){
        for(const e of this.edges)separate(e.a,e.b,e.length)
        for(let i=0;i<p.length;i++){
          const a=this.points[i]
          for(let j=i+1;j<p.length;j++){
            const b=this.points[j],radius=a.radius+b.radius
            if(length(sub(p[i],p[j]))>=radius)continue
            const key=pairKey(i,j)
            contacts[a.layer===b.layer?'self':'layers'].add(key)
            if(this.joins.has(key))contacts.joins.add(key)
            else separate(i,j,radius)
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
          if(weights[i]&&p[i][1]<this.floor+a.radius)p[i]=[p[i][0],this.floor+a.radius,p[i][2]]
        }
      }
      for(let i=0;i<p.length;i++)v[i]=vector(mul(sub(p[i],before[i]),1/dt))
    }
    state.tick++
    state.contacts={proxy:contacts.proxy.size,self:contacts.self.size,layers:contacts.layers.size,joins:contacts.joins.size}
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
