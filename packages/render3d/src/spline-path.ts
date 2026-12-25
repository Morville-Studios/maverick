import type {Vec3} from './scene.js'
import {add,sub,mul,dot,length,vector,clamp,uprightBasis} from './rig-math.js'

/** Arc-length cache for a supplied parametric spline on [0,1].
 * Increase divisions for long paths or tight bends. */
export class SplinePath3D {
  private points:Vec3[]=[]
  private distances=[0]
  readonly length:number
  constructor(sample:(u:number)=>Vec3,readonly closed=false,divisions=1024){
    if(!Number.isSafeInteger(divisions)||divisions<2||divisions>1e6)throw Error('Invalid spline resolution')
    for(let i=0;i<=divisions;i++){
      const p=vector(sample(i/divisions))
      if(i){
        const step=length(sub(p,this.points[i-1]))
        if(!step)throw Error('Repeated spline point')
        this.distances.push(this.distances[i-1]+step)
      }
      this.points.push(p)
    }
    if(closed&&length(sub(this.points[0],this.points[divisions]))>1e-6)throw Error('Open spline seam')
    this.length=this.distances[divisions]
  }
  at(distance:number){
    if(!Number.isFinite(distance))throw Error('Invalid path distance')
    const d=this.closed?((distance%this.length)+this.length)%this.length:clamp(distance,0,this.length)
    let lo=0,hi=this.points.length-1
    while(hi>lo+1){
      const mid=(lo+hi)>>1
      if(this.distances[mid]<=d)lo=mid
      else hi=mid
    }
    const segment=sub(this.points[hi],this.points[lo])
    const mix=(d-this.distances[lo])/(this.distances[hi]-this.distances[lo])
    const position=add(this.points[lo],mul(segment,mix))
    const tangent=mul(segment,1/length(segment))
    return {position,tangent,distance:d,...uprightBasis(tangent)}
  }
  nearest(point:Vec3){
    vector(point)
    let distance=0,error=Infinity
    for(let i=1;i<this.points.length;i++){
      const a=this.points[i-1],edge=sub(this.points[i],a),delta=sub(point,a)
      const u=clamp(dot(delta,edge)/dot(edge,edge),0,1)
      const offset=sub(delta,mul(edge,u)),sq=dot(offset,offset)
      if(sq<error){error=sq;distance=this.distances[i-1]+u*(this.distances[i]-this.distances[i-1])}
    }
    return {...this.at(distance),error:Math.sqrt(error)}
  }
}
