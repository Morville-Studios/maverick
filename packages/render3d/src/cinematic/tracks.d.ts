import type {Panel,Point} from './views.js'
export type CameraEase='linear'|'smooth'|'hold'
export type CameraKey3D={
  /** Seconds from the start of this shot. Easing applies to the outgoing segment. */
  at:number
  ease?:CameraEase
  /** Lens in mm, roll in degrees, all remaining values in metres. */
  lens?:number;focus?:number;roll?:number;pan?:number;tilt?:number;truck?:number;rise?:number;dolly?:number
}
export type CameraTrackOptions3D={
  space?:'camera'|'world'
  ease?:CameraEase
  /** Optional rounding interval in seconds. Omit for fractional shutter sampling. */
  precision?:number
  /** Pure function of shot time. With damping, samples up to 32 preceding targets. */
  targetAt?:(seconds:number)=>Point
  damping?:number
  /** Supply an obstruction distance from the target, or undefined for no obstruction. */
  limitDistance?:(target:Point,desired:Point,seconds:number)=>number|undefined
}
export function cameraTrack3D(panel:Panel,keys:readonly CameraKey3D[],options?:CameraTrackOptions3D):(seconds:number)=>Panel
/** Duration and ramp in seconds, stride in metres per cycle and yaw in radians. */
export function timedTravel3D(from:Point,to:Point,options:{duration:number;ramp?:number;stride:number;yaw?:number}):
  (seconds:number)=>{position:Point;yaw:number;distance:number;cycles:number}
/** Display timestamps in milliseconds. Media seconds are continuous until an explicit seek. */
export function mediaClock(options:{now:number;seconds?:number;rate?:number}):{
  seek(seconds:number,now:number):void
  sample(stamp:number,current:number,media?:number):number
}
