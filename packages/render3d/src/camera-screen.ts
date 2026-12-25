import {cameraSpace,type DetailView3D} from './detail.js'
import {add,dot,length,mul,sub,vector} from './rig-math.js'
import type {Vec3} from './scene.js'

export interface ScreenView3D extends DetailView3D {left?:number; top?:number}

/** Bind a snapshot of an upright gameplay camera to a top-left pixel rectangle.
 * Screen coordinates and distances use the caller's display resolution. */
export function screenProjection3D(view:ScreenView3D){
  const {width,height,left=0,top=0}=view
  if(!Number.isFinite(left)||!Number.isFinite(top))throw RangeError('Invalid view origin')
  const {p,forward,right,up,perspective,near,far,vertical}=cameraSpace(view)
  const origin=vector(p),cx=left+width/2,cy=top+height/2,focal=height/(2*vertical)
  return {
    project(point:Vec3){
      const relative=sub(vector(point),origin),depth=dot(relative,forward)
      if(depth<near||depth>far||depth<=0)return null
      const scale=perspective?focal/depth:focal
      const x=cx+scale*dot(relative,right),y=cy-scale*dot(relative,up)
      return {x,y,depth,scale,inside:x>=left&&x<=left+width&&y>=top&&y<=top+height}
    },
    ray(x:number,y:number){
      if(!Number.isFinite(x)||!Number.isFinite(y))throw RangeError('Invalid pixel')
      const offset=add(mul(right,(x-cx)/focal),mul(up,(cy-y)/focal))
      if(!perspective)return {origin:add(origin,offset),direction:vector(forward)}
      const direction=add(forward,offset)
      return {origin:vector(origin),direction:mul(direction,1/length(direction))}
    }
  }
}
