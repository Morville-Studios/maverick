import type {SolidGeometry3D,SolidPart,Projection} from './solid-types.js'
import type { Vec3 } from './scene.js'
import type { BoundShape3D } from './physics.js'
import { type Q, zero, add, sub, mul, dot, cross, length, clamp, inverse, rotate } from './rig-math.js'

export interface Body extends BoundShape3D {
  solid?:SolidGeometry3D
  offset:Vec3; localRotation:Q; kinematic?:boolean
  velocity:Vec3; angular:Vec3; dynamic:boolean; inverseMass:number; friction:number; restitution:number; excludes:readonly string[]
}

export function bottom(body:SolidPart){
  if(body.hull)return Math.min(...body.hull.vertices.map(v=>v[1]))
  const up=rotate(inverse(body.rotation),[0,1,0]),g=body.geometry
  const reach=g.kind==='box'?dot([Math.abs(up[0]),Math.abs(up[1]),Math.abs(up[2])],g.halfExtents):
    g.kind==='sphere'?g.radius:g.radius+(g.height/2-g.radius)*Math.abs(dot(g.axis,up))
  return body.position[1]-reach
}

/** Minimum world-space translation of a sphere out of an oriented proxy, including interior points. */
export function penetration(p:Vec3,r:number,b:Pick<BoundShape3D,'position'|'rotation'|'geometry'>):Vec3|undefined {
  const g=b.geometry
  if(g.kind==='sphere'){
    // Sphere distance is independent of orientation. Most samples miss.
    const x=p[0]-b.position[0],y=p[1]-b.position[1],z=p[2]-b.position[2]
    const reach=r+g.radius
    if(Math.abs(x)>=reach||Math.abs(y)>=reach||Math.abs(z)>=reach)return
  }
  const v=rotate(inverse(b.rotation),sub(p,b.position))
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
export function features(b:SolidPart):Projection{
  if(b.hull)return b.hull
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

export function separation(a:BoundShape3D,b:BoundShape3D):Vec3|undefined {
  if(a.geometry.kind==='sphere')return penetration(a.position,a.geometry.radius,b)
  if(b.geometry.kind==='sphere'){
    const translation=penetration(b.position,b.geometry.radius,a)
    return translation&&mul(translation,-1)
  }
  const result=projectedGap(features(a),features(b),sub(a.position,b.position),true)
  if(result)return mul(result.normal,-result.gap)
}

/** The most separated candidate plane. Positive values certify disjoint shapes.
 * Discrete contacts can return on the first separating axis. Sweeps need its gap. */
export function projectedGap(left:ReturnType<typeof features>,right:ReturnType<typeof features>,offset:Vec3,discrete=false){
  const project=left.project??right.project
  if(project)return project(left,right)
  const axes=[...left.axes,...right.axes]
  for(const u of left.axes)for(const v of right.axes)axes.push(cross(u,v))
  if(left.radius||right.radius){
    for(const p of left.vertices)for(const q of right.vertices){
      const delta=sub(p,q)
      axes.push(delta)
      for(const axis of [...left.axes,...right.axes])axes.push(sub(delta,mul(axis,dot(delta,axis))))
    }
  }
  if(!left.axes.length&&!right.axes.length)axes.push([0,1,0])
  let depth=Infinity,normal=zero
  for(const axis of axes){
    const size=length(axis)
    if(size<1e-10)continue
    const n=mul(axis,1/size),distance=dot(n,offset)
    const reach=(f:typeof left)=>f.edges.reduce((sum,edge)=>sum+Math.abs(dot(n,edge)),f.radius)
    const overlap=reach(left)+reach(right)-Math.abs(distance)
    if(discrete&&overlap<=0)return
    if(overlap<depth){depth=overlap;normal=distance<0?mul(n,-1):n}
  }
  return {normal,gap:-depth}
}

export function movePair(a:Body,b:Body,push:Vec3,wa:number,wb:number){
  if(wa+wb===0)return
  if(wa)a.position=add(a.position,mul(push,wa/(wa+wb)))
  if(wb)b.position=sub(b.position,mul(push,wb/(wa+wb)))
}
