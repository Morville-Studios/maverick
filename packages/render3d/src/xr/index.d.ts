import type {Viewport3D} from '../index.js'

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
