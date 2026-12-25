import type {Vec3} from './scene.js'
import {type DetailView3D,projection} from './detail.js'
import {add,cross,dot,length,mul,sub,vector} from './rig-math.js'

export interface OpaquePanel3D {
  /** Ordered corners of a planar convex opaque panel. Split around windows and open doors. */
  vertices:readonly Vec3[]
  enabled?:boolean
}

function plane(p:Vec3,n:Vec3,inside:Vec3){
  const norm=length(n)
  if(norm<1e-10)return
  const axis=mul(n,(dot(n,inside)<0?-1:1)/norm)
  return (center:Vec3)=>dot(axis,sub(center,p))
}

function volume(view:DetailView3D,{vertices,enabled}:OpaquePanel3D){
  if(enabled===false)return
  const {camera}=view,{position:eye}=camera
  const count=vertices.length
  if(count<3)throw RangeError('Expected a convex panel')
  const center=mul(vertices.reduce((a,p)=>add(a,vector(p)),[0,0,0] as Vec3),1/count)
  const forward=sub(camera.target,eye)
  const perspective=camera.kind==='perspective'
  const [a,b,c]=vertices
  if(vertices.some(v=>dot(sub(v,eye),forward)<=(camera.near??.05)*length(forward)))return
  const face=plane(a,cross(sub(b,a),sub(c,a)),perspective?sub(center,eye):forward)
  if(!face||vertices.some(v=>Math.abs(face(v))>1e-6))return
  const sides=[face]
  for(let i=0;i<count;i++){
    const u=vertices[i],v=vertices[(i+1)%count]
    const side=plane(u,cross(sub(v,u),perspective?sub(u,eye):forward),sub(center,u))
    if(!side||vertices.some(p=>side(p)<-1e-6))return
    sides.push(side)
  }
  return (p:Vec3,r:number)=>sides.every(f=>f(p)>r+1e-6)
}

/** Conservative CPU culling before submission. A panel must cover the complete bound.
 * Caller owns accurate, opaque panel geometry and bounds including animated motion. */
export function visibleObjects3D<T extends {center:Vec3,radius:number}>(view:DetailView3D,
    objects:readonly T[],panels:readonly OpaquePanel3D[]){
  const project=projection(view),volumes=panels.map(p=>volume(view,p))
  return objects.filter(({center,radius})=>{
    if(!Number.isFinite(radius)||radius<0)throw RangeError('Invalid occlusion sphere')
    return !!project(vector(center),radius)&&!volumes.some(test=>test?.(center,radius))
  })
}
