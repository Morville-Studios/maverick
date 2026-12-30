import type {ContactMesh3D} from './animated-contact.js'

export type Snapshot={xyz:Float64Array;indices:Uint32Array}
export function snapshot(mesh:ContactMesh3D,prior?:Snapshot):Snapshot{
  const xyz=Float64Array.from(mesh.positions)
  const size=mesh.indices?.length??xyz.length/3
  if(!size||size%3||xyz.length%3||!xyz.every(Number.isFinite))throw RangeError('Invalid surface topology or positions')
  if(prior&&(prior.xyz.length!==xyz.length||prior.indices.length!==size))throw RangeError('Changed surface topology')
  const indices=prior?.indices??new Uint32Array(size)
  for(let i=0;i<size;i++){
    const j=mesh.indices?mesh.indices[i]:i
    if(!Number.isSafeInteger(j)||j<0||j>=xyz.length/3)throw RangeError('Invalid surface index')
    if(prior&&indices[i]!==j)throw RangeError('Changed surface topology')
    if(!prior)indices[i]=j
  }
  return {xyz,indices}
}

export interface SurfaceRegion3D {
  /** Caller-defined region and unique mesh-instance IDs. Use distinct meshes for garment layers. */
  id:string
  mesh:string
  /** Zero-based triangle ordinals, before any filtering. Omit to include the whole mesh. */
  triangles?:ArrayLike<number>
  /** Omit these triangles, for example faces bound to adjacent joints. */
  excludeTriangles?:ArrayLike<number>
}

export interface SurfacePairOptions3D {
  regions?:readonly [SurfaceRegion3D,SurfaceRegion3D]
  /** Equal IDs identify duplicated seam vertices on a shared mesh. */
  vertexIds?:ArrayLike<number>
  /** Combined padding in metres. Defaults to zero. */
  clearance?:number
}

function select(mesh:Snapshot,region?:SurfaceRegion3D){
  if(region&&(!region.id?.trim()||!region.mesh?.trim()))throw RangeError('Invalid surface region')
  const size=mesh.indices.length/3
  function checked(id:number){
    if(!Number.isSafeInteger(id)||id<0||id>=size)throw RangeError('Invalid region triangle')
    return id
  }
  const excluded=new Set(Array.from(region?.excludeTriangles??[],checked))
  const ordinals=region?.triangles?Array.from(region.triangles,checked):Array.from({length:size},(_,i)=>i)
  const valid=ordinals.filter(i=>!excluded.has(i))
  if(!valid.length)throw RangeError('Empty surface region')
  return valid
}

/** Freeze masks once. The sweep separately rejects changed topology at every sample. */
export function surfaceSelection(a:Snapshot,b:Snapshot,{regions,vertexIds,clearance=0}:SurfacePairOptions3D){
  if(!Number.isFinite(clearance)||clearance<0)throw RangeError('Invalid surface clearance')
  if(regions&&(regions.length!==2||!regions[0]||!regions[1]))throw RangeError('Expected two surface regions')
  const left=select(a,regions?.[0]),right=select(b,regions?.[1])
  const shared=regions&&regions[0].mesh===regions[1].mesh
  if(shared&&(a.xyz.length!==b.xyz.length||a.indices.length!==b.indices.length||
    a.indices.some((i,j)=>b.indices[j]!==i)))throw RangeError('Mismatched shared topology')
  if(vertexIds&&(!shared||vertexIds.length!==a.xyz.length/3))throw RangeError('Expected shared vertex IDs')
  const ids=vertexIds&&Array.from(vertexIds,n=>{
    if(!Number.isSafeInteger(n)||n<0)throw RangeError('Invalid seam index')
    return n
  })
  const key=(i:number)=>ids?ids[a.indices[i]]:a.indices[i]
  function adjacent(i:number,j:number){
    if(shared)for(let x=i*3;x<i*3+3;x++)for(let y=j*3;y<j*3+3;y++)
      if(key(x)===key(y))return true
    return false
  }
  if(shared&&!left.some(i=>right.some(j=>!adjacent(i,j))))throw RangeError('No independent surface pairs')
  return {left,right,adjacent,clearance}
}
