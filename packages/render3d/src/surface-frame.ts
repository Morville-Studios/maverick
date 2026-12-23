import type {Vec3} from './scene.js'
import type {PointBuffer3D} from './contact-surface.js'

// Column-major affine 3x4. Keep the inverse in double precision, including
// small rounding errors in valid rigid transforms supplied as Float32.
const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
export function surfaceFrame(m:PointBuffer3D=identity){
  if(m.length!==16||!m.every(Number.isFinite))throw RangeError('Invalid surface frame')
  const [a,b,c,,d,e,f,,g,h,i,,x,y,z]=m
  const det=a*(e*i-f*h)+d*(c*h-b*i)+g*(b*f-c*e)
  const isUnit=(k:number)=>Math.abs(Math.hypot(m[k],m[k+1],m[k+2])-1)<1e-4
  if(!isUnit(0)||!isUnit(4)||!isUnit(8)||Math.abs(det-1)>1e-4||
     m[3]!==0||m[7]!==0||m[11]!==0||m[15]!==1)throw RangeError('Expected a rigid surface frame')
  const local=[e*i-f*h,c*h-b*i,b*f-c*e,0,f*g-d*i,a*i-c*g,c*d-a*f,0,d*h-e*g,b*g-a*h,a*e-b*d,0]
  for(let k=0;k<3;k++)local.push(-x*local[k]-y*local[k+4]-z*local[k+8])
  return {world:Array.from(m),local:local.map(n=>n/det)}
}

export function surfacePoint(m:number[],[x,y,z]:Vec3):Vec3 {
  return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]
}
