import type { CharacterObstacle3D } from './character.js'

export type Position = { x: number; y: number; z: number }
type Box = { low: number[]; high: number[] }

export function budget(n: number): number {
  if (!Number.isSafeInteger(n) || n < 1 || n > 250000) throw new RangeError('Invalid planning budget')
  return n
}

// Expand obstacles by the upright actor's horizontal half-extent and height.
// The actor's feet follow the segment. Exact contact with a face is permitted.
export function expand(boxes: readonly CharacterObstacle3D[], radius: number, height: number): Box[] {
  return boxes.map(({ min, max }) => {
    if (min.length !== 3 || max.length !== 3 || !min.every(Number.isFinite) ||
        !max.every(Number.isFinite) || !min.every((value, i) => value < max[i]))
      throw new RangeError('Invalid terrain obstacle')
    return { low: [min[0]-radius, min[1]-height, min[2]-radius], high: [max[0]+radius, max[1], max[2]+radius] }
  })
}

export function clear(a: Position, b: Position, boxes: readonly Box[]): boolean {
  if (!boxes.length) return true
  const point = [a.x, a.y, a.z], delta = [b.x-a.x, b.y-a.y, b.z-a.z]
  return boxes.every(({low, high}) => {
    let enter = 0, exit = 1
    for (let i = 0; i < 3; i++) {
      if (delta[i] === 0) {
        if (point[i] <= low[i] || point[i] >= high[i]) return true
        continue
      }
      const t0 = (low[i] - point[i]) / delta[i], t1 = (high[i] - point[i]) / delta[i]
      enter = Math.max(enter, Math.min(t0, t1))
      exit = Math.min(exit, Math.max(t0, t1))
      if (enter >= exit) return true
    }
    return false
  })
}

/** Shared deterministic, incremental minimum-hop search. */
export function* route<P>(start:string,goal:string,nodesPerStep:number,point:(id:string)=>P,
  neighbours:(id:string)=>readonly string[],allowed:(from:string,to:string)=>boolean):Generator<void,P[],void>{
  const queue = [start], previous = new Map([[start,start]])
  let used = 0
  for (let head=0; head<queue.length; head++) {
    if (used === nodesPerStep) { used=0; yield }
    used++
    const current = queue[head]
    if (current === goal) {
      const path: P[] = []
      for (let at=goal;; at=previous.get(at)!) {
        if (used === nodesPerStep) { used=0; yield }
        used++
        path.push(point(at))
        if (at === start) return path.reverse()
      }
    }
    for (const next of neighbours(current)) {
      if (previous.has(next) || !allowed(current,next)) continue
      previous.set(next,current)
      queue.push(next)
    }
  }
  return []
}
