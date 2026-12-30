import type { CharacterObstacle3D } from './character.js'
import type { NavigationPoint3D } from './navigation.js'

/** Cell coordinates are integers. Height and all world-space distances use metres. */
export interface TerrainCell3D {
  id: string
  level: string
  col: number
  row: number
  y: number
  /** Ceiling depth below this surface in metres. Defaults to zero. */
  thickness?: number
}
export interface TerrainWaypoint3D extends NavigationPoint3D {
  readonly id: string
  readonly y: number
}
export interface TerrainOptions3D {
  cells: readonly TerrainCell3D[]
  /** Explicit stairs or ramps between cardinal neighbours on different levels. */
  links?: readonly { from: string; to: string; oneWay?: boolean }[]
  obstacles?: readonly CharacterObstacle3D[]
  origin?: NavigationPoint3D
  cellSize: number
  radius: number
  height: number
  maxStep: number
  maxSlopeRadians: number
}

import {budget,expand,clear,route,type Position} from './navigation-search.js'

/**
 * Sparse cardinal terrain graph. Holes have no cell. A level never implicitly
 * connects to a different level. A cell directly overhead limits headroom.
 * A character fits within a cell and walks straight between neighbouring centres.
 */
export class TerrainGrid3D {
  private readonly points = new Map<string, TerrainWaypoint3D>()
  private readonly edges = new Map<string, string[]>()
  private readonly blocked = new Set<string>()
  private readonly radius: number
  private readonly height: number

  constructor(options: TerrainOptions3D) {
    const { cells, links = [], origin = {x:0,z:0}, cellSize, radius, height, maxStep, maxSlopeRadians } = options
    if (![cellSize, radius, height, maxStep, maxSlopeRadians, origin.x, origin.z].every(Number.isFinite) ||
        radius <= 0 || radius*2 > cellSize || height <= 0 || maxStep < 0 ||
        maxSlopeRadians < 0 || maxSlopeRadians >= Math.PI/2 || !cells.length || cells.length > 250000)
      throw new RangeError('Invalid terrain options')
    this.radius = radius
    this.height = height
    const boxes = expand(options.obstacles ?? [], radius, height)
    const index = new Map<string, string>()
    const column = new Map<string, TerrainCell3D[]>()
    const key = (x: number, z: number, level: string) => x + ',' + z + ':' + level
    for (const cell of cells) {
      const { id, level, col, row, y } = cell
      const address = key(col,row,level)
      const x = origin.x + (col+.5)*cellSize, z = origin.z + (row+.5)*cellSize
      if (typeof id !== 'string' || !id || typeof level !== 'string' || !level ||
          !Number.isFinite(cell.thickness??0)||(cell.thickness??0)<0||
          this.points.has(id) || index.has(address) || ![x,y,z].every(Number.isFinite) ||
          !Number.isSafeInteger(col) || !Number.isSafeInteger(row))
        throw new RangeError('Invalid or duplicate terrain cell')
      index.set(address,id)
      const stack = key(col,row,'')
      if (!column.has(stack)) column.set(stack,[])
      column.get(stack)!.push(cell)
      const point = Object.freeze({id,x,y,z})
      this.points.set(id,point)
      this.edges.set(id,[])
      if (!clear(point,point,boxes)) this.blocked.add(id)
    }
    const headroom = new Map<string,number>()
    for (const layers of column.values()) {
      layers.sort((a,b) => a.y-b.y)
      for (let i=1; i<layers.length; i++) {
        const gap = layers[i].y-layers[i-1].y-(layers[i].thickness??0)
        if (gap<=0) throw new RangeError('Overlapping terrain surfaces')
        headroom.set(layers[i-1].id,gap-height)
        if (gap+1e-9 < height) this.blocked.add(layers[i-1].id)
      }
    }
    const connect = (from: string, to: string) => {
      if (this.blocked.has(from) || this.blocked.has(to)) return
      const a = this.point(from), b = this.point(to)
      const rise = Math.abs(a.y-b.y)
      if (rise > maxStep+1e-9 && Math.atan2(rise,cellSize) > maxSlopeRadians+1e-9) return
      // An ascending walker remains under the lower cell's ceiling until
      // its trailing side clears the cell boundary. Descents are symmetric.
      const lower = a.y < b.y ? from : to
      if (rise*(.5+radius/cellSize) > (headroom.get(lower) ?? Infinity)+1e-9) return
      if (!clear(a,b,boxes)) return
      const edges = this.edges.get(from)!
      if (edges.includes(to)) throw new RangeError('Duplicate terrain link')
      if (edges.length >= 8) throw new RangeError('Too many terrain links')
      edges.push(to)
    }
    for (const {id,level,col,row} of cells) {
      for (const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]) {
        const other = index.get(key(col+dx,row+dz,level))
        if (other) connect(id,other)
      }
    }
    const lookup = new Map(cells.map(cell => [cell.id,cell]))
    for (const {from,to,oneWay} of links) {
      const a=lookup.get(from), b=lookup.get(to)
      if (!a || !b || a.level===b.level || Math.abs(a.col-b.col)+Math.abs(a.row-b.row)!==1 ||
          (oneWay !== undefined && typeof oneWay !== 'boolean')) throw new RangeError('Invalid terrain link')
      connect(from,to)
      if (!oneWay) connect(to,from)
    }
  }

  point(id: string): TerrainWaypoint3D {
    const point = this.points.get(id)
    if (!point) throw new RangeError('Unknown terrain cell '+id)
    return point
  }

  /** Walkable outgoing neighbours, including explicit one-way links. */
  neighbours(id: string): TerrainWaypoint3D[] {
    this.point(id)
    return this.edges.get(id)!.map(next => this.point(next))
  }

  canStep(from: string, to: string): boolean {
    return !!this.edges.get(from)?.includes(to)
  }

  /** Dynamic obstacle positions snapshot when this predicate is created. */
  clearance(dynamic: readonly CharacterObstacle3D[]) {
    const boxes = expand(dynamic,this.radius,this.height)
    return (from: Position, to: Position) => clear(from,to,boxes)
  }

  findPath(start: string, goal: string, dynamic: readonly CharacterObstacle3D[] = []): TerrainWaypoint3D[] {
    const search = this.findPathIncremental(start,goal,dynamic)
    let result = search.next()
    while (!result.done) result = search.next()
    return result.value
  }

  /** Minimum number of cardinal steps, including both endpoints, or [].
   * Search expansion and reconstruction each count towards nodesPerStep.
   */
  *findPathIncremental(start: string, goal: string, dynamic: readonly CharacterObstacle3D[] = [], nodesPerStep = 128):
    Generator<void,TerrainWaypoint3D[],void> {
    budget(nodesPerStep)
    const a = this.point(start), b = this.point(goal)
    const allowed = this.clearance(dynamic)
    if (this.blocked.has(start) || this.blocked.has(goal) || !allowed(a,a) || !allowed(b,b)) return []
    return yield* route(start,goal,nodesPerStep,id=>this.point(id),id=>this.edges.get(id)!,
      (from,to)=>allowed(this.point(from),this.point(to)))
  }
}

/** Follows a grid route at a constant surface speed in metres per second. */
export class TerrainWalker3D {
  private readonly route: TerrainWaypoint3D[]
  private index = 1
  private current: Position
  constructor(private readonly grid: TerrainGrid3D, path: readonly TerrainWaypoint3D[], readonly speed: number) {
    if (!Number.isFinite(speed) || speed <= 0 || !path.length) throw new RangeError('Invalid terrain walk')
    this.route = path.map(({id}) => grid.point(id))
    if (this.route.length === 1 && !grid.findPath(this.route[0].id,this.route[0].id).length)
      throw new RangeError('Blocked terrain start')
    for (let i=1; i<this.route.length; i++) {
      if (!grid.canStep(this.route[i-1].id,this.route[i].id)) throw new RangeError('Invalid terrain step')
    }
    this.current = this.route[0]
  }
  get position(): Readonly<Position> { return {x:this.current.x,y:this.current.y,z:this.current.z} }

  /** @internal Room checkpoints reference a segment of the validated route. */
  get roomSegment(){return this.index}
  /** @internal Keep the original coordinates to avoid rounding drift at a seam. */
  resumeRoom(index:number,position:Position){
    if(!Number.isSafeInteger(index)||index<1||index>=this.route.length)
      throw RangeError('Invalid terrain segment')
    const a=this.route[index-1],b=this.route[index],{x,y,z}=position
    const t=b.x===a.x?(z-a.z)/(b.z-a.z):(x-a.x)/(b.x-a.x)
    if(!(t>=0&&t<=1)||Math.hypot(x-a.x-t*(b.x-a.x),y-a.y-t*(b.y-a.y),z-a.z-t*(b.z-a.z))>1e-7)
      throw RangeError('Position outside terrain segment')
    this.index=index
    this.current={x,y,z}
  }

  /** A blocked segment stops movement before entering it. Resume after clearance or replace the route. */
  step(seconds: number, dynamic: readonly CharacterObstacle3D[] = []): 'arrived' | 'moving' | 'blocked' {
    if (!Number.isFinite(seconds) || seconds <= 0 || seconds > .25) throw new RangeError('Invalid terrain timestep')
    const allowed = this.grid.clearance(dynamic)
    let remaining = this.speed*seconds
    while (this.index < this.route.length && remaining > 0) {
      const a = this.current, b = this.route[this.index]
      const length = Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)
      const t = Math.min(1,remaining/length)
      const next = t===1 ? b : { x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t, z:a.z+(b.z-a.z)*t }
      if (!allowed(a,next)) return 'blocked'
      this.current = next
      if (t===1) this.index++
      remaining -= length
    }
    return this.index === this.route.length ? 'arrived' : 'moving'
  }
}

/** Round-robin scheduler for incremental terrain or flat NavigationGrid3D searches.
 * One call gives each queued agent at most one quantum, up to the aggregate cap.
 * Resubmission cancels the previous search and joins the tail.
 */
export class CrowdPlanner3D<Point extends NavigationPoint3D = TerrainWaypoint3D> {
  private readonly queue = new Map<string,Generator<void,Point[],void>>()
  get pending(): number { return this.queue.size }
  request(id: string, search: Generator<void,Point[],void>): void {
    if (!id) throw new RangeError('Expected agent ID')
    this.cancel(id)
    this.queue.set(id,search)
  }
  cancel(id: string): boolean {
    const search = this.queue.get(id)
    if (!search) return false
    this.queue.delete(id)
    search.return([])
    return true
  }
  advance(quanta: number): Map<string,Point[]> {
    const count = Math.min(budget(quanta),this.queue.size)
    const complete = new Map<string,Point[]>()
    for (let i=0; i<count; i++) {
      const [id,search] = this.queue.entries().next().value!
      this.queue.delete(id)
      const result = search.next()
      if (result.done) complete.set(id,result.value)
      else this.queue.set(id,search)
    }
    return complete
  }
}
