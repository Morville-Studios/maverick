import type { Motion, Vec3 } from './scene.js'

/** A static or host-supplied moving obstacle, in world-space metres. */
export interface CharacterObstacle3D { min: Vec3; max: Vec3 }
export interface CharacterControllerOptions3D {
  position?: Vec3
  radius?: number
  height?: number
  walkSpeed?: number
  runSpeed?: number
  gravity?: number
  jumpSpeed?: number
}
export interface CharacterInput3D { x?: number; z?: number; run?: boolean; jump?: boolean }
export interface CharacterState3D {
  x: number; y: number; z: number; velocityY: number; heading: number
  grounded: boolean; moving: boolean; running: boolean; distance: number
}

const epsilon = 1e-7
/** Swept, upright AABB character. Position is the bottom centre, +Y is up.
 * Obstacles are axis-aligned boxes. Each fixed update can supply updated boxes.
 * It does not simulate slopes, rotating bodies, pushing, or a full rigid-body world.
 */
export class CharacterController3D {
  readonly state: CharacterState3D
  readonly radius: number
  readonly height: number
  readonly walkSpeed: number
  readonly runSpeed: number
  readonly gravity: number
  readonly jumpSpeed: number
  private jumpHeld = false
  /** @internal Room restores the edge latch independently of ground contact. */
  get roomJumpHeld() { return this.jumpHeld }
  /** @internal */
  set roomJumpHeld(held: boolean) { this.jumpHeld = held }
  constructor(options: CharacterControllerOptions3D = {}) {
    const { position = [0, 0, 0], radius = .25, height = 1.8, walkSpeed = 2.15,
      runSpeed = 4, gravity = 18, jumpSpeed = 6 } = options
    if (position.length !== 3 || !position.every(Number.isFinite) ||
      ![radius, height, walkSpeed, runSpeed, gravity, jumpSpeed].every(n => Number.isFinite(n) && n > 0))
      throw new RangeError('Invalid character controller options')
    this.radius = radius; this.height = height; this.walkSpeed = walkSpeed; this.runSpeed = runSpeed
    this.gravity = gravity; this.jumpSpeed = jumpSpeed
    this.state = { x: position[0], y: position[1], z: position[2], velocityY: 0, heading: Math.PI,
      grounded: false, moving: false, running: false, distance: 0 }
  }
  /** Advance by seconds; jump is edge-triggered and requires ground contact. */
  step(dt: number, input: CharacterInput3D, obstacles: readonly CharacterObstacle3D[]): CharacterState3D {
    if (!Number.isFinite(dt) || dt < 0 || dt > .25) throw new RangeError('Character step must be between 0 and 0.25 seconds')
    const x = input.x ?? 0, z = input.z ?? 0
    if (![x,z].every(Number.isFinite)) throw new RangeError('Invalid character input')
    for (const box of obstacles) {
      if (box.min.length !== 3 || box.max.length !== 3 || !box.min.every(Number.isFinite) ||
        !box.max.every(Number.isFinite) || !box.min.every((n, i) => n < box.max[i]))
        throw new RangeError('Invalid character obstacle')
    }
    const state = this.state, length = Math.hypot(x,z), scale = length > 1 ? 1 / length : 1
    const speed = input.run ? this.runSpeed : this.walkSpeed
    if (input.jump && !this.jumpHeld && state.grounded) { state.velocityY = this.jumpSpeed; state.grounded = false }
    this.jumpHeld = Boolean(input.jump)
    const oldX = state.x, oldZ = state.z
    if (length > epsilon) state.heading = Math.atan2(x,z)
    let remaining = dt
    while (remaining > epsilon) {
      const step = Math.min(remaining, 1 / 120); remaining -= step
      state.velocityY -= this.gravity * step
      state.grounded = false
      this.integrate(step, x * scale * speed * step, z * scale * speed * step, obstacles)
    }
    const travelled = Math.hypot(state.x-oldX,state.z-oldZ)
    state.moving = travelled > epsilon; state.running = state.moving && Boolean(input.run); state.distance += travelled
    return state
  }

  protected integrate(step: number, x: number, z: number, obstacles: readonly CharacterObstacle3D[]): void {
    this.sweep([x, this.state.velocityY * step, z], obstacles, this.height)
  }

  /** Resolve an upright displacement with the same wall sliding as normal walking. */
  protected sweep(delta: number[], obstacles: readonly CharacterObstacle3D[], height: number): void {
    const state = this.state
    for (let pass = 0; pass < 4 && delta.some(n => Math.abs(n) > epsilon); pass++) {
      const point = [state.x, state.y, state.z]
      let best = 1, normal = -1
      for (const box of obstacles) {
        const low = [box.min[0]-this.radius, box.min[1]-height, box.min[2]-this.radius]
        const high = [box.max[0]+this.radius, box.max[1], box.max[2]+this.radius]
        let enter = -Infinity, exit = Infinity, axis = -1
        for (let i = 0; i < 3; i++) {
          if (Math.abs(delta[i]) < epsilon) {
            if (point[i] <= low[i]+epsilon || point[i] >= high[i]-epsilon) { enter = Infinity; break }
            continue
          }
          const a = (low[i]-point[i])/delta[i], b = (high[i]-point[i])/delta[i]
          const near = Math.min(a,b), far = Math.max(a,b)
          if (near > enter) { enter = near; axis = i }
          exit = Math.min(exit,far)
        }
        if (axis >= 0 && enter >= -epsilon && enter <= exit && exit >= 0 && enter < best) {
          best = Math.max(0,enter); normal = axis
        }
      }
      state.x += delta[0]*best; state.y += delta[1]*best; state.z += delta[2]*best
      if (normal < 0) break
      if (normal === 1) { if (delta[1] < 0) state.grounded = true; state.velocityY = 0 }
      delta = delta.map((n,i) => i === normal ? 0 : n*(1-best))
    }
  }
}

export interface CharacterAnimationClips3D { idle: string; walk: string; run: string; jump: string }
/** Host-clocked transitions for a controller. Each state uses a named asset clip. */
export class CharacterAnimator3D {
  private current: keyof CharacterAnimationClips3D = 'idle'
  private times: Record<keyof CharacterAnimationClips3D, number> = { idle: 0, walk: 0, run: 0, jump: 0 }
  private weights: Record<keyof CharacterAnimationClips3D, number> = { idle: 1, walk: 0, run: 0, jump: 0 }
  private start = { ...this.weights }
  private elapsed = 0
  constructor(readonly clips: CharacterAnimationClips3D, readonly fadeSeconds = .16) {
    if (!Object.values(clips).every(Boolean) || new Set(Object.values(clips)).size !== 4 ||
      !Number.isFinite(fadeSeconds) || fadeSeconds <= 0) throw new RangeError('Invalid character animation configuration')
  }
  step(dt: number, state: Pick<CharacterState3D, 'grounded'|'moving'|'running'>): { motions: (Motion & { weight: number })[] } {
    if (!Number.isFinite(dt) || dt < 0) throw new RangeError('Invalid animation step')
    const next = !state.grounded ? 'jump' : state.running ? 'run' : state.moving ? 'walk' : 'idle'
    if (next !== this.current) {
      this.start = { ...this.weights }; this.current = next; this.elapsed = 0
      if (next === 'jump') this.times.jump = 0
    }
    this.elapsed += dt
    const fraction = Math.min(1, this.elapsed / this.fadeSeconds)
    const names = Object.keys(this.clips) as (keyof CharacterAnimationClips3D)[]
    for (const name of names) {
      this.weights[name] = this.start[name] * (1-fraction) + (name === this.current ? fraction : 0)
      if (this.weights[name] > 0) this.times[name] += dt
    }
    return { motions: names.filter(name => this.weights[name] > 0).map(name => ({
      clip: this.clips[name], seconds: this.times[name], loop: name !== 'jump', weight: this.weights[name]
    })) }
  }
}

/** Character positions in metres. Heading zero faces +Z, positive angles turn toward +X. */
export interface CharacterPosition3D { x: number; y?: number; z: number }

/** Yaw in radians toward another character, retaining the old heading at coincident positions. */
export function headingTo3D(from: CharacterPosition3D & { heading: number }, to: CharacterPosition3D): number {
  const dx = to.x - from.x, dz = to.z - from.z
  return Math.hypot(dx, dz) <= epsilon ? from.heading : Math.atan2(dx, dz)
}

/** Test range, horizontal field of view (full angle in radians) and a clear segment.
 * Bounds touching the sight line block it. Exclude both participants from obstacles.
 * Pass eye positions for eye-level visibility or waist positions for interaction reach.
 */
export function canSeeCharacter3D(
  from: CharacterPosition3D & { heading: number }, to: CharacterPosition3D,
  range: number, fieldOfView: number, obstacles: readonly CharacterObstacle3D[] = []
): boolean {
  const origin = [from.x, from.y ?? 0, from.z]
  const delta = [to.x - from.x, (to.y ?? 0) - origin[1], to.z - from.z]
  if (![...origin, ...delta, from.heading, range, fieldOfView].every(Number.isFinite) ||
      range < 0 || fieldOfView < 0 || fieldOfView > 2 * Math.PI) throw new RangeError('Invalid character sight query')
  const planar = Math.hypot(delta[0], delta[2])
  if (planar <= epsilon || Math.hypot(planar, delta[1]) > range) return false
  const forward = delta[0] * Math.sin(from.heading) + delta[2] * Math.cos(from.heading)
  if (forward / planar < Math.cos(fieldOfView / 2) - Number.EPSILON * 4) return false
  return !blockedSegment(origin,delta,obstacles)
}

export function obstructed3D(from:CharacterPosition3D,to:CharacterPosition3D,obstacles:readonly CharacterObstacle3D[]){
  const origin=[from.x,from.y??0,from.z]
  const delta=[to.x-from.x,(to.y??0)-origin[1],to.z-from.z]
  if(![...origin,...delta].every(Number.isFinite))throw RangeError('Invalid obstruction query')
  return blockedSegment(origin,delta,obstacles)
}

function blockedSegment(origin:number[],delta:number[],obstacles:readonly CharacterObstacle3D[]){
  return obstacles.some(({min, max}) => {
    let near = 0, far = 1
    for (let axis = 0; axis < 3; axis++) {
      const d = delta[axis], start = origin[axis]
      if (d === 0) {
        if (start < min[axis] || start > max[axis]) return false
        continue
      }
      const a = (min[axis] - start) / d, b = (max[axis] - start) / d
      near = Math.max(near, Math.min(a, b))
      far = Math.min(far, Math.max(a, b))
      if (near > far) return false
    }
    return true
  })
}
