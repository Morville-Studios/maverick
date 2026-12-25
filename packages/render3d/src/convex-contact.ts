import {Triangle,Vector3} from 'three'
import type {Vec3} from './scene.js'
import type {Projection,HullFeatures} from './solid-types.js'
import {sub,add,mul,length,dot,cross,clamp,zero} from './rig-math.js'

// Eberly, Intersection of Convex Objects, separating axes for polyhedra.
// Also include the closest feature directions for rounded point/segment cores.
function project(a:Projection,b:Projection){
  const axes=[...a.axes,...b.axes]
  for(const x of a.edges)for(const y of b.edges)axes.push(cross(x,y))
  if(a.radius||b.radius){
    for(const p of a.vertices)for(const q of b.vertices){
      const d=sub(p,q)
      axes.push(d)
      for(const e of [...a.edges,...b.edges])if(dot(e,e)>0)
        axes.push(sub(d,mul(e,dot(e,d)/dot(e,e))))
    }
  }
  let gap=-Infinity,normal=zero
  for(const axis of axes){
    const size=length(axis)
    if(size<1e-10)continue
    const n=mul(axis,1/size)
    let loA=Infinity,loB=Infinity,hiA=-Infinity,hiB=-Infinity
    for(const p of a.vertices){const d=dot(p,n);loA=Math.min(loA,d);hiA=Math.max(hiA,d)}
    for(const p of b.vertices){const d=dot(p,n);loB=Math.min(loB,d);hiB=Math.max(hiB,d)}
    const left=loA-hiB-a.radius-b.radius,right=loB-hiA-a.radius-b.radius
    if(left>gap){normal=n;gap=left}
    if(right>gap){normal=mul(n,-1);gap=right}
  }
  return {gap,normal}
}

export function direction(axes:Vec3[],v:Vec3){
  const size=length(v)
  if(!size)return
  const n=mul(v,1/size)
  if(!axes.some(other=>Math.abs(dot(n,other))>1-1e-12))axes.push(n)
}

export function hullFeatures(vertices:Vec3[],axes:Vec3[],edges:Vec3[],faces:number[][]):HullFeatures{
  // Project the opposing centre onto the actual supporting face or edge.
  // Picking the first extreme vertex would inject torque into axial impacts.
  function support(n:Vec3,target:Vec3){
    const plane=Math.max(...vertices.map(v=>dot(n,v)))
    const active=vertices.map(p=>dot(n,p)>=plane-1e-8)
    let best=vertices[active.indexOf(true)],distance=Infinity
    for(const face of faces){
      const points=face.filter(i=>active[i]).map(i=>vertices[i])
      if(points.length<2)continue
      const [a,b,c]=points
      const d=sub(b,a)
      const p=c?new Triangle(new Vector3(...a),new Vector3(...b),new Vector3(...c))
        .closestPointToPoint(new Vector3(...target),new Vector3()).toArray():
        add(a,mul(d,clamp(dot(sub(target,a),d)/dot(d,d),0,1)))
      const r=length(sub(p,target))
      if(r<distance){best=p;distance=r}
    }
    return best
  }
  return {axes,vertices,edges,radius:0,support,project}
}
