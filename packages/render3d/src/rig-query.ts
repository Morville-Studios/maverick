import type {Camera,Vec3} from './scene.js'
import type {Body} from './rig-contact.js'
import type {Articulation} from './rig-impulse.js'
import type {PhysicsGeometry3D} from './rig-runtime.js'
import {proxies} from './rig-fall.js'
import {zero,add,sub,mul,dot,uprightBasis,length,clamp,vector,inverse,rotate} from './rig-math.js'

export interface RigSegmentFilter3D {
  ids?:readonly string[]
  roles?:readonly string[]
  groupMask?:number
  /** Include the extra contact spheres by default. */
  probes?:boolean
}

export interface RigSegmentHit3D {
  /** ID to use with impact() or applyImpulse(). */
  body:string
  shape:string
  /** Zero-based index within this body's probes, absent for the primary shape. */
  probe?:number
  point:Vec3
  normal:Vec3
  distance:number
}

function unit(v:Vec3){
  const size=length(v)
  if(!Number.isFinite(size)||!size)throw RangeError('Invalid camera direction')
  return mul(v,1/size)
}

/** +Y-up, normalized device coordinates (Y up), vertical FoV in radians.
 * Starts at the near plane. Reported distances therefore exclude the near clip. */
export function cameraSegment3D(camera:Camera,ndc:readonly [number,number],aspect:number){
  const {near=.05,far=500}=camera
  const half=camera.kind==='perspective'?Math.tan(camera.fov/2):camera.height/2
  if(ndc.length!==2||![...ndc,near,far,aspect,half].every(Number.isFinite)||
    aspect<=0||near<0||far<=near||half<=0||camera.kind==='perspective'&&(near===0||camera.fov>=Math.PI))
    throw RangeError('Invalid segment camera')
  const position=vector(camera.position)
  const {forward,right,up}=uprightBasis(sub(vector(camera.target),position))
  const offset=add(mul(right,ndc[0]*aspect*half),mul(up,ndc[1]*half))
  const at=(d:number)=>add(position,add(mul(forward,d),mul(offset,camera.kind==='perspective'?d:1)))
  return {from:at(near),to:at(far)}
}

type Hit={distance:number;normal:Vec3}
function box(p:Vec3,d:Vec3,h:Vec3):Hit|undefined {
  let near=-Infinity,far=Infinity
  const n:[number,number,number]=[0,0,0]
  for(let k=0;k<3;k++){
    if(Math.abs(d[k])<1e-15){
      if(Math.abs(p[k])>h[k])return
      continue
    }
    const sign=Math.sign(d[k]), t=(-sign*h[k]-p[k])/d[k]
    if(t>near){
      near=t
      n.fill(0)
      n[k]=-sign
    }
    far=Math.min(far,(sign*h[k]-p[k])/d[k])
  }
  if(far>=Math.max(near,0))return near>0?{distance:near,normal:n}:{distance:0,normal:mul(d,-1)}
}

// First intersection of p + td with a sphere, or its projection onto the
// plane perpendicular to a capsule axis (the infinite cylinder).
function round(p:Vec3,d:Vec3,r:number):Hit|undefined {
  const a=dot(d,d),b=dot(p,d),c=dot(p,p)-r*r
  const disc=b*b-a*c
  if(a<1e-24||disc<0)return
  const t=(-b-Math.sqrt(disc))/a
  if(t>=0)return {distance:t,normal:mul(add(p,mul(d,t)),1/r)}
}

export function intersect(p:Vec3,d:Vec3,g:PhysicsGeometry3D):Hit|undefined {
  if(g.kind==='box')return box(p,d,g.halfExtents)
  const r=g.radius,axis=g.kind==='sphere'?zero:g.axis,half=g.kind==='sphere'?0:g.height/2-r
  const axial=dot(p,axis), speed=dot(d,axis)
  if(length(sub(p,mul(axis,clamp(axial,-half,half))))<=r)return {distance:0,normal:mul(d,-1)}
  if(!half)return round(p,d,r)
  let hit=round(sub(p,mul(axis,axial)),sub(d,mul(axis,speed)),r)
  if(hit&&Math.abs(axial+speed*hit.distance)>half)hit=undefined
  for(const end of [-half,half]){
    const cap=round(sub(p,mul(axis,end)),d,r)
    if(cap&&(!hit||cap.distance<hit.distance))hit=cap
  }
  return hit
}

/** Internal entry, accepts the currently bound bodies without sampling a frame. */
export function closestRigSegment(bodies:Iterable<Body>,config:Articulation,from:Vec3,to:Vec3,filter:RigSegmentFilter3D){
  const delta=sub(vector(to),vector(from)),max=length(delta)
  if(!max)return
  const dir=unit(delta)
  let best:RigSegmentHit3D|undefined
  for(const body of bodies){
    if(filter.ids&&!filter.ids.includes(body.id)||filter.roles&&!filter.roles.includes(body.role)||
      filter.groupMask!==undefined&&!(filter.groupMask&body.group))continue
    const parts=filter.probes===false?[body]:proxies(body,config)
    const q=inverse(body.rotation),d=rotate(q,dir)
    for(const [i,part] of parts.entries()){
      const hit=intersect(rotate(q,sub(from,part.position)),d,part.geometry)
      if(!hit||hit.distance>max||best&&hit.distance>=best.distance)continue
      best={body:body.id,shape:part.id,...(i?{probe:i-1}:{}),distance:hit.distance,
        point:add(from,mul(dir,hit.distance)),normal:rotate(body.rotation,hit.normal)}
    }
  }
  return best
}
