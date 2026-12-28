import { CharacterController3D, type CharacterObstacle3D } from './character.js'

import { SearchQueue } from './search-queue.js'
export interface NavigationPoint3D { x: number; z: number }
export interface NavigationGridOptions3D {
  minX: number; minZ: number; maxX: number; maxZ: number
  cellSize: number; radius: number; height: number; groundY?: number
  obstacles: readonly CharacterObstacle3D[]
}

/** Flat-ground A* grid in world metres, expanded by the character's clearance. */
export class NavigationGrid3D {
  readonly columns: number
  readonly rows: number
  readonly options: NavigationGridOptions3D
  constructor(options: NavigationGridOptions3D) {
    const { minX,minZ,maxX,maxZ,cellSize,radius,height,groundY = 0,obstacles } = options
    if (![minX,minZ,maxX,maxZ,cellSize,radius,height,groundY].every(Number.isFinite) ||
      maxX <= minX || maxZ <= minZ || cellSize <= 0 || radius <= 0 || height <= 0 || !Array.isArray(obstacles))
      throw new RangeError('Invalid navigation grid')
    this.columns = Math.floor((maxX-minX)/cellSize)
    this.rows = Math.floor((maxZ-minZ)/cellSize)
    if (!this.columns || !this.rows || this.columns*this.rows > 250000) throw new RangeError('Invalid navigation grid size')
    this.options = { ...options, groundY, obstacles: [...obstacles] }
    this.validateObstacles(obstacles)
  }
  private validateObstacles(obstacles: readonly CharacterObstacle3D[]) {
    for (const box of obstacles) if (box.min.length !== 3 || box.max.length !== 3 ||
      !box.min.every(Number.isFinite) || !box.max.every(Number.isFinite) || !box.min.every((n,i) => n < box.max[i]))
      throw new RangeError('Invalid navigation obstacle')
  }
  /** True when this character fits at the exact position within the navigable grid. */
  isWalkable(point: NavigationPoint3D): boolean {
    const { minX, minZ, cellSize, obstacles } = this.options
    const x = Math.floor((point.x - minX) / cellSize), z = Math.floor((point.z - minZ) / cellSize)
    return x >= 0 && z >= 0 && x < this.columns && z < this.rows && !this.blocked(point, obstacles)
  }
  private blocked(point: NavigationPoint3D, obstacles: readonly CharacterObstacle3D[]): boolean {
    const { radius,height,groundY = 0 } = this.options
    return obstacles.some(b => b.max[1] > groundY + 1e-6 && b.min[1] < groundY + height &&
      point.x > b.min[0]-radius && point.x < b.max[0]+radius && point.z > b.min[2]-radius && point.z < b.max[2]+radius)
  }
  private clearSegment(a: NavigationPoint3D, b: NavigationPoint3D, obstacles: readonly CharacterObstacle3D[]): boolean {
    const {radius,height,groundY=0}=this.options
    return obstacles.every(box => {
      if (box.max[1] <= groundY+1e-6 || box.min[1] >= groundY+height) return true
      const low=[box.min[0]-radius,box.min[2]-radius], high=[box.max[0]+radius,box.max[2]+radius]
      const p=[a.x,a.z], d=[b.x-a.x,b.z-a.z]
      let enter=-Infinity,exit=Infinity
      for(let i=0;i<2;i++) {
        if(Math.abs(d[i])<1e-9) { if(p[i]<=low[i]+1e-7 || p[i]>=high[i]-1e-7) return true; continue }
        const t1=(low[i]-p[i])/d[i],t2=(high[i]-p[i])/d[i]
        enter=Math.max(enter,Math.min(t1,t2)); exit=Math.min(exit,Math.max(t1,t2))
      }
      return !(enter>=-1e-7 && enter<=exit && exit>1e-7 && enter<1-1e-7)
    })
  }
  /** Ordered cell centres followed by the exact goal, or [] if blocked or unreachable. */
  findPath(start: NavigationPoint3D, goal: NavigationPoint3D, dynamic: readonly CharacterObstacle3D[] = []): NavigationPoint3D[] {
    const search=this.findPathIncremental(start,goal,dynamic)
    let result=search.next()
    while(!result.done) result=search.next()
    return result.value
  }
  /** Advance at most nodesPerStep queue entries per next(); return the same path as findPath.
   * Obstacle positions are captured on the first next(). Restart when the world changes.
   */
  *findPathIncremental(start: NavigationPoint3D, goal: NavigationPoint3D, dynamic: readonly CharacterObstacle3D[] = [], nodesPerStep=128): Generator<void,NavigationPoint3D[],void> {
    if (![start.x,start.z,goal.x,goal.z].every(Number.isFinite)) throw new RangeError('Invalid navigation point')
    if (!Number.isSafeInteger(nodesPerStep) || nodesPerStep<1 || nodesPerStep>250000) throw new RangeError('Invalid navigation search budget')
    start={...start}; goal={...goal}
    this.validateObstacles(dynamic)
    const { minX,minZ,cellSize,obstacles } = this.options
    const grid = (p: NavigationPoint3D) => ({ x: Math.floor((p.x-minX)/cellSize), z: Math.floor((p.z-minZ)/cellSize) })
    const centre = (x: number,z: number) => ({ x:minX+(x+.5)*cellSize,z:minZ+(z+.5)*cellSize })
    const inside = (x: number,z: number) => x >= 0 && z >= 0 && x < this.columns && z < this.rows
    const startCell = grid(start), goalCell = grid(goal), all = [...obstacles,...dynamic].map(box=>({min:[...box.min] as [number,number,number],max:[...box.max] as [number,number,number]}))
    if (!this.isWalkable(start) || !this.isWalkable(goal) || this.blocked(goal,dynamic)) return []
    const anchor = (point: NavigationPoint3D, cell: {x:number,z:number}) => {
      const candidates: {x:number,z:number,d:number}[]=[]
      for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++) {
        const x=cell.x+dx,z=cell.z+dz,c=centre(x,z)
        if(inside(x,z) && !this.blocked(c,all) && this.clearSegment(point,c,all))
          candidates.push({x,z,d:Math.hypot(point.x-c.x,point.z-c.z)})
      }
      candidates.sort((l,r)=>l.d-r.d)
      return candidates[0]
    }
    const a=anchor(start,startCell),b=anchor(goal,goalCell)
    if (!a || !b) return []
    const key = (x: number,z: number) => z*this.columns+x
    const source = key(a.x,a.z), target = key(b.x,b.z), open = new SearchQueue()
    const scores = new Map([[source,0]]), previous = new Map<number,number>()
    const heuristic = (id: number) => Math.abs(id%this.columns-b.x) + Math.abs(Math.floor(id/this.columns)-b.z)
    let order=0
    open.push({id:source,score:0,priority:heuristic(source),order:order++})
    const fx = Math.abs(b.x-a.x) >= Math.abs(b.z-a.z) ? Math.sign(b.x-a.x) || 1 : 0
    const fz = fx ? 0 : Math.sign(b.z-a.z) || 1
    // Prefer passing on the right relative to travel, so opposing agents
    // choose opposite sides when paths have equal cost.
    const dirs = [[fx,fz],[-fz,fx],[fz,-fx],[-fx,-fz]]
    let processed=0
    for (let entry = open.pop(); entry; entry = open.pop()) {
      if(processed===nodesPerStep) { processed=0; yield }
      processed++
      const current=entry.id
      if (entry.score !== scores.get(current)) continue
      if (current === target) {
        const path: NavigationPoint3D[] = []
        for (let id = target;; id = previous.get(id)!) {
          path.push(centre(id%this.columns,Math.floor(id/this.columns)))
          if (id === source) break
          if(processed===nodesPerStep) { processed=0; yield }
          processed++
        }
        path.reverse(); path.push({ ...goal }); return path
      }
      const x = current%this.columns, z = Math.floor(current/this.columns)
      for (const [dx,dz] of dirs) {
        const nx=x+dx,nz=z+dz,id=key(nx,nz)
        if (!inside(nx,nz) || this.blocked(centre(nx,nz),all) || !this.clearSegment(centre(x,z),centre(nx,nz),all)) continue
        const score=scores.get(current)!+1
        if (score < (scores.get(id) ?? Infinity)) { previous.set(id,current); scores.set(id,score); open.push({id,score,priority:score+heuristic(id),order:order++}) }
      }
    }
    return []
  }
}

export type NavigationStatus3D = 'idle' | 'planning' | 'moving' | 'arrived' | 'blocked'
/** Fixed-step path follower. Dynamic obstacles are sampled and replanned when blocked. */
export class NavigationAgent3D {
  status: NavigationStatus3D = 'idle'
  goal: NavigationPoint3D | undefined
  private path: NavigationPoint3D[] = []
  private retry = 0
  private stuck = 0
  private search?: Generator<void,NavigationPoint3D[],void>
  private searchSteps = 0
  /** @internal Room patrols have static obstacles. Resume a pending search by
   * replaying only its completed quanta at the stationary start point. */
  roomProgress() {
    return {status:this.status,retry:this.retry,stuck:this.stuck,
      path:this.path.map(({x,z})=>({x,z})),searchSteps:this.search?this.searchSteps:0}
  }
  /** @internal Only called on a fresh, detached Room agent. */
  resumeRoom(progress:ReturnType<NavigationAgent3D['roomProgress']>,goal:NavigationPoint3D) {
    const {status,retry,stuck,path,searchSteps}=progress
    const last=path.at(-1)
    if(!['idle','arrived','blocked','moving','planning'].includes(status)||
      !Number.isFinite(retry)||retry>this.retrySeconds||!Number.isFinite(stuck)||stuck<0||stuck>=.25||
      !Number.isSafeInteger(searchSteps)||searchSteps<0||(status==='planning')!==(searchSteps>0)||
      !Array.isArray(path)||path.length>this.grid.rows*this.grid.columns+1||
      (status==='moving')!==Boolean(path.length)||last&&(last.x!==goal.x||last.z!==goal.z))
      throw RangeError('Invalid Room navigation state')
    this.setGoal(status==='idle'?undefined:goal)
    this.status=status;this.retry=retry;this.stuck=stuck
    this.path=Array.from(path,({x,z})=>{
      if(!Number.isFinite(x)||!Number.isFinite(z)||!this.grid.isWalkable({x,z}))
        throw RangeError('Invalid Room path')
      return {x,z}
    })
    if(searchSteps){
      const {x,z}=this.controller.state
      this.search=this.plan({x,z},goal,[])
      for(let i=0;i<searchSteps;i++)if(this.search.next().done)throw RangeError('Invalid Room search')
      this.searchSteps=searchSteps
    }
  }
  constructor(readonly grid: NavigationGrid3D, readonly controller: CharacterController3D, readonly retrySeconds = .4, readonly nodesPerStep = 128) {
    if (!Number.isFinite(retrySeconds) || retrySeconds <= 0 || !Number.isSafeInteger(nodesPerStep) || nodesPerStep < 1 || nodesPerStep > 250000 || controller.radius !== grid.options.radius || controller.height !== grid.options.height)
      throw new RangeError('Navigation agent clearance must match its controller')
  }
  setGoal(goal: NavigationPoint3D | undefined): void {
    if (goal && ![goal.x,goal.z].every(Number.isFinite)) throw new RangeError('Invalid navigation goal')
    this.goal = goal ? { ...goal } : undefined
    this.path = []; this.search = undefined; this.retry = 0; this.stuck = 0; this.status = goal ? 'planning' : 'idle'
  }
  private *plan(start: NavigationPoint3D, goal: NavigationPoint3D, dynamic: readonly CharacterObstacle3D[]): Generator<void,NavigationPoint3D[],void> {
    let path=yield* this.grid.findPathIncremental(start,goal,dynamic,this.nodesPerStep)
    if(path.length || !dynamic.length) return path
    yield
    const staticPath=yield* this.grid.findPathIncremental(start,goal,[],this.nodesPerStep)
    if(!staticPath.length) return []
    const spacing=this.grid.options.cellSize
    for(let ring=2;ring<=4;ring++) for(const [x,z] of [[ring,0],[0,ring],[-ring,0],[0,-ring],[ring,ring],[-ring,ring],[-ring,-ring],[ring,-ring]]) {
      const candidate={x:goal.x+x*spacing,z:goal.z+z*spacing}
      if(Math.hypot(candidate.x-start.x,candidate.z-start.z)<spacing*.75) continue
      yield
      path=yield* this.grid.findPathIncremental(start,candidate,dynamic,this.nodesPerStep)
      if(path.length) return path
    }
    return []
  }
  private *detour(start: NavigationPoint3D, goal: NavigationPoint3D, dynamic: readonly CharacterObstacle3D[]): Generator<void,NavigationPoint3D[],void> {
    const gx=goal.x-start.x,gz=goal.z-start.z,length=Math.hypot(gx,gz)
    if(length<1e-6) return []
    const span=Math.max(this.grid.options.cellSize*2,this.controller.radius*3)
    for(const side of [1,-1]) {
      const candidate={x:start.x-gz/length*span*side,z:start.z+gx/length*span*side}
      const path=yield* this.grid.findPathIncremental(start,candidate,dynamic,this.nodesPerStep)
      if(path.length) return path
      yield
    }
    return []
  }
  step(dt: number, dynamic: readonly CharacterObstacle3D[] = []): NavigationStatus3D {
    if (!Number.isFinite(dt) || dt <= 0 || dt > .25) throw new RangeError('Invalid navigation step')
    const state = this.controller.state, boxes = [...this.grid.options.obstacles, ...dynamic]
    if (!this.goal) { this.controller.step(dt,{},boxes); return this.status = 'idle' }
    if (Math.hypot(this.goal.x-state.x,this.goal.z-state.z) < .04) {
      this.controller.step(dt,{},boxes); this.path=[]; this.search=undefined; return this.status = 'arrived'
    }
    this.retry -= dt
    if (!this.path.length && (this.search || this.retry <= 0)) {
      if(!this.search) {
        this.search=this.plan({x:state.x,z:state.z},{...this.goal},dynamic)
        this.searchSteps=0
      }
      this.searchSteps++
      const result=this.search.next()
      if(result.done) {
        this.search=undefined
        this.path=result.value
        this.retry=this.path.length ? 0 : this.retrySeconds
      }
    }
    while (this.path.length && Math.hypot(this.path[0].x-state.x,this.path[0].z-state.z) < .025) this.path.shift()
    const next = this.path[0]
    if (!next) { this.controller.step(dt,{},boxes); return this.status = this.search ? 'planning' : 'blocked' }
    const x=next.x-state.x, z=next.z-state.z, distance=Math.hypot(x,z)
    const magnitude=Math.min(1,distance/(this.controller.walkSpeed*dt))
    this.controller.step(dt,{ x:x/distance*magnitude,z:z/distance*magnitude },boxes)
    const progress = distance-Math.hypot(next.x-state.x,next.z-state.z)
    this.stuck = progress > dt*.01 ? 0 : this.stuck+dt
    if (this.stuck >= .25) {
      this.path=[]; this.retry=0; this.stuck=0
      if (dynamic.length) this.search=this.detour({x:state.x,z:state.z},{...this.goal},dynamic)
      return this.status=this.search?'planning':'blocked'
    }
    return this.status='moving'
  }
}
