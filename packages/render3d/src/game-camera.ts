import type {Camera,Vec3} from './scene.js'
import {add,sub,mul,length,clamp,vector,uprightBasis} from './rig-math.js'
import {castShape3D,type Collider3D,type QueryFilter3D} from './world-query.js'

export type GameView3D='first-person'|'third-person'|'shoulder'|'isometric'|'strategy'
export interface GameCameraOptions3D {
  view:GameView3D
  /** World-space eye or point of interest. */
  focus:Vec3
  /** Optional world-space aim. Omit to release lock. */
  lock?:Vec3
  /** Radians from -Z towards +X. Positive pitch looks down. */
  yaw?:number
  pitch?:number
  distance?:number
  shoulder?:number
  height?:number
  fov?:number
  radius?:number
  returnSpeed?:number
  obstacles?:Iterable<Collider3D>
  filter?:QueryFilter3D
}

/** Resolves gameplay camera geometry only. The caller supplies controls and target selection. */
export class GameCamera3D {
  private arm?:number
  private mode?:GameView3D
  blockedBy?:string
  reset(){this.arm=undefined;this.blockedBy=undefined}
  step(seconds:number,options:GameCameraOptions3D):Camera {
    const {view,lock,focus,obstacles,filter,distance=5,height=8,shoulder=.5,
      fov=Math.PI/3,radius=.15,returnSpeed=8}=options
    const iso=view==='isometric',ortho=iso||view==='strategy'
    const yaw=options.yaw??(iso?Math.PI/4:0)
    const pitch=options.pitch??(iso?Math.atan(1/Math.SQRT2):ortho?Math.PI/2:.2)
    if(![yaw,pitch,seconds,distance,height,shoulder,fov,radius,returnSpeed].every(Number.isFinite)||
      seconds<0||distance<=0||height<=0||fov<=0||fov>=Math.PI||radius<=0||returnSpeed<=0||
      Math.abs(pitch)>Math.PI/2)throw RangeError('Invalid gameplay camera')
    const origin=vector(focus)
    const aim=lock?sub(vector(lock),origin):undefined
    const locked=aim&&length(aim)>1e-8
    const {forward,right}=uprightBasis(locked?aim:
      [Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)])
    this.blockedBy=undefined
    if(this.mode!==view)this.arm=undefined
    this.mode=view
    if(view==='first-person')return {kind:'perspective',position:origin,target:add(origin,forward),fov}
    const offset=add(mul(forward,-distance),mul(right,view==='shoulder'?shoulder:0))
    const full=length(offset)
    const hit=obstacles&&castShape3D(obstacles,origin,add(origin,offset),{kind:'sphere',radius},filter)
    this.blockedBy=hit?.id
    const allowed=hit?Math.max(0,hit.distance-.001):full
    this.arm=clamp((this.arm??allowed)+returnSpeed*seconds,0,allowed)
    const position=add(origin,mul(offset,this.arm/full))
    const target=locked?vector(lock!):this.arm<1e-6?add(origin,forward):origin
    return ortho?{kind:'orthographic',position,target,height}:{kind:'perspective',position,target,fov}
  }
}
