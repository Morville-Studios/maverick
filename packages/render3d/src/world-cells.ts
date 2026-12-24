import type {Vec3} from './scene.js'
import {WorldStream3D,type WorldLease3D} from './world-stream.js'
import {route} from './navigation-search.js'
import type {NavigationMesh3D,NavigationMeshOptions3D} from './navigation-mesh.js'
import {stitchTerrain,type CellTerrain3D,type CellTraversal3D} from './cell-terrain.js'
import {index,localPoint3D,span,worldPoint3D,type WorldCellIndex3D,type WorldPoint3D} from './cell-coordinates.js'

export {localPoint3D,worldPoint3D,type WorldCellIndex3D,type WorldPoint3D} from './cell-coordinates.js'
export type {CellTerrain3D,CellTraversal3D} from './cell-terrain.js'

export interface WorldCell3D {
  id:string
  cell:WorldCellIndex3D
  bytes:number
  /** Directed travel connections, including distant portals. */
  links?:readonly string[]
}

export interface WorldCellsOptions3D {
  worldId:string
  cellSize:number
  cells:readonly WorldCell3D[]
  traversal:CellTraversal3D
  budgetBytes:number
  concurrency?:number
  load:(cell:WorldCell3D,signal:AbortSignal)=>Promise<WorldLease3D<CellTerrain3D>>
}

export interface WorldRegion3D {
  id:string
  origin:WorldCellIndex3D
  ids:readonly string[]
  terrain:NavigationMeshOptions3D
  navigation:NavigationMesh3D
  /** Add to existing local positions on adjacent crossings. Absent on first load
   * and distant cuts, when active bodies must be instantiated from saved state. */
  shift?:Vec3
}

export interface WorldEntity3D<T> {id:string;point:WorldPoint3D;state:T}
export interface WorldSnapshot3D<T> {
  version:1
  worldId:string
  cellSize:number
  entities:WorldEntity3D<T>[]
}

/** Keep high-level routes and sparse entity state when terrain is evicted.
 * Supply an immutable manifest. Update only when the resident neighbourhood changes. */
export class WorldCells3D<T=unknown> {
  #stream:WorldStream3D<CellTerrain3D>
  #byId=new Map<string,WorldCell3D>()
  #byCell=new Map<string,string>()
  #locations=new Map<string,WorldCellIndex3D>()
  #entities=new Map<string,WorldEntity3D<T>>()
  #size:number
  #world:string
  #traversal:CellTraversal3D
  #current?:WorldRegion3D

  constructor({cells,cellSize,worldId,traversal,load,budgetBytes,concurrency}:WorldCellsOptions3D){
    if(typeof worldId!=='string'||!worldId||!cells.length||typeof load!=='function')throw RangeError('Invalid world')
    this.#world=worldId
    this.#size=span(cellSize)
    this.#traversal=traversal
    const chunks=cells.map(c=>{
      const [x,z]=index(c.cell),key=c.cell.join(',')
      if(this.#byCell.has(key)||typeof c.id!=='string'||c.bytes<=0)throw RangeError('Invalid world cell '+c.id)
      this.#locations.set(c.id,c.cell)
      this.#byId.set(c.id,c)
      this.#byCell.set(key,c.id)
      const min:Vec3=[x,0,z]
      return {id:c.id,min,max:min,bytes:c.bytes}
    })
    for(const c of cells)for(const id of c.links??[])this.#cell(id)
    this.#stream=new WorldStream3D({chunks,cellSize:1,budgetBytes,concurrency,load:(c,s)=>load(this.#cell(c.id),s)})
  }
  #cell(id:string){
    const cell=this.#byId.get(id)
    if(!cell)throw RangeError('Unknown world cell '+id)
    return cell
  }
  get current(){return this.#current}
  get stats(){return {...this.#stream.stats,peakReservedBytes:this.#stream.peakReservedBytes}}

  async update(id:string,radius=1,signal?:AbortSignal):Promise<WorldRegion3D>{
    const origin=this.#cell(id).cell
    if(!Number.isSafeInteger(radius)||radius<0||radius>128)throw RangeError('Invalid world radius')
    const ids:string[]=[]
    for(let z=-radius;z<=radius;z++)for(let x=-radius;x<=radius;x++){
      const key=this.#byCell.get([origin[0]+x,origin[1]+z].join(','))
      if(key)ids.push(key)
    }
    let region:WorldRegion3D
    await this.#stream.select(ids,signal,ready=>{
      const data=stitchTerrain(ready,this.#locations,origin,this.#size,this.#traversal)
      const old=this.#current
      const shift=old&&ids.includes(old.id)?
        localPoint3D(origin,{cell:old.origin,position:[0,0,0]},this.#size):undefined
      region=this.#current={id,origin,ids,shift,...data}
    })
    return region!
  }
  cancel(){this.#stream.cancel()}
  dispose(){
    this.#stream.dispose()
    this.#current=undefined
    this.#entities.clear()
  }

  /** Plan beyond the resident set using declared links. A path between actual
   * foot positions still requires walkable terrain in the active region. */
  routeCells(start:string,goal:string):string[]{
    this.#cell(start)
    this.#cell(goal)
    const search=route(start,goal,128,id=>id,id=>this.#cell(id).links??[],()=>true)
    for(;;){
      const step=search.next()
      if(step.done)return step.value
    }
  }

  findPath(start:WorldPoint3D,goal:WorldPoint3D):WorldPoint3D[]{
    const region=this.#current
    if(!region||![start,goal].every(p=>region.ids.includes(this.#byCell.get(p.cell.join(','))??'')))return []
    const position=(point:WorldPoint3D)=>{
      const [x,y,z]=localPoint3D(region.origin,point,this.#size)
      return {x,y,z}
    }
    return region.navigation.findPath(position(start),position(goal))
      .map(p=>worldPoint3D(region.origin,[p.x,p.y,p.z],this.#size))
  }

  #entity(entity:WorldEntity3D<T>){
    const {id,point}=entity
    localPoint3D(point.cell,point,this.#size)
    if(typeof id!=='string'||!id||!this.#byCell.has(point.cell.join(',')))throw RangeError('Invalid world entity')
    return structuredClone(entity)
  }
  setEntity(entity:WorldEntity3D<T>){this.#entities.set(entity.id,this.#entity(entity))}
  removeEntity(id:string){return this.#entities.delete(id)}
  /** Resident copies with a local position suitable for PhysicsWorld3D. */
  entities(){
    const region=this.#current
    if(!region)return []
    const active=new Set(region.ids)
    return [...this.#entities.values()].filter(e=>active.has(this.#byCell.get(e.point.cell.join(','))!))
      .map(e=>({...structuredClone(e),position:localPoint3D(region.origin,e.point,this.#size)}))
  }
  snapshot():WorldSnapshot3D<T>{
    return {version:1,worldId:this.#world,cellSize:this.#size,entities:structuredClone([...this.#entities.values()])}
  }
  /** Validate identities and coordinates atomically. Validate game-specific state before restore. */
  restore(save:WorldSnapshot3D<T>){
    if(save.version!==1||save.worldId!==this.#world||save.cellSize!==this.#size||!Array.isArray(save.entities))
      throw RangeError('Invalid world snapshot')
    const next=new Map<string,WorldEntity3D<T>>()
    for(const entity of save.entities){
      if(next.has(entity.id))throw RangeError('Duplicate world entity')
      next.set(entity.id,this.#entity(entity))
    }
    this.#entities=next
  }
}
