import type { NavigationMeshData3D } from './navigation-mesh.js'
import type { TerrainCell3D } from './terrain.js'
import type { Vec3 } from './scene.js'

export interface TerrainGeneration3D {
  columns: number
  rows: number
  cellSize: number
  origin?: Vec3
  /** Elevation relative to origin. Defaults to continuous hills in world space. */
  elevation?: (x:number,z:number)=>number
  hole?: (col:number,row:number)=>boolean
  level?: string
}

/** Sample a height field once. Cells lie on the diagonal of the same two
 * upward-facing triangles. Adjacent tiles can share world-space elevations. */
export function generateTerrain3D(options:TerrainGeneration3D):NavigationMeshData3D & {cells:TerrainCell3D[]} {
  const {columns,rows,cellSize,origin=[0,0,0],level='ground',hole,
    elevation=(x,z)=>Math.sin(x*.3)*Math.cos(z*.3)+.15*Math.sin((x+z)*.8)}=options
  if(!Number.isSafeInteger(columns)||!Number.isSafeInteger(rows)||columns<1||rows<1||
    columns*rows>125000||!Number.isFinite(cellSize)||cellSize<.0001||
    origin.length!==3||!origin.every(Number.isFinite)||typeof level!=='string'||!level)
    throw new RangeError('Invalid terrain generation settings')
  const vertices:Vec3[]=[],triangles:[number,number,number][]=[],cells:TerrainCell3D[]=[]
  for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
    const x=origin[0]+col*cellSize,z=origin[2]+row*cellSize,y=origin[1]+elevation(x,z)
    if(![x,y,z].every(Number.isFinite)) throw new RangeError('Invalid terrain sample')
    vertices.push([x,y,z])
  }
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    if(hole?.(col,row))continue
    const a=row*(columns+1)+col,b=a+columns+1
    triangles.push([a,b,b+1],[a,b+1,a+1])
    cells.push({id:level+':'+col+','+row,level,col,row,y:(vertices[a][1]+vertices[b+1][1])/2})
  }
  if(!cells.length)throw new RangeError('No terrain surface')
  return {vertices,triangles,cells}
}
