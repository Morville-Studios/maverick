import {Euler,Matrix3,Matrix4,Quaternion,Vector3} from 'three'
import {vector,zero} from './rig-math.js'
import type {Vec3} from './scene.js'

/** Metres, XYZ Euler radians and signed per-axis scale. */
export interface SpatialTransform3D {
  position?:readonly number[]
  rotation?:readonly number[]
  scale?:readonly number[]
}

/** Snapshot a local frame. Vectors include signed scale and never translate.
 * Orientation describes rotation only. Mirroring stays in the scale. */
export function transformSpace3D({position=zero,rotation=zero,scale=[1,1,1]}:SpatialTransform3D){
  const factors=vector(scale)
  if(factors.some(s=>Math.abs(s)<1e-7))throw RangeError('Expected nonsingular scale')
  const q=new Quaternion().setFromEuler(new Euler(...vector(rotation)))
  const forward=new Matrix4().compose(new Vector3(...vector(position)),q,new Vector3(...factors))
  const inverse=forward.clone().invert()
  // transformDirection would normalize, losing length under scaled supports.
  const linear=new Matrix3().setFromMatrix4(forward)
  const back=new Matrix3().setFromMatrix4(inverse)
  const input=(value:readonly number[])=>new Vector3(...vector(value))
  return {
    orientation:q.toArray() as [number,number,number,number],
    point:(value:readonly number[]):Vec3=>input(value).applyMatrix4(forward).toArray(),
    vector:(value:readonly number[]):Vec3=>input(value).applyMatrix3(linear).toArray(),
    inversePoint:(value:readonly number[]):Vec3=>input(value).applyMatrix4(inverse).toArray(),
    inverseVector:(value:readonly number[]):Vec3=>input(value).applyMatrix3(back).toArray()
  }
}
