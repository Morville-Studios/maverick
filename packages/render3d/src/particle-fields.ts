import {add,dot,length,mul,sub,zero} from './rig-math.js'
import {sampleGrid3D,type VectorGrid3D} from './vector-grid.js'
import {raycast3D,type Collider3D} from './world-query.js'
import type {Vec3} from './scene.js'

export type ParticleField3D={enabled?:boolean}&(
  | {kind:'point',position:Vec3,strength:number,radius:number}
  | {kind:'volume',min:Vec3,max:Vec3,acceleration:Vec3}
  | {kind:'grid',grid:VectorGrid3D}
)
export type ParticleContact3D={id:string,response:'kill'|number}&(
  | {kind:'plane',point:Vec3,normal:Vec3}
  | {kind:'collider',body:Collider3D}
)

export function acceleration(fields:readonly ParticleField3D[],p:Vec3){
  let a=zero
  for(const f of fields){
    if(f.enabled===false)continue
    if(f.kind==='point'){
      const delta=sub(f.position,p),distance=length(delta)
      if(distance>0&&distance<f.radius)a=add(a,mul(delta,(1-distance/f.radius)*f.strength/distance))
    }else{
      const {min,max}=f.kind==='volume'?f:f.grid
      if(p.every((n,i)=>n>=min[i]&&n<=max[i]))
        a=add(a,f.kind==='volume'?f.acceleration:sampleGrid3D(f.grid,p))
    }
  }
  return a
}

export function firstContact(contacts:readonly ParticleContact3D[],p:Vec3,v:Vec3,dt:number){
  const speed=length(v)
  if(!speed)return
  let best:{surface:ParticleContact3D,normal:Vec3,time:number}|undefined
  for(const surface of contacts){
    let normal:Vec3,time:number
    if(surface.kind==='plane'){
      normal=surface.normal
      const closing=-dot(v,normal)
      if(closing<1e-10)continue
      time=dot(sub(p,surface.point),normal)/closing
    }else{
      const hit=raycast3D([surface.body],p,add(p,mul(v,dt)))
      if(!hit||dot(v,hit.normal)>=-1e-10)continue
      normal=hit.normal
      time=hit.distance/speed
    }
    if(time>=-1e-10&&time<=dt&&(!best||time<best.time))
      best={surface,time:Math.max(0,time),normal}
  }
  return best
}
