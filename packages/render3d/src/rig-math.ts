import type { Vec3 } from './scene.js'
export type Q = readonly [number,number,number,number]
export const zero:Vec3=[0,0,0], identity:Q=[0,0,0,1]
export const add=(a:Vec3,b:Vec3):Vec3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a:Vec3,n:number):Vec3=>[a[0]*n,a[1]*n,a[2]*n]
export const dot=(a:Vec3,b:Vec3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const length=(a:Vec3)=>Math.hypot(...a)
/** Match Three.js lookAt with Y up, including its exact vertical fallback. */
export function uprightBasis(direction:Vec3){
  const size=length(direction)
  if(!Number.isFinite(size)||!size)throw RangeError('Invalid camera direction')
  let forward=mul(direction,1/size)
  if(forward[0]===0&&forward[2]===0){
    const tilted:Vec3=[0,forward[1],-.0001]
    forward=mul(tilted,1/length(tilted))
  }
  const horizontal=cross(forward,[0,1,0])
  const right=mul(horizontal,1/length(horizontal))
  return {forward,right,up:cross(right,forward)}
}
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
export function vector(v:readonly number[]):Vec3 {
  if(v.length!==3||!v.every(Number.isFinite))throw RangeError('Invalid physics vector')
  return [v[0],v[1],v[2]]
}
export function quat(v:readonly number[]):Q {
  if(v.length!==4||!v.every(Number.isFinite)||Math.abs(Math.hypot(...v)-1)>1e-5)throw RangeError('Expected normalized xyzw rotation')
  return [v[0],v[1],v[2],v[3]]
}
export function compose(a:Q,b:Q):Q {
  const [x,y,z,w]=a,[i,j,k,r]=b
  return [w*i+x*r+y*k-z*j,w*j+y*r+z*i-x*k,w*k+z*r+x*j-y*i,w*r-x*i-y*j-z*k]
}
export const inverse=(q:Q):Q=>[-q[0],-q[1],-q[2],q[3]]
export function rotate(q:Q,v:Vec3) {
  const u:Vec3=[q[0],q[1],q[2]], t=mul(cross(u,v),2)
  return add(v,add(mul(t,q[3]),cross(u,t)))
}
export function spun(rotation:Q,omega:Vec3,dt:number){
  const speed=length(omega)
  if(!speed)return rotation
  const angle=speed*dt/2,[x,y,z]=mul(omega,Math.sin(angle)/speed)
  return quat(compose([x,y,z,Math.cos(angle)],rotation))
}

export function limits(hz:number,floor:number){
  if(!Number.isFinite(floor)||!Number.isSafeInteger(hz)||hz<1||hz>1000)throw RangeError('Invalid fixed clock or floor')
}
