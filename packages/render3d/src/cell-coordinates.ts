import type {Vec3} from './scene.js'
import {vector} from './rig-math.js'

/** Horizontal grid coordinates. Keep the pair as integers when serializing. */
export type WorldCellIndex3D=readonly [number,number]
export interface WorldPoint3D {
  cell:WorldCellIndex3D
  /** Metres from the minimum corner. The y coordinate is absolute elevation. */
  position:Vec3
}

export function index(cell:WorldCellIndex3D):WorldCellIndex3D{
  if(cell.length!==2||!cell.every(Number.isSafeInteger))throw RangeError('Invalid world cell index')
  return [cell[0],cell[1]]
}

export function span(size:number){
  if(!Number.isFinite(size)||size<=0)throw RangeError('Invalid cell size')
  return size
}

/** Carry signed offsets across cell boundaries. Exact east and south edges
 * belong to the next cell. Never form an absolute floating-point world position.
 */
export function worldPoint3D(origin:WorldCellIndex3D,position:Vec3,cellSize:number):WorldPoint3D{
  span(cellSize)
  const [a,b]=index(origin),[x,y,z]=vector(position)
  const dx=Math.floor(x/cellSize),dz=Math.floor(z/cellSize)
  const cell=index([a+dx,b+dz])
  const local:Vec3=[x-dx*cellSize,y,z-dz*cellSize]
  if(!Number.isSafeInteger(dx)||!Number.isSafeInteger(dz)||
    !(local[0]>=0&&local[0]<cellSize&&local[2]>=0&&local[2]<cellSize))
    throw RangeError('World point outside precision range')
  return {cell,position:local}
}

/** Project a nearby point into a simulation or drawing origin. */
export function localPoint3D(origin:WorldCellIndex3D,point:WorldPoint3D,cellSize:number):Vec3{
  span(cellSize)
  const [a,b]=index(origin),[i,j]=index(point.cell),[x,y,z]=vector(point.position)
  if(!Number.isSafeInteger(i-a)||!Number.isSafeInteger(j-b)||
    !(x>=0&&x<cellSize&&z>=0&&z<cellSize))throw RangeError('Invalid world point')
  return vector([(i-a)*cellSize+x,y,(j-b)*cellSize+z])
}
