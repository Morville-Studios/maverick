import type {Camera,Vec3} from './scene.js'
import {zero,add,sub,mul,dot,length,uprightBasis,vector,clamp} from './rig-math.js'

export interface FramingTarget3D { center:Vec3; radius:number; weight?:number }
export interface GroupLens3D {
  direction:Vec3
  aspect:number
  /** Vertical radians. Margin is a fraction of each edge. */
  fov:number
  margin?:number
  near?:number
  far?:number
  maxDistance?:number
}

/** Fit spheres to the four sloped frustum planes and both clip planes.
 * An unreachable frame returns a clamped view and the distance it needed. */
export function frameGroup3D(targets:readonly FramingTarget3D[],lens:GroupLens3D) {
  const {direction,aspect,fov,margin=.05,near=.01,far=10000,maxDistance=far}=lens
  if(![aspect,fov,margin,near,far,maxDistance].every(Number.isFinite)||aspect<=0||fov<=0||fov>=Math.PI||
    margin<0||margin>=.5||near<=0||far<=near||maxDistance<near)throw RangeError('Invalid framing lens')
  const {forward,right,up}=uprightBasis(direction)
  let sum=zero,mass=0
  for(const {center,radius,weight=1} of targets){
    if(!Number.isFinite(radius)||radius<0||!Number.isFinite(weight)||weight<0)throw RangeError('Invalid target bound')
    sum=add(sum,mul(vector(center),weight))
    mass+=weight
  }
  if(!mass)throw RangeError('Missing weighted targets')
  const target=vector(mul(sum,1/mass))
  const y=Math.tan(fov/2)*(1-2*margin),x=y*aspect
  let required=near,available=maxDistance
  for(const {center,radius} of targets){
    const delta=sub(center,target),depth=dot(delta,forward)
    const fit=(axis:Vec3,slope:number)=>(Math.abs(dot(delta,axis))+radius*Math.hypot(1,slope))/slope
    required=Math.max(required,Math.max(near+radius,fit(right,x),fit(up,y))-depth)
    available=Math.min(available,far-depth-radius)
  }
  const distance=clamp(required,near,Math.max(near,available))
  const camera:Camera={kind:'perspective',position:sub(target,mul(forward,distance)),target,fov,near,far}
  return {camera,required,distance,fits:required<=available}
}

export interface CameraCandidate3D {
  id:string
  camera:Camera
  priority:number
  /** Blend duration on entry, including a return after an interruption. */
  seconds:number
  ease?:'linear'|'smooth'
}

function interpolate(a:Camera,b:Camera,t:number):Camera {
  if(t===0)return a
  if(t===1||a.kind!==b.kind)return b
  const mix=(x:number,y:number)=>x+(y-x)*t
  const position=add(a.position,mul(sub(b.position,a.position),t))
  const u=sub(a.target,a.position),v=sub(b.target,b.position)
  const {forward:p,right}=uprightBasis(u), q=uprightBasis(v).forward
  const c=clamp(dot(p,q),-1,1), angle=t*Math.acos(c)
  const perpendicular=sub(q,mul(p,c))
  const axis=length(perpendicular)>1e-8?mul(perpendicular,1/length(perpendicular)):right
  const look=add(mul(p,Math.cos(angle)),mul(axis,Math.sin(angle)))
  const target=add(position,mul(look,mix(length(u),length(v))))
  const clip={near:b.near,far:b.far}
  return b.kind==='perspective'&&a.kind==='perspective'?
    {kind:'perspective',position,target,...clip,fov:mix(a.fov,b.fov)}:
    b.kind==='orthographic'&&a.kind==='orthographic'?
      {kind:'orthographic',position,target,...clip,height:mix(a.height,b.height)}:b
}

/** Present all currently active gameplay views each tick. Changing projection is a cut. */
export class CameraPriority3D {
  private id?:string
  private last?:Camera
  private start?:Camera
  private elapsed=0
  step(dt:number,candidates:readonly CameraCandidate3D[]){
    if(!Number.isFinite(dt)||dt<0||!candidates.length)throw RangeError('Invalid camera frame')
    let next=candidates[0]
    const ids=new Set<string>()
    for(const entry of candidates){
      if(!entry.id||ids.has(entry.id)||!Number.isFinite(entry.priority)||!Number.isFinite(entry.seconds)||entry.seconds<0)
        throw RangeError('Invalid camera priority')
      ids.add(entry.id)
      if(entry.priority>next.priority||entry.priority===next.priority&&entry.id<next.id)next=entry
    }
    if(next.id!==this.id){
      this.id=next.id
      this.start=this.last
      this.elapsed=0
    }else this.elapsed+=dt
    // Projection changes cannot blend. Cut immediately, including on the
    // first tick of an interruption or a return to a prior camera.
    if(this.last?.kind!==next.camera.kind)this.start=undefined
    const fraction=this.start&&next.seconds?Math.min(1,this.elapsed/next.seconds):1
    const t=next.ease==='smooth'?fraction*fraction*(3-2*fraction):fraction
    const camera=this.start?interpolate(this.start,next.camera,t):next.camera
    this.last={...camera,position:vector(camera.position),target:vector(camera.target)}
    if(fraction===1)this.start=undefined
    return {id:next.id,camera,fraction}
  }
}
