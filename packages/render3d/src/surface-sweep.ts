import {Vector3,type Triangle} from 'three'
import type {Vec3} from './scene.js'
import {add,cross,dot,length,mul,sub,zero} from './rig-math.js'
import {closestSpine} from './world-query.js'
import type {features} from './rig-contact.js'

type Shape=ReturnType<typeof features>
export type SurfaceHit={fraction:number;normal:Vec3;center:Vec3}
const tolerance=1e-8

// Translation-only sweep of a capsule's centre segment (or a sphere's
// centre point) against the complete triangle, including edges and vertices.
export function roundedHit(face:Triangle,from:Vec3,delta:Vec3,edge:Vec3,radius:number){
  const p=new Vector3(),q=new Vector3()
  function difference(point:Vec3,triangle:Triangle){
    triangle.closestPointToPoint(p.set(...point),q)
    return p.sub(q).toArray()
  }
  let fraction=0
  for(let k=0;k<64&&fraction<=1;k++){
    const center=add(from,mul(delta,fraction))
    const {spine,diff}=closestSpine(center,edge,face,difference)
    const d=length(diff)
    const normal=d>1e-10?mul(diff,1/d):face.getNormal(p).toArray()
    if(d<=radius+tolerance){
      return {fraction,center:add(center,mul(normal,radius-d)),point:sub(spine,diff),normal}
    }
    const closing=-dot(normal,delta)
    if(closing<=0)return
    fraction+=(d-radius)/closing
  }
}

// Intersect the intervals of overlap on the face normal, all three oriented
// box axes and the nine edge cross products. The latest entry is first contact.
export function boxHit(face:Triangle,from:Vec3,delta:Vec3,box:Shape):SurfaceHit|undefined{
  const a=face.a.toArray(),b=face.b.toArray(),c=face.c.toArray()
  const edges=[sub(b,a),sub(c,b),sub(a,c)]
  const axes=[face.getNormal(new Vector3()).toArray(),...box.axes]
  for(const u of box.axes)for(const v of edges)axes.push(cross(u,v))
  let enter=-Infinity,leave=1,normal=zero,overlap=Infinity,exit=zero
  for(const axis of axes){
    const size=length(axis)
    if(size<1e-10)continue
    const n=mul(axis,1/size)
    const r=box.edges.reduce((total,e)=>total+Math.abs(dot(e,n)),0)
    const x=dot(n,a),y=dot(n,b),z=dot(n,c),d=dot(n,from),v=dot(n,delta)
    const lo=Math.min(x,y,z)-r-d,hi=Math.max(x,y,z)+r-d
    if(-lo<overlap){overlap=-lo;exit=mul(n,-1)}
    if(hi<overlap){overlap=hi;exit=n}
    if(!v){
      if(lo>tolerance||hi< -tolerance)return
      continue
    }
    const start=(v>0?lo:hi)/v
    if(start>enter){enter=start;normal=v>0?mul(n,-1):n}
    leave=Math.min(leave,(v>0?hi:lo)/v)
    if(leave<0||enter>leave)return
  }
  if(enter<0)return {fraction:0,center:add(from,mul(exit,overlap)),normal:exit}
  return {fraction:enter,center:add(from,mul(delta,enter)),normal}
}
