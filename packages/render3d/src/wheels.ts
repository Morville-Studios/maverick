import type { Vec3 } from './scene.js'
import {add,sub,mul,cross,dot,rotate,clamp,length} from './rig-math.js'
import type {PhysicsWorld3D} from './physics-world.js'
import type {WorldHit3D} from './world-query.js'

export interface Wheel3D {
  mount:Vec3
  radius:number
  travel:number
  stiffness:number
  damping:number
  grip:number
  steering?:number
  /** Longitudinal force in newtons. Positive drive follows local +Z. */
  drive?:number
  brake?:number
}
export interface WheelContact3D {
  compression:number
  normalForce:number
  slip:number
  traction:number
  point?:Vec3
}

/** Sample all wheels before applying any impulses. Invoke once immediately before each world tick. */
export function applyWheels3D(world:PhysicsWorld3D,id:string,mass:number,wheels:readonly Wheel3D[],
  ray:(a:Vec3,b:Vec3)=>WorldHit3D|undefined):WheelContact3D[]{
  if(!(mass>0&&Number.isFinite(mass)))throw RangeError('Invalid chassis mass')
  const {position,rotation,velocity,angular}=world.state(id)
  const dt=world.secondsPerTick,up=rotate(rotation,[0,1,0]),share=mass/wheels.length
  return wheels.map(w=>{
    const {radius,travel,stiffness,damping,steering=0,grip,drive=0,brake=0}=w
    if(!(radius>0&&travel>0&&stiffness>0&&damping>=0&&grip>=0&&brake>=0)
      ||![radius,travel,stiffness,damping,grip,brake,drive,steering].every(Number.isFinite))
      throw RangeError('Invalid wheel')
    const origin=add(position,rotate(rotation,w.mount)),hit=ray(origin,sub(origin,mul(up,radius+travel)))
    if(!hit||hit.distance>radius+travel)return {compression:0,normalForce:0,slip:0,traction:0}
    const {point,normal}=hit,compression=clamp(radius+travel-hit.distance,0,travel)
    const v=add(velocity,cross(angular,sub(point,position)))
    const normalForce=Math.max(0,compression*stiffness-dot(v,normal)*damping)
    const side=cross(normal,rotate(rotation,[Math.sin(steering),0,Math.cos(steering)]))
    const right=mul(side,1/(length(side)||1)),forward=cross(right,normal)
    const along=dot(v,forward)
    const force=add(mul(forward,drive-clamp(along*share/dt,-brake,brake)),mul(right,-dot(v,right)*share/dt))
    const requested=length(force),traction=Math.min(requested,normalForce*grip)
    const applied=add(mul(normal,normalForce),mul(force,traction/(requested||1)))
    world.impulse(id,mul(applied,dt),point)
    return {compression,normalForce,point,traction,slip:(requested-traction)*dt/share}
  })
}
