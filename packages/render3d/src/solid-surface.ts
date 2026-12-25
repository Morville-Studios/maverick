import {Ray,Triangle,Vector3} from 'three'
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js'
import type {Vec3} from './scene.js'
import {add,sub,length,mul,dot,zero,identity,vector,type Q} from './rig-math.js'
import {features} from './rig-contact.js'
import {reach} from './rig-fall.js'
import type {BoundShape3D} from './rig-runtime.js'
import {roundedHit,boxHit,type SurfaceHit} from './surface-sweep.js'
import {worldBody} from './physics-world.js'
import {Motion} from './rig-impulse.js'
import {firstImpact} from './world-sweep.js'
import {selected,type Collider3D,type QueryFilter3D,type WorldHit3D} from './world-query.js'

export interface BoxCast3D {
  halfExtents:Vec3
  rotation?:Q
  /** World-space axis times total angle in radians, over the full query interval. */
  spin?:Vec3
}
export function castBox3D(bodies:Iterable<Collider3D>,from:Vec3,to:Vec3,box:BoxCast3D,filter:QueryFilter3D={}){
  const delta=sub(vector(to),vector(from))
  const probe=new Motion(worldBody({id:'probe',mass:1,position:from,rotation:box.rotation??identity,
    velocity:delta,angular:box.spin??zero,geometry:{kind:'box',halfExtents:box.halfExtents}}))
  const targets:Motion[]=[]
  for(const b of bodies)if(selected(b,filter))
    targets.push(new Motion(worldBody({id:b.id,position:b.position,rotation:b.rotation,geometry:b.geometry})))
  const hit=firstImpact(probe,targets,-Infinity,1)
  if(!hit)return
  return {fraction:hit.seconds,id:hit.obstacle!,point:hit.point,normal:hit.normal,
    distance:length(delta)*hit.seconds,center:add(from,mul(delta,hit.seconds))}
}

export type SurfaceShape3D=
  | {kind:'hull';points:readonly Vec3[]}
  | {kind:'triangles';points:readonly Vec3[];indices:readonly number[]}
  | {kind:'heightfield';origin:Vec3;spacing:number;columns:number;heights:readonly number[];holes?:readonly number[]}
/** @internal */
export function triangles(shape:SurfaceShape3D){
  const faces:Triangle[]=[]
  if(shape.kind==='hull'){
    const geometry=new ConvexGeometry(shape.points.map(p=>new Vector3(...vector(p))))
    const position=geometry.getAttribute('position')
    const vertex=(i:number)=>new Vector3().fromBufferAttribute(position,i)
    for(let i=0;i<position.count;i+=3)faces.push(new Triangle(vertex(i),vertex(i+1),vertex(i+2)))
    geometry.dispose()
  }else if(shape.kind==='triangles'){
    const verts=shape.points.map(p=>new Vector3(...vector(p)))
    const ids=shape.indices
    if(ids.length%3||ids.some(i=>!verts[i]))throw RangeError('Invalid triangle indices')
    for(let i=0;i<ids.length;i+=3)faces.push(new Triangle(verts[ids[i]],verts[ids[i+1]],verts[ids[i+2]]))
  }else{
    const {columns:w,origin,spacing,heights}=shape,holes=new Set(shape.holes)
    if(!(spacing>0&&Number.isFinite(spacing))||!Number.isInteger(w)||w<2||heights.length%w||
       !heights.every(Number.isFinite))throw RangeError('Invalid heightfield')
    const [x,y,z]=vector(origin)
    const vertices=heights.map((v,i)=>new Vector3(x+i%w*spacing,y+v,z+Math.floor(i/w)*spacing))
    for(let i=0;i<vertices.length-w;i++){
      if(i%w===w-1||holes.has(i-Math.floor(i/w)))continue
      const a=vertices[i],b=vertices[i+w],c=vertices[i+1],d=vertices[i+w+1]
      faces.push(new Triangle(a,b,c),new Triangle(c,b,d))
    }
  }
  if(!faces.length||faces.some(t=>!t.getArea()))throw RangeError('Empty or degenerate collision surface')
  return faces
}

/** Static world-space mesh. Holes are row-major cell indices. Both sides may be hit. */
export class SolidSurface3D {
  private readonly faces:Triangle[]
  constructor(readonly id:string,shape:SurfaceShape3D){this.faces=triangles(shape)}
  ray(from:Vec3,to:Vec3):WorldHit3D|undefined{
    const delta=sub(vector(to),vector(from)),max=length(delta)
    if(!max)return
    const ray=new Ray(new Vector3(...from),new Vector3(...delta).normalize()),p=new Vector3()
    let best:WorldHit3D|undefined
    for(const face of this.faces)if(ray.intersectTriangle(face.a,face.b,face.c,false,p)){
      const distance=ray.origin.distanceTo(p)
      if(distance>(best?.distance??max))continue
      const normal=face.getNormal(new Vector3())
      if(normal.dot(ray.direction)>0)normal.negate()
      best={id:this.id,distance,point:p.toArray(),center:p.toArray(),normal:normal.toArray()}
    }
    return best
  }
  /** Conservative advancement per face, including edges and vertices. Equal endpoints query overlap. */
  castSphere(from:Vec3,to:Vec3,radius:number):WorldHit3D|undefined{
    if(!(radius>0&&Number.isFinite(radius)))throw RangeError('Invalid surface probe')
    const delta=sub(vector(to),vector(from)),travel=length(delta)
    let best:WorldHit3D|undefined
    for(const face of this.faces){
      const hit=roundedHit(face,from,delta,zero,radius)
      if(hit&&hit.fraction*travel<=(best?.distance??Infinity)){
        const {normal,center,point}=hit
        best={id:this.id,distance:hit.fraction*travel,normal,center,point}
      }
    }
    return best
  }
  /** @internal */
  approaching(body:BoundShape3D,from:Vec3,delta:Vec3){
    const shape=features(body),r=reach(body)+1e-8
    const to=add(from,delta)
    const min=from.map((v,i)=>Math.min(v,to[i])-r),max=from.map((v,i)=>Math.max(v,to[i])+r)
    let best:SurfaceHit|undefined
    for(const face of this.faces){
      const {a,b,c}=face
      if(Math.max(a.x,b.x,c.x)<min[0]||Math.min(a.x,b.x,c.x)>max[0]||
        Math.max(a.y,b.y,c.y)<min[1]||Math.min(a.y,b.y,c.y)>max[1]||
        Math.max(a.z,b.z,c.z)<min[2]||Math.min(a.z,b.z,c.z)>max[2])continue
      const hit=body.geometry.kind==='box'?boxHit(face,from,delta,shape):
        roundedHit(face,from,delta,shape.edges[0]??zero,shape.radius)
      if(hit&&dot(delta,hit.normal)<-1e-10&&(!best||hit.fraction<best.fraction))best=hit
    }
    return best
  }
}
