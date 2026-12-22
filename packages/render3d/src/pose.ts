import { Euler, Quaternion, Vector3 } from 'three'
import type { LocalPose3D, Vec3 } from './scene.js'

/** Normalized Avatarium local offsets. Time in seconds, rotations in XYZW order. */
export interface PoseClip3D {
  duration: number
  loop?: boolean
  linear?: boolean
  tracks: Readonly<Record<string, readonly {
    time: number
    rot?: ArrayLike<number> | null
    pos?: ArrayLike<number> | null
  }[]>>
  /** Joint whose local translation is extracted for the host controller. */
  root?: string
  events?: readonly { time: number; name: string }[]
}

export interface PoseBinding3D {
  /** Source joint to target name and source-to-target local basis. Omitted joints are masked. */
  joints: Readonly<Record<string, { target: string; basis?: ArrayLike<number> }>>
  /** Target stride divided by source stride. */
  stride?: number
}

export type JointOffsets3D = Readonly<Record<string, Vec3>>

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

/** Compile immutable rotation keys once. All cameras may sample the same frame without advancing events. */
export function bindPose3D(clip: PoseClip3D, binding: PoseBinding3D) {
  const { duration, root } = clip
  const looping = clip.loop !== false, linear = !!clip.linear, stride = binding.stride ?? 1
  requireValid(Number.isFinite(duration) && duration > 0 && Number.isFinite(stride) && stride > 0, 'Invalid duration or stride')
  const names = new Set<string>()
  const tracks = Object.entries(binding.joints).map(([name, joint]) => {
    requireValid(name && Object.hasOwn(clip.tracks, name) && clip.tracks[name].length, 'Missing track ' + name)
    requireValid(joint.target && !names.has(joint.target), 'Duplicate or empty target joint')
    names.add(joint.target)
    const basis = rotation(joint.basis)
    let prior = -1
    const keys = clip.tracks[name].map(key => {
      // Exporters multiply the frame interval before division. The final sample
      // may exceed duration by one floating-point rounding unit.
      const time = Math.abs(key.time - duration) <= 4 * Number.EPSILON * duration ? duration : key.time
      requireValid(Number.isFinite(time) && time >= 0 && time <= duration && time > prior, 'Invalid key times')
      prior = time
      const rot = basis.clone().multiply(rotation(key.rot)).multiply(basis.clone().invert())
      const pos = key.pos ? vector(key.pos).applyQuaternion(basis).multiplyScalar(stride) : new Vector3()
      return { time, rot, pos }
    })
    function at(seconds: number) {
      let lo = 0, hi = keys.length - 1
      while (lo < hi) {
        const mid = (lo + hi) >>> 1
        if (keys[mid].time < seconds) lo = mid + 1
        else hi = mid
      }
      const right = keys[lo], left = keys[Math.max(0, lo - 1)]
      let t = right === left ? 0 : Math.min(1, (seconds - left.time) / (right.time - left.time))
      if (!linear) t = t * t * (3 - 2 * t)
      return { rot: left.rot.clone().slerp(right.rot, t), pos: left.pos.clone().lerp(right.pos, t) }
    }
    return { name, target: joint.target, at }
  })
  const motion = tracks.find(track => track.name === root)
  requireValid(root === undefined || motion, 'Root translation requires a bound joint')
  const start = motion?.at(0).pos ?? new Vector3()
  const displacement = motion?.at(duration).pos.sub(start) ?? new Vector3()
  const markers = (clip.events ?? []).map(({ time, name }) => {
    requireValid(name && Number.isFinite(time) && time >= 0 && time <= duration, 'Invalid pose event')
    return { time, name }
  }).sort((a,b) => a.time - b.time)

  function split(seconds: number) {
    requireValid(Number.isFinite(seconds) && seconds >= 0, 'Invalid pose time')
    const ratio = seconds / duration
    const snapped = Math.abs(ratio - Math.round(ratio)) <= 4 * Number.EPSILON * ratio
    const cycle = looping ? (snapped ? Math.round(ratio) : Math.floor(ratio)) : 0
    requireValid(Number.isSafeInteger(cycle), 'Too many animation cycles')
    return { cycle, local: looping ? (snapped ? 0 : seconds - cycle * duration) : Math.min(duration, seconds) }
  }
  function rootAt(seconds: number) {
    const { cycle, local } = split(seconds)
    return motion ? motion.at(local).pos.sub(start).addScaledVector(displacement, cycle) : new Vector3()
  }

  return {
    /** Rotation and translation offsets in target binding order. Extracted
     * root translation defaults to zero so a cursor can move the actor once.
     * Pass false for extractRoot when the clip alone owns local travel. */
    sampleInto(seconds:number, into?:LocalPose3D, extractRoot=true):LocalPose3D {
      const {local}=split(seconds)
      const n=tracks.length
      const result=into??{joints:Object.freeze(tracks.map(t=>t.target)),
        rotations:new Float32Array(4*n),translations:new Float32Array(3*n)}
      requireValid(result.joints.length===n && result.joints.every((name,i)=>name===tracks[i].target) &&
        result.rotations instanceof Float32Array && result.rotations.length===4*n &&
        result.translations instanceof Float32Array && result.translations.length===3*n,'Invalid pose output binding')
      for(let i=0;i<n;i++){
        const {rot,pos}=tracks[i].at(local)
        rot.toArray(result.rotations,i*4)
        if(extractRoot&&tracks[i]===motion)pos.set(0,0,0)
        pos.toArray(result.translations,i*3)
      }
      return result
    },
    sample(seconds: number): JointOffsets3D {
      const { local } = split(seconds)
      return Object.fromEntries(tracks.map(track => [track.target, angles(track.at(local).rot)]))
    },
    /** One cursor per actor. Seek resets the origin. Advance emits events in (previous, next]. */
    cursor(initialSeconds = 0) {
      split(initialSeconds)
      let current = initialSeconds
      return {
        seek(seconds: number) { split(seconds); current = seconds },
        advance(seconds: number): { delta: Vec3; events: { name: string; seconds: number }[] } {
          requireValid(seconds >= current, 'Use seek to rewind a pose')
          const first = split(current), last = split(seconds)
          const events: { name: string; seconds: number }[] = []
          if (markers.length) {
            requireValid((last.cycle - first.cycle + 1) * markers.length <= 65536, 'Advance in smaller event batches')
            for (let i = first.cycle; i <= last.cycle; i++) for (const marker of markers) {
              const at = i * duration + marker.time
              const after = at - current > 4 * Number.EPSILON * Math.max(current, at)
              if (after && at - seconds <= 4 * Number.EPSILON * seconds) events.push({ name: marker.name, seconds: at })
            }
          }
          const delta = rootAt(seconds).sub(rootAt(current)).toArray()
          current = seconds
          return { delta, events }
        }
      }
    }
  }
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
