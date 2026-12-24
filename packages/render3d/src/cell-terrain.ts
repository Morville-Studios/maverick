import {add,vector} from './rig-math.js'
import type {Vec3} from './scene.js'
import type {CharacterObstacle3D} from './character.js'
import {NavigationMesh3D,type NavigationMeshData3D,type NavigationMeshOptions3D} from './navigation-mesh.js'
import {localPoint3D,type WorldCellIndex3D} from './cell-coordinates.js'

export interface CellTerrain3D extends NavigationMeshData3D {
  obstacles?:readonly CharacterObstacle3D[]
}

export type CellTraversal3D=Pick<NavigationMeshOptions3D,'radius'|'height'|'maxSlopeRadians'>

/** Mesh indices are local to a cell. Weld identical seam vertices in a nearby
 * coordinate frame. A hole or different elevation never acquires an implicit link.
 */
export function stitchTerrain(cells:ReadonlyMap<string,CellTerrain3D>,locations:ReadonlyMap<string,WorldCellIndex3D>,
  origin:WorldCellIndex3D,size:number,traversal:CellTraversal3D){
  const vertices:Vec3[]=[],triangles:[number,number,number][]=[],obstacles:CharacterObstacle3D[]=[]
  const indices=new Map<string,number>()
  for(const [id,cell] of cells){
    const cellIndex=locations.get(id)!
    const delta=localPoint3D(origin,{cell:cellIndex,position:[0,0,0]},size)
    if(!cell.triangles.length||triangles.length+cell.triangles.length>250000||cell.vertices.length>750000)
      throw RangeError('Invalid cell mesh size '+id)
    const local=cell.vertices.map(v=>{
      const [x,y,z]=vector(v)
      // Compute a shared edge by a single multiplication on either side,
      // including when the cell size is not exactly representable.
      const point:Vec3=[x===size?(cellIndex[0]-origin[0]+1)*size:x+delta[0],y,
        z===size?(cellIndex[1]-origin[1]+1)*size:z+delta[2]]
      if(v[0]<0||v[0]>size||v[2]<0||v[2]>size)throw RangeError('Terrain vertex outside cell '+id)
      const key=point.join(',')
      let i=indices.get(key)
      if(i===undefined){
        i=vertices.length
        indices.set(key,i)
        vertices.push(point)
      }
      return i
    })
    for(const face of cell.triangles){
      if(face.length!==3||!face.every(i=>Number.isSafeInteger(i)&&i>=0&&i<local.length))
        throw RangeError('Invalid cell face '+id)
      triangles.push([local[face[0]],local[face[1]],local[face[2]]])
    }
    for(const {min,max} of cell.obstacles??[])obstacles.push({min:add(vector(min),delta),max:add(vector(max),delta)})
  }
  const terrain={...traversal,vertices,triangles,obstacles}
  return {terrain,navigation:new NavigationMesh3D(terrain)}
}
