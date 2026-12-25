import {Triangle,Vector3} from 'three'
import type {Vec3} from './scene.js'
import type {BoundShape3D} from './rig-runtime.js'
import {primitiveOffset,validateColliderGeometry} from './world-query.js'
import {add,sub,mul,dot,cross,vector,length,quat,inverse,rotate,zero} from './rig-math.js'

export interface ContactMesh3D {
  /** GeometrySample3D world-space xyz positions. Supply indices for indexed meshes. */
  positions:ArrayLike<number>
  indices?:ArrayLike<number>
  /** Only for closed, consistently wound surfaces. Otherwise triangles are two-sided sheets. */
  closed?:boolean
}
export type ContactProxy3D=Pick<BoundShape3D,'geometry'|'position'|'rotation'>
export interface AnimatedTarget3D {
  id:string
  actor?:string
  attachment?:string
  /** Pure arbitrary-time preview, in seconds. The sample is consumed immediately. */
  sample:(seconds:number)=>ContactMesh3D|ContactProxy3D
}
export interface ContactExclusions3D {
  exclude?:readonly string[]
  excludeActors?:readonly string[]
  excludeAttachments?:readonly string[]
}
export interface AnimatedContact3D {
  id:string
  seconds:number
  /** Nearest target point and outward unit normal in world space. */
  point:Vec3
  normal:Vec3
  /** Metres of separation between probe and surface. Negative means penetration. */
  gap:number
  penetration:number
  triangle?:number
}
type Nearest=Pick<AnimatedContact3D,'point'|'normal'|'gap'|'triangle'>

function proxyDistance(p:Vec3,target:ContactProxy3D):Nearest{
  const g=target.geometry,rotation=quat(target.rotation)
  validateColliderGeometry(g)
  const v=rotate(inverse(rotation),sub(p,vector(target.position)))
  const d=primitiveOffset(v,g)
  let gap:number,n:Vec3
  if(g.kind==='box'){
    const h=g.halfExtents
    gap=length(d)
    if(gap)n=mul(d,1/gap)
    else {
      const depths=h.map((x,i)=>x-Math.abs(v[i]))
      const i=depths.indexOf(Math.min(...depths)),axis:[number,number,number]=[0,0,0]
      axis[i]=v[i]<0?-1:1
      n=axis;gap=-depths[i]
    }
  }else{
    const dist=length(d)
    if(dist)n=mul(d,1/dist)
    else if(g.kind==='sphere')n=[0,1,0]
    else {
      const side=cross(g.axis,Math.abs(g.axis[0])<.9?[1,0,0]:[0,1,0])
      n=mul(side,1/length(side))
    }
    gap=dist-g.radius
  }
  const normal=rotate(rotation,n)
  return {point:sub(p,mul(normal,gap)),gap,normal}
}

function meshDistance(p:Vec3,{positions,indices,closed}:ContactMesh3D):Nearest{
  const count=indices?.length??positions.length/3
  if(!Number.isSafeInteger(count)||count%3||positions.length%3)throw RangeError('Invalid contact mesh')
  function vertex(i:number):Vec3{
    const j=indices?indices[i]:i
    if(!Number.isSafeInteger(j)||j<0||j*3+2>=positions.length)throw RangeError('Invalid contact index')
    return vector([positions[3*j],positions[3*j+1],positions[3*j+2]])
  }
  const probe=new Vector3(...p),q=new Vector3(),face=new Triangle()
  let nearest=Infinity,point=zero,normal=zero,triangle=-1,winding=0
  for(let i=0;i<count;i+=3){
    const a=vertex(i),b=vertex(i+1),c=vertex(i+2)
    face.a.set(...a);face.b.set(...b);face.c.set(...c)
    if(!face.getArea())continue
    face.closestPointToPoint(probe,q)
    const d=sub(p,q.toArray()),dist=length(d)
    if(dist<nearest){
      nearest=dist;point=q.toArray();triangle=i/3
      normal=dist?mul(d,1/dist):face.getNormal(q).toArray()
    }
    if(closed){
      // Signed triangle solid angles sum to +/-4pi inside a watertight mesh.
      const u=sub(a,p),v=sub(b,p),w=sub(c,p),x=length(u),y=length(v),z=length(w)
      winding+=2*Math.atan2(dot(u,cross(v,w)),x*y*z+dot(u,v)*z+dot(v,w)*x+dot(w,u)*y)
    }
  }
  if(triangle<0)throw RangeError('No valid contact triangles')
  if(nearest&&Math.abs(winding)>2*Math.PI){nearest=-nearest;normal=mul(normal,-1)}
  return {point,normal,gap:nearest,triangle}
}

function selected(target:AnimatedTarget3D,f:ContactExclusions3D){
  return !f.exclude?.includes(target.id)&&!(target.actor&&f.excludeActors?.includes(target.actor))&&
    !(target.attachment&&f.excludeAttachments?.includes(target.attachment))
}

function distance(target:AnimatedTarget3D,p:Vec3,seconds:number,radius:number):AnimatedContact3D{
  const s=target.sample(seconds)
  const hit='positions' in s?meshDistance(p,s):proxyDistance(p,s),gap=hit.gap-radius
  return {...hit,id:target.id,seconds,gap,penetration:Math.max(0,-gap)}
}

/** Smallest signed clearance. Ties retain input order. No clock or scene is advanced. */
export function nearestAnimatedContact3D(targets:Iterable<AnimatedTarget3D>,center:Vec3,seconds:number,
  radius=0,filter:ContactExclusions3D={}):AnimatedContact3D|undefined{
  const p=vector(center)
  if(!Number.isFinite(seconds)||!Number.isFinite(radius)||radius<0)throw RangeError('Invalid contact query')
  let best:AnimatedContact3D|undefined
  for(const target of targets)if(selected(target,filter)){
    const hit=distance(target,p,seconds,radius)
    if(!best||hit.gap<best.gap)best=hit
  }
  return best
}

/** Conservative advancement of a linear spherical probe. maxSpeed is a guaranteed upper
 * bound in m/s on any point of the target, including rotation and deformation.
 * Split discontinuous cuts or teleports. A search limit is reported, never treated as a miss. */
export function sweepAnimatedContact3D(targets:Iterable<AnimatedTarget3D & {maxSpeed:number}>,
  from:Vec3,to:Vec3,start:number,end:number,radius=0,filter:ContactExclusions3D={}):AnimatedContact3D|undefined{
  const d=sub(vector(to),vector(from)),span=end-start
  if(![start,end,span,radius].every(Number.isFinite)||span<=0||radius<0)throw RangeError('Invalid sweep interval')
  let best:AnimatedContact3D|undefined
  for(const target of targets)if(selected(target,filter)){
    const speed=length(d)/span+target.maxSpeed
    if(!Number.isFinite(speed)||!(target.maxSpeed>=0))throw RangeError('Invalid surface speed bound')
    let t=start
    for(let i=0;;i++){
      const limit=best?.seconds??end
      const hit=distance(target,add(from,mul(d,(t-start)/span)),t,radius)
      if(hit.gap<=1e-8){
        if(!best||t<best.seconds)best=hit
        break
      }
      if(!speed||t>=limit||hit.gap>speed*(limit-t)+1e-8)break
      const next=Math.min(limit,t+hit.gap/speed)
      if(next<=t||i>=255)throw RangeError('Animated sweep needs a shorter interval or tighter speed bound')
      t=next
    }
  }
  return best
}
