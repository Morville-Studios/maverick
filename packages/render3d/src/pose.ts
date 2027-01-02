import { Euler, Quaternion, Vector3 } from 'three'
import type { Vec3 } from './scene.js'

import type { JointOffsets3D } from './pose-binding.js'
export * from './pose-binding.js'
import type {PoseSample3D} from './pose-sample.js'
export { bindLoadedMotion3D } from './clip-layers.js'

function requireValid(ok: unknown, message: string): asserts ok {
  if (!ok) throw new RangeError(message)
}

function vector(value: ArrayLike<number>): Vector3 {
  requireValid(value.length === 3 && Array.from(value).every(Number.isFinite), 'Invalid pose vector')
  return new Vector3(value[0], value[1], value[2])
}

function rotation(value?: ArrayLike<number> | null): Quaternion {
  if (value == null) return new Quaternion()
  requireValid(value.length === 4 && Array.from(value).every(Number.isFinite), 'Invalid pose quaternion')
  const q = new Quaternion(value[0], value[1], value[2], value[3])
  requireValid(q.lengthSq() > 1e-16 && Number.isFinite(q.lengthSq()), 'Invalid pose quaternion')
  return q.normalize()
}

function angles(q: Quaternion): Vec3 {
  const { x, y, z } = new Euler().setFromQuaternion(q, 'XYZ')
  return [x, y, z]
}

function weight(value: number): number {
  requireValid(Number.isFinite(value) && value >= 0 && value <= 1, 'Expected a weight from zero to one')
  return value
}

/** Interpolate in rotation space. When a mask is supplied unlisted joints retain their base rotations. */
export function layerPose3D(base: JointOffsets3D, layer: JointOffsets3D, amount: number,
  mask?: Readonly<Record<string, number>>, mode: 'override' | 'additive' = 'override'): JointOffsets3D {
  weight(amount)
  const result: Record<string, Vec3> = Object.assign(Object.create(null), base)
  for (const [name, value] of Object.entries(layer)) {
    const mix = amount * (mask ? weight(Object.hasOwn(mask, name) ? mask[name] : 0) : 1)
    if (!mix) continue
    const from = Object.hasOwn(base, name) ? base[name] : [0,0,0] as const
    vector(from); vector(value)
    const q = new Quaternion().setFromEuler(new Euler(...from))
    const offset = new Quaternion().setFromEuler(new Euler(...value))
    result[name] = angles(mode === 'additive' ? q.multiply(new Quaternion().slerp(offset, mix)) : q.slerp(offset, mix))
  }
  return result
}

/** Local additive rotation to point a joint-local axis at a world target, clamped to a cone. */
export function aimJoint3D(origin: Vec3, goal: Vec3, localAxis: Vec3, worldRotation: ArrayLike<number>,
  maxRadians = Math.PI): Vec3 {
  const q = rotation(worldRotation), axis = vector(localAxis)
  const direction = vector(goal).sub(vector(origin)).applyQuaternion(q.invert())
  requireValid(axis.lengthSq() > 0 && direction.lengthSq() > 0 && maxRadians >= 0 && maxRadians <= Math.PI, 'Invalid aim')
  const offset = new Quaternion().setFromUnitVectors(axis.normalize(), direction.normalize())
  return angles(new Quaternion().rotateTowards(offset, maxRadians))
}

/**
 * Solve a two-bone plant or reach in metres. Supply the animated world transforms
 * before these offsets. The pole is a world point toward the desired elbow or knee.
 * Returned angles post-multiply the sampled local rotations, like Actor3D.jointOffsets.
 */
export function solveLimb3D(input: {
  base: Vec3; middle: Vec3; end: Vec3; target: Vec3; pole: Vec3
  baseRotation: ArrayLike<number>; middleRotation: ArrayLike<number>
  /** Zero is straight. */
  bend?: readonly [number, number]
}): { baseOffset: Vec3; middleOffset: Vec3; middle: Vec3; end: Vec3; error: number } {
  const base = vector(input.base), middle = vector(input.middle), end = vector(input.end)
  const target = vector(input.target), pole = vector(input.pole).sub(base)
  const first = middle.clone().sub(base), second = end.clone().sub(middle)
  const a = first.length(), b = second.length()
  const [low, high] = input.bend ?? [0, Math.PI]
  requireValid(a > 1e-8 && b > 1e-8 && low >= 0 && low <= high && high <= Math.PI, 'Invalid limb or bend limits')
  const ray = target.clone().sub(base)
  const distance = ray.length()
  if (distance < 1e-10) ray.copy(first)
  ray.normalize()
  const reach = (bend: number) => Math.sqrt(Math.max(0, a*a + b*b + 2*a*b*Math.cos(bend)))
  const radius = Math.max(reach(high), Math.min(distance, reach(low)))
  pole.addScaledVector(ray, -pole.dot(ray))
  if (pole.lengthSq() < 1e-16) {
    pole.set(Math.abs(ray.x) < .9 ? 1 : 0, Math.abs(ray.x) < .9 ? 0 : 1, 0)
    pole.addScaledVector(ray, -pole.dot(ray))
  }
  const along = radius > 1e-10 ? (a*a - b*b + radius*radius) / (2*radius) : 0
  const elbow = base.clone().addScaledVector(ray, along).addScaledVector(pole.normalize(), Math.sqrt(Math.max(0, a*a - along*along)))
  const hand = base.clone().addScaledVector(ray, radius)
  const turn = new Quaternion().setFromUnitVectors(first.normalize(), elbow.clone().sub(base).normalize())
  const flex = new Quaternion().setFromUnitVectors(second.normalize().applyQuaternion(turn), hand.clone().sub(elbow).normalize())
  const baseWorld = rotation(input.baseRotation), middleWorld = turn.clone().multiply(rotation(input.middleRotation))
  const local = (world: Quaternion, delta: Quaternion) => angles(world.clone().invert().multiply(delta).multiply(world))
  return { baseOffset: local(baseWorld, turn), middleOffset: local(middleWorld, flex),
    middle: elbow.toArray(), end: hand.toArray(), error: hand.distanceTo(target) }
}

function turnedEnd(a:Quaternion,b:Quaternion,c:Quaternion,base:Vec3,middle:Vec3){
  const turn=(world:Quaternion,local:Vec3)=>world.clone().multiply(new Quaternion().setFromEuler(new Euler(...local))).multiply(world.clone().invert())
  return turn(a,base).multiply(turn(b,middle)).multiply(c)
}

export interface JointLimit3D {
  /** Neutral joint-local XYZW from the rig. */
  rest:readonly number[]
  /** Local long axis. Negate to reverse the sign of twist. */
  axis:Vec3
  /** Maximum swing from the neutral axis in radians, default pi. */
  swing?:number
  /** Signed twist interval in radians within [-pi, pi]. */
  twist?:readonly [number,number]
}

// Project the desired local frame, then return an additive correction.
function limitedDelta(pose:PoseSample3D,index:number,delta:Quaternion,limit:JointLimit3D){
  const local=rotation(pose.rotations.subarray(4*index,4*index+4))
  const desired=local.clone().multiply(delta)
  return local.invert().multiply(rotation(limitJointRotation3D(desired.toArray(),limit)))
}

/** Constrain a local XYZW orientation relative to an authored neutral frame.
 * At a perpendicular half turn the decomposition is singular. Use zero twist. */
export function limitJointRotation3D(local:ArrayLike<number>,limit:JointLimit3D):[number,number,number,number] {
  const axis=vector(limit.axis),rest=rotation(limit.rest)
  const swing=limit.swing??Math.PI,[low,high]=limit.twist??[-Math.PI,Math.PI]
  requireValid(local!=null&&axis.length()>1e-8&&Number.isFinite(axis.length())&&limit.rest!=null&&
    [swing,low,high].every(Number.isFinite)&&swing>=0&&swing<=Math.PI&&
    low>=-Math.PI&&low<=high&&high<=Math.PI,'Invalid swing or twist limit')
  axis.normalize()
  const q=rest.clone().invert().multiply(rotation(local))
  // Canonicalize q and -q, including exact half turns.
  if((q.w||q.x||q.y||q.z)<0)q.set(-q.x,-q.y,-q.z,-q.w)
  const projection=axis.x*q.x+axis.y*q.y+axis.z*q.z
  const twist=Math.hypot(projection,q.w)<1e-12?0:2*Math.atan2(projection,q.w)
  const axial=new Quaternion().setFromAxisAngle(axis,-twist)
  q.multiply(axial)
  const cone=new Quaternion()
  // At very small angles w can round to one even for a nonzero swing.
  // Keep the vector part when applying the cone instead of losing that arc.
  if(Math.abs(q.w)>=1-Number.EPSILON){
    const sine=Math.hypot(q.x,q.y,q.z)
    if(sine>0){
      const half=Math.min(swing/2,Math.atan2(sine,Math.abs(q.w)))
      const scale=(q.w<0?-1:1)*Math.sin(half)/sine
      cone.set(q.x*scale,q.y*scale,q.z*scale,Math.cos(half))
    }
  }else cone.rotateTowards(q,swing)
  return rest.multiply(cone).multiply(axial.setFromAxisAngle(axis,Math.max(low,Math.min(high,twist)))).normalize().toArray()
}

/** Solve one rigid two-bone chain against an already evaluated pose. The pole
 * is world-space. Position and optional XYZW orientation are relative to a
 * rigid reference when supplied. Offsets post-multiply the sampled rotations. */
export function constrainLimb3D(pose:PoseSample3D,input:{
  base:string; middle:string; end:string; pole:Vec3; target:Vec3
  orientation?:readonly number[]
  /** Apply after blending, even when the only target is position. */
  endLimit?:JointLimit3D
  reference?:{position:Vec3;rotation:readonly number[]}
  bend?:readonly [number,number]
  weight?:number
}):JointOffsets3D {
  const ids=[input.base,input.middle,input.end].map(name=>pose.joints.indexOf(name))
  requireValid(new Set(ids).size===3&&ids.every(i=>i>=0),'Invalid limb joints')
  const [base,middle,end]=ids.map(i=>vector(pose.worldMatrices.subarray(16*i+12,16*i+15)))
  const [a,b,c]=ids.map(i=>rotation(pose.worldRotations.subarray(4*i,4*i+4)))
  const amount=weight(input.weight??1)
  const target=vector(input.target)
  const orientation=input.orientation&&rotation(input.orientation)
  if(input.reference){
    const parent=rotation(input.reference.rotation)
    target.applyQuaternion(parent).add(vector(input.reference.position))
    orientation?.premultiply(parent)
  }
  if(!amount)return {}
  const limb=solveLimb3D({base:base.toArray(),middle:middle.toArray(),end:end.toArray(),
    target:target.toArray(),pole:input.pole,bend:input.bend,
    baseRotation:a.toArray(),middleRotation:b.toArray()})
  const blend=(offset:Vec3)=>amount===1?offset:angles(new Quaternion().slerp(new Quaternion().setFromEuler(new Euler(...offset)),amount))
  const first=blend(limb.baseOffset),second=blend(limb.middleOffset)
  const result:Record<string,Vec3>={[input.base]:first,[input.middle]:second}
  if(orientation||input.endLimit){
    let delta=orientation?turnedEnd(a,b,c,first,second).invert().multiply(c.slerp(orientation,amount)):new Quaternion()
    if(input.endLimit)delta=limitedDelta(pose,ids[2],delta,input.endLimit)
    result[input.end]=angles(delta)
  }
  return result
}

/** Use a terrain contact under the animated ankle. Return additive local rotations.
 * The sole normal defaults to local +Y. Replay the same pose with these offsets.
 * Supply a world-space pole in front of the knee and an unmodified pose sample.
 * error is reach error in metres to the blended target. alignmentError is the
 * remaining sole-to-ground angle in radians. Inspect both before claiming support. */
export function plantFoot3D(pose:PoseSample3D, options:{
  hip:string; knee:string; ankle:string; pole:Vec3
  contact:Vec3; normal:Vec3; soleAxis?:Vec3; clearance?:number
  weight?:number; bend?:readonly [number,number]; endLimit?:JointLimit3D
}):{ jointOffsets:JointOffsets3D; end:Vec3; error:number; alignmentError:number }{
  const {hip,knee,ankle,contact,pole,bend,clearance=0}=options
  const names=[hip,knee,ankle],ids=names.map(name=>pose.joints.indexOf(name))
  requireValid(new Set(ids).size===3&&ids.every(i=>i>=0),'Invalid foot chain')
  const up=vector(options.normal),sole=vector(options.soleAxis??[0,1,0])
  requireValid(up.lengthSq()>0&&sole.lengthSq()>0&&Number.isFinite(clearance)&&clearance>=0,'Invalid foot contact')
  const [base,middle,end]=ids.map(i=>vector(pose.worldMatrices.subarray(16*i+12,16*i+15)))
  const [a,b,c]=ids.map(i=>rotation(pose.worldRotations.subarray(4*i,4*i+4)))
  const mix=weight(options.weight??1)
  if(!mix)return {jointOffsets:{},end:end.toArray(),error:0,alignmentError:sole.applyQuaternion(c).angleTo(up)}
  const target=end.clone().lerp(vector(contact).addScaledVector(up.normalize(),clearance),mix)
  const limb=solveLimb3D({
    base:base.toArray(),middle:middle.toArray(),end:end.toArray(),
    target:target.toArray(),baseRotation:a.toArray(),middleRotation:b.toArray(),pole,bend
  })
  // Cancel both parent turns before aligning the sole. Preserve the original twist.
  const adjusted=turnedEnd(a,b,c,limb.baseOffset,limb.middleOffset)
  const align=new Quaternion().setFromUnitVectors(sole.clone().normalize().applyQuaternion(c),up)
  const goal=new Quaternion().slerp(align,mix).multiply(c)
  const delta=adjusted.clone().invert().multiply(goal)
  const local=options.endLimit?limitedDelta(pose,ids[2],delta,options.endLimit):delta
  const alignmentError=sole.applyQuaternion(adjusted.multiply(local)).angleTo(up)
  return {jointOffsets:{[hip]:limb.baseOffset,[knee]:limb.middleOffset,[ankle]:angles(local)},end:limb.end,
    error:limb.error,alignmentError}
}
