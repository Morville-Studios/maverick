import type { Camera, Vec3 } from './scene.js'
import {sub,uprightBasis} from './rig-math.js'

export interface DetailView3D {
  camera: Camera
  /** Display pixels. Do not use the internal quality scale here. */
  width: number
  height: number
}

export interface DetailLimits3D {
  /** Maximum projected diameter to enter each successively cheaper tier. */
  below: readonly number[]
  margin: number
}

/** Upright camera matching the renderer's default world-up convention. */
export function cameraSpace({camera,width,height}: DetailView3D) {
  const {position:p,target:t,near=.05,far=500} = camera
  const perspective = camera.kind==='perspective'
  const vertical = perspective ? Math.tan(camera.fov/2) : camera.height/2
  if (![width,height,near,far,vertical].every(Number.isFinite) ||
      width<=0 || height<=0 || near<0 || far<=near || vertical<=0 ||
      (perspective && (camera.fov<=0 || camera.fov>=Math.PI)))
    throw new RangeError('Invalid crowd view')
  const {forward,right,up} = uprightBasis(sub(t,p))
  const horizontal = vertical*width/height
  return {p,perspective,forward,right,up,vertical,horizontal,near,far}
}

export function projection(view:DetailView3D){
  const {width,height}=view
  const {p,perspective,forward,right,up,vertical,horizontal,near,far}=cameraSpace(view)
  const edgeX = perspective ? Math.hypot(1,horizontal) : 1
  const edgeY = perspective ? Math.hypot(1,vertical) : 1
  return (center:Vec3,radius:number) => {
    const x=center[0]-p[0], y=center[1]-p[1], z=center[2]-p[2]
    const dot = (axis: Vec3) => x*axis[0]+y*axis[1]+z*axis[2]
    const depth=dot(forward), side=dot(right), elevation=dot(up)
    const scale=perspective ? depth : 1
    if (depth+radius<near || depth-radius>far ||
        Math.abs(side)>horizontal*scale+radius*edgeX ||
        Math.abs(elevation)>vertical*scale+radius*edgeY) return null
    const px=height/(2*vertical*Math.max(scale,.0001))
    return {distance:Math.hypot(x,y,z), depth, x:width/2+side*px, y:height/2-elevation*px, size:2*radius*px}
  }
}


export function validateLimits({below,margin}:DetailLimits3D, count:number) {
  if(!Number.isFinite(margin)||margin<0||below.length!==count||
    below.some((n,i)=>!Number.isFinite(n)||n<=margin||i>0&&below[i-1]-n<=2*margin))
    throw RangeError('Expected descending display thresholds with non-overlapping margins')
}

/** Both tests must allow a cheaper tier. Either can demand a finer tier. */
export function detailIndex(distance:number,size:number,metres:readonly number[],current:number,
  hysteresis:number,pixels?:DetailLimits3D) {
  for(let i=0;i<metres.length;i++){
    const direction=current<0?0:current<=i?1:-1
    if(distance<metres[i]+direction*hysteresis ||
       pixels && size>pixels.below[i]-direction*pixels.margin)return i
  }
  return metres.length
}

/** Null means keep the last valid tier without requesting an offscreen replacement. */
export function projectedDetail3D(center:Vec3,radius:number,views:readonly DetailView3D[]){
  if(!views.length||!Number.isFinite(radius)||radius<=0||center.length!==3||!center.every(Number.isFinite))
    throw RangeError('Invalid detail sphere or views')
  let distance=Infinity, size=0
  for(const view of views){
    const screen=projection(view)(center,radius)
    if(screen){distance=Math.min(distance,screen.distance);size=Math.max(size,screen.size)}
  }
  return size ? {distance,size} : null
}
