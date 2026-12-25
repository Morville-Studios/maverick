import type {Vec3} from './scene.js'
import type {Q} from './rig-math.js'
import type {BoundShape3D} from './rig-runtime.js'
import type {SweepVolume3D,WorldHit3D} from './world-query.js'

/** Immutable geometry prepared by convexGeometry3D or compoundGeometry3D.
 * Positions are centre-of-mass poses. The solver expands parts only for narrow phase. */
export interface SolidGeometry3D {
  readonly kind:'convex'|'compound'
  readonly radius:number
  readonly count:number
  part(parent:BoundShape3D,index:number):SolidPart
  response(rotation:Q,torque:Vec3):Vec3
  cast(position:Vec3,rotation:Q,from:Vec3,to:Vec3,volume?:SweepVolume3D):Omit<WorldHit3D,'id'>|undefined
}
export interface SolidPart extends BoundShape3D {
  hull?:HullFeatures
}
export interface Projection {
  radius:number
  axes:Vec3[]
  vertices:Vec3[]
  edges:Vec3[]
  project?:(a:Projection,b:Projection)=>{normal:Vec3;gap:number}
}
export interface HullFeatures extends Projection {
  support:(direction:Vec3,target:Vec3)=>Vec3
}
