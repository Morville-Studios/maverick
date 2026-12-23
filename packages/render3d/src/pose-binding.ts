import type { LocalPose3D, Vec3 } from './scene.js'
import { add, clamp, compose, identity, inverse, mul, rotate, sub, zero, type Q } from './rig-math.js'

export type { LocalPose3D } from './scene.js'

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

function vector(value: ArrayLike<number>): Vec3 {
  requireValid(value.length === 3 && Array.from(value).every(Number.isFinite), 'Invalid pose vector')
  return [value[0],value[1],value[2]]
}

function rotation(value?: ArrayLike<number> | null): Q {
  if (value == null) return identity
  requireValid(value.length === 4 && Array.from(value).every(Number.isFinite), 'Invalid pose quaternion')
  const [x,y,z,w] = Array.from(value)
  const squared = x*x+y*y+z*z+w*w
  requireValid(squared > 1e-16 && Number.isFinite(squared), 'Invalid pose quaternion')
  const scale = 1/Math.sqrt(squared)
  return [x*scale,y*scale,z*scale,w*scale]
}

// Follow the shorter arc even when adjacent keys use opposite quaternion signs.
function interpolate(a: Q, b: Q, t: number): Q {
  if (t === 0) return a
  if (t === 1) return b
  const dot = a[3]*b[3]+a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
  const cosine = Math.abs(dot), sign = dot < 0 ? -1 : 1
  if (cosine >= 1) return a
  const squared = 1-cosine*cosine
  let left = 1-t, right = t
  if (squared > Number.EPSILON) {
    const sine = Math.sqrt(squared), angle = Math.atan2(sine,cosine)
    left = Math.sin(left*angle)/sine
    right = Math.sin(right*angle)/sine
  }
  const mix = (i:number)=>a[i]*left+sign*b[i]*right
  const q:Q = [mix(0),mix(1),mix(2),mix(3)]
  return squared <= Number.EPSILON ? rotation(q) : q
}

// XYZ Euler compatibility for sample(). sampleInto() keeps quaternion output.
function angles([x,y,z,w]:Q):Vec3 {
  const m13 = 2*(x*z+y*w), pitch = Math.asin(clamp(m13,-1,1))
  return Math.abs(m13)<0.9999999
    ? [Math.atan2(-2*(y*z-x*w),1-2*(x*x+y*y)),pitch,Math.atan2(-2*(x*y-z*w),1-2*(y*y+z*z))]
    : [Math.atan2(2*(y*z+x*w),1-2*(x*x+z*z)),pitch,0]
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
      const rot = compose(compose(basis,rotation(key.rot)),inverse(basis))
      const pos = key.pos ? mul(rotate(basis,vector(key.pos)),stride) : zero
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
      return { rot: interpolate(left.rot,right.rot,t), pos: add(left.pos,mul(sub(right.pos,left.pos),t)) }
    }
    return { name, target: joint.target, at }
  })
  const motion = tracks.find(track => track.name === root)
  requireValid(root === undefined || motion, 'Root translation requires a bound joint')
  const start = motion?.at(0).pos ?? zero
  const displacement = motion ? sub(motion.at(duration).pos,start) : zero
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
    return motion ? add(sub(motion.at(local).pos,start),mul(displacement,cycle)) : zero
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
        result.rotations.set(rot,i*4)
        result.translations.set(extractRoot&&tracks[i]===motion ? zero : pos,i*3)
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
          const delta = sub(rootAt(seconds),rootAt(current))
          current = seconds
          return { delta, events }
        }
      }
    }
  }
}

/** Compile two named local-offset layouts. Missing offsets are neutral.
 * Sample both clocks independently before blending. No travel or events advance here. */
export function bindPoseBlend3D(joints: readonly string[], from: readonly string[], to: readonly string[],
  mask?: Readonly<Record<string, number>>) {
  const order = Object.freeze([...joints]), known = new Set(order)
  requireValid(order.length && known.size === order.length && order.every(n => typeof n === 'string' && n.trim()),
    'Expected unique named joints')
  const weight = (n:number) => Number.isFinite(n) && n >= 0 && n <= 1
  if (mask) for (const [name, value] of Object.entries(mask))
    requireValid(known.has(name) && weight(value), 'Invalid joint mask')
  const weights = order.map(n => mask ? Object.hasOwn(mask,n) ? mask[n] : 0 : 1)
  function layout(names: readonly string[]) {
    const copy = [...names]
    requireValid(new Set(copy).size === copy.length && copy.every(n => known.has(n)), 'Invalid pose layout')
    return { indices: order.map(n => copy.indexOf(n)), names: copy }
  }
  const left = layout(from), right = layout(to)
  function check(p:LocalPose3D, names:readonly string[], input=true) {
    const { rotations:q, translations:v } = p
    requireValid(p.joints.length === names.length && names.every((n,i) => p.joints[i] === n) &&
      q instanceof Float32Array && q.length === 4*names.length &&
      v instanceof Float32Array && v.length === 3*names.length, 'Invalid pose layout')
    if (!input) return
    requireValid(v.every(Number.isFinite), 'Invalid translation')
    for (let i=0; i<q.length; i+=4)
      requireValid(Math.abs(Math.hypot(q[i],q[i+1],q[i+2],q[i+3])-1) < 1e-5, 'Expected unit quaternion')
  }
  function read(q:Float32Array, i:number):Q {
    const k = 4*i
    return i < 0 ? identity : [q[k],q[k+1],q[k+2],q[k+3]]
  }
  const overlaps = (a:Float32Array,b:Float32Array) => a.buffer === b.buffer &&
    a.byteOffset < b.byteOffset+b.byteLength && b.byteOffset < a.byteOffset+a.byteLength
  return {
    blendInto(a:LocalPose3D, b:LocalPose3D, amount:number, into?:LocalPose3D):LocalPose3D {
      requireValid(weight(amount), 'Invalid blend weight')
      check(a,left.names)
      check(b,right.names)
      const result = into ?? {joints:order, translations:new Float32Array(3*order.length),
        rotations:new Float32Array(4*order.length)}
      check(result,order,false)
      const {translations,rotations} = result
      requireValid(!overlaps(translations,rotations) &&
        [a.translations,a.rotations,b.translations,b.rotations].every(v =>
          !overlaps(v,translations) && !overlaps(v,rotations)), 'Overlapping pose output')
      for (let i=0; i<order.length; i++) {
        const l=left.indices[i], r=right.indices[i], t=amount*weights[i]
        const x=read(a.rotations,l), y=read(b.rotations,r)
        rotations.set(t===0 ? x : t===1 ? y : interpolate(rotation(x),rotation(y),t),4*i)
        for (let j=0; j<3; j++)
          translations[3*i+j]=(l<0 ? 0 : a.translations[3*l+j])*(1-t)+(r<0 ? 0 : b.translations[3*r+j])*t
      }
      return result
    }
  }
}
