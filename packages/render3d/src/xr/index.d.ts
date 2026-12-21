import type {Viewport3D} from '../index.js'

export interface XRInputSource3D {
  readonly hand?:unknown
  readonly handedness?:string
  readonly gamepad?:{readonly axes:readonly number[]}|null
}

/** Attach before start. Call update after each tracked frame and dispose before headset teardown. */
export function attachXRInput<Group extends {visible:boolean}>(headset:{
  getController(index:0|1):Group
  getHand(index:0|1):Group
}, options?:{
  sources?:Map<Group,XRInputSource3D>
  press?:(pointer:Group)=>void
  up?:(pointer:Group)=>void
  canSqueeze?:(pointer:Group)=>boolean
  /** Positive for left and negative for right, once per stick deflection. */
  turn?:(direction:1|-1)=>void
  tracked?:(pointer:Group,hand:Group,source:XRInputSource3D,index:0|1)=>void
}):{update():void;dispose():void}

/** Supply a Three.js group. The host owns the session and frame clock. */
export function createHeadset<Group extends {isGroup:boolean}>(
  viewport:Viewport3D, rig:Group,
  beforeDraw?:(scene:unknown,camera:unknown)=>void|(()=>void)
): {
  getController(index:0|1):Group
  getHand(index:0|1):Group
  getCamera():{quaternion:{x:number;y:number;z:number;w:number}}
  start(session:object,scale:number,space:object,direct?:boolean):[number,number]
  prepare(frame:object,space:object):boolean
  stop():void
  dispose():void
}
