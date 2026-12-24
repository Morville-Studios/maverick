import {add,mul,sub,zero} from './rig-math.js'
import type {Vec3} from './scene.js'

function requireValid(ok:unknown,message:string): asserts ok {
  if(!ok)throw new RangeError(message)
}

/** A clip cursor is the only writer of travel and events. Frame seeks are pure. */
export function motionClock(duration:number,looping:boolean,events:readonly {time:number;name:string}[]|undefined,
  position?: (seconds:number)=>Vec3) {
  const start = position?.(0) ?? zero
  const displacement = position ? sub(position(duration),start) : zero
  const markers = (events ?? []).map(({ time, name }) => {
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
    return position ? add(sub(position(local),start),mul(displacement,cycle)) : zero
  }

  return {
    split,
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
