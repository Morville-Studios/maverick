import type {SolidGeometry3D} from './solid-types.js'
import type {Vec3} from './scene.js'
import type {BoundShape3D, PhysicsGeometry3D} from './rig-runtime.js'
import {intersect,type RigSegmentFilter3D} from './rig-query.js'
import {add,sub,mul,length,dot,rotate,inverse,quat,vector,zero,clamp} from './rig-math.js'

/** Snapshot in metres, xyzw rotation. Bound rig shapes may be passed directly. */
export type Collider3D = Pick<BoundShape3D,'id'|'position'|'rotation'> & { geometry:PhysicsGeometry3D|SolidGeometry3D } &
  Partial<Pick<BoundShape3D,'role'|'group'|'accepts'>> & {trigger?:boolean}
export type QueryFilter3D = Omit<RigSegmentFilter3D,'probes'> & {
  exclude?:readonly string[]
  /** Source group for the collider's accepts mask. */
  group?:number
  triggers?:boolean
}
export interface WorldHit3D {
  id:string
  distance:number
  /** Query centre at impact and closest contact on the moving shape. */
  center:Vec3
  point:Vec3
  normal:Vec3
}
export type SweepVolume3D = Exclude<PhysicsGeometry3D,{kind:'box'}>

export function prepared(g:Collider3D['geometry']):g is SolidGeometry3D {return g.kind==='convex'||g.kind==='compound'}
export function validateColliderGeometry(g:Collider3D['geometry']) {
  if(prepared(g)){
    if(Number.isFinite(g.radius)&&g.radius>0&&typeof g.part==='function')return
    throw RangeError('Invalid prepared collider')
  }
  if(g.kind==='box'){
    if(vector(g.halfExtents).every(v=>v>0))return
  }else if(Number.isFinite(g.radius)&&g.radius>0){
    if(g.kind==='sphere'||g.kind==='capsule'&&Number.isFinite(g.height)&&g.height>=2*g.radius&&
      Math.abs(length(vector(g.axis))-1)<1e-6)return
  }
  throw RangeError('Invalid collider dimensions or capsule axis')
}

/** @internal */
export function selected(b:Collider3D,f:QueryFilter3D){
  // Bound rig sensors carry a role, standalone colliders may set an explicit flag.
  const trigger=b.trigger??(b.role==='trigger')
  return (!trigger||f.triggers)&&!f.exclude?.includes(b.id)&&(!f.ids||f.ids.includes(b.id))&&
    (!f.roles||f.roles.includes(b.role??''))&&(f.groupMask===undefined||((b.group??1)&f.groupMask)!==0)&&
    (f.group===undefined||((b.accepts??-1)&f.group)!==0)
}

// Project onto the solid box or the centre segment of a rounded target.
/** @internal */
export function primitiveOffset(p:Vec3,g:PhysicsGeometry3D):Vec3 {
  if(g.kind==='sphere')return p
  if(g.kind==='capsule'){
    const half=g.height/2-g.radius
    return sub(p,mul(g.axis,clamp(dot(p,g.axis),-half,half)))
  }
  const [x,y,z]=g.halfExtents
  return sub(p,[clamp(p[0],-x,x),clamp(p[1],-y,y),clamp(p[2],-z,z)])
}

// Squared distance to a convex set has a monotone derivative along a segment.
// Its zero gives the nearest point on the moving capsule's spine.
/** @internal */
export function closestSpine<T>(p:Vec3,edge:Vec3,g:T,delta:(p:Vec3,target:T)=>Vec3){
  let spine=p,diff=delta(p,g)
  if(edge!==zero){
    let lo=-1,hi=1
    for(let i=0;i<42;i++){
      const t=(lo+hi)/2
      spine=add(p,mul(edge,t))
      diff=delta(spine,g)
      const slope=dot(diff,edge)
      if(!slope)break
      if(slope<0)lo=t
      else hi=t
    }
  }
  return {spine,diff}
}

function sweep(p:Vec3,d:Vec3,max:number,edge:Vec3,radius:number,g:PhysicsGeometry3D){
  const reach=radius+(g.kind==='box'?0:g.radius)
  let distance=0
  // Advance to the separating plane. Never step over a thin obstacle.
  for(let i=0;i<64;i++){
    const {spine,diff}=closestSpine(add(p,mul(d,distance)),edge,g,primitiveOffset)
    const size=length(diff)
    const normal=size?mul(diff,1/size):max?mul(d,-1):[0,1,0] as Vec3
    const gap=size-reach
    if(gap<=1e-9)return {distance,normal,point:sub(spine,mul(normal,radius))}
    const approach=-dot(d,normal)
    if(approach<=0)return
    distance+=gap/approach
    if(distance>max+1e-9)return
    distance=Math.min(distance,max)
  }
  throw Error('Sweep did not converge')
}

function query(bodies:Iterable<Collider3D>,from:Vec3,to:Vec3,volume:SweepVolume3D|undefined,
  filter:QueryFilter3D,all:boolean){
  const travel=sub(vector(to),vector(from)),max=length(travel)
  if(!Number.isFinite(max))throw RangeError('Invalid cast length')
  if(volume)validateColliderGeometry(volume)
  if(!max&&!volume)return []
  const direction=max?mul(travel,1/max):zero
  const hits:WorldHit3D[]=[]
  let limit=max
  for(const body of bodies){
    if(!selected(body,filter))continue
    validateColliderGeometry(body.geometry)
    const q=inverse(quat(body.rotation)),origin=rotate(q,sub(from,vector(body.position)))
    if(prepared(body.geometry)){
      const result=body.geometry.cast(body.position,body.rotation,from,to,volume)
      if(result&&result.distance<=limit){
        const hit={...result,id:body.id}
        if(all)hits.push(hit)
        else if(!hits.length||hit.distance<limit){hits[0]=hit;limit=hit.distance}
      }
      continue
    }
    const d=rotate(q,direction)
    const edge=volume?.kind==='capsule'?mul(rotate(q,volume.axis),volume.height/2-volume.radius):zero
    const hit=volume?sweep(origin,d,limit,edge,volume.radius,body.geometry):intersect(origin,d,body.geometry)
    if(!hit||hit.distance>limit||(!all&&hits.length&&hit.distance===limit))continue
    const center=add(from,mul(direction,hit.distance))
    const point='point' in hit?add(body.position,rotate(body.rotation,hit.point as Vec3)):center
    const result={id:body.id,distance:hit.distance,normal:rotate(body.rotation,hit.normal),center,point}
    if(all)hits.push(result)
    else {hits[0]=result;limit=hit.distance}
  }
  return hits
}

/** Closest hit on an inclusive finite segment. A zero length ray misses. */
export function raycast3D(bodies:Iterable<Collider3D>,from:Vec3,to:Vec3,filter:QueryFilter3D={}):WorldHit3D|undefined {
  return query(bodies,from,to,undefined,filter,false)[0]
}

/** Linear continuous collision against a world snapshot. Capsule axis stays fixed in world space. */
export function castShape3D(bodies:Iterable<Collider3D>,from:Vec3,to:Vec3,volume:SweepVolume3D,filter:QueryFilter3D={}):WorldHit3D|undefined {
  return query(bodies,from,to,volume,filter,false)[0]
}

export function overlapShape3D(bodies:Iterable<Collider3D>,center:Vec3,volume:SweepVolume3D,filter:QueryFilter3D={}):string[]{
  return query(bodies,center,center,volume,filter,true).map(hit=>hit.id)
}
