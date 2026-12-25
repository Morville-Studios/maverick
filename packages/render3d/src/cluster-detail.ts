import type {Vec3} from './scene.js'
import {projection,type DetailView3D} from './detail.js'

export interface ClusterLevel3D {
  /** Unique stream key for this cluster and tier. */
  id:string
  /** Maximum positional deviation in metres from the full-resolution patch. */
  error:number
  /** Upper bound for positions, normals, optional UVs and triangle indices. */
  bytes:number
}

export interface MeshCluster3D {
  id:string
  /** Conservative sphere in metres. Vertex positions are relative to its centre. */
  center:Vec3
  radius:number
  /** Coarsest to finest. The last level is the full patch (zero error). */
  levels:readonly ClusterLevel3D[]
  /** Every unpaired geometric edge in local coordinates. Same on all tiers. */
  boundary:readonly (readonly [Vec3,Vec3])[]
  color?:number
}

export interface ClusterSelection3D {
  cluster:string
  level:string
  bytes:number
  errorPixels:number
}

export interface ClusterDetail3D {
  views:readonly DetailView3D[]
  /** Vertical screen error in display pixels. Zero selects full resolution if affordable. */
  maxErrorPixels:number
}

export function validateClusters(clusters:readonly MeshCluster3D[]){
  const ids=new Set<string>(),keys=new Set<string>()
  for(const c of clusters){
    if(!c.id||ids.has(c.id)||!Number.isFinite(c.radius)||c.radius<=0||
      c.center.length!==3||!c.center.every(Number.isFinite)||!c.levels.length||
      c.levels.at(-1)!.error!==0||!Array.isArray(c.boundary)||
      c.color!==undefined&&(!Number.isSafeInteger(c.color)||c.color<0||c.color>0xffffff))
      throw RangeError('Invalid mesh cluster '+c.id)
    ids.add(c.id)
    let error=Infinity,bytes=0
    for(const l of c.levels){
      if(!l.id||keys.has(l.id)||!Number.isFinite(l.error)||l.error<0||l.error>=error||
        !Number.isSafeInteger(l.bytes)||l.bytes<bytes||l.bytes<=0)
        throw RangeError('Invalid mesh detail '+l.id)
      keys.add(l.id)
      error=l.error
      bytes=l.bytes
    }
  }
}

/** Spend on the largest visible errors first. Reserve every visible patch's
 * coarse level before admitting finer tiers. No partially loaded surface. */
export function selectClusters(clusters:readonly MeshCluster3D[],{views,maxErrorPixels}:ClusterDetail3D,
  budget:number,missing:ReadonlySet<string>,
  reserve?:(level:ClusterLevel3D,previous?:ClusterLevel3D)=>boolean){
  if(!views.length||!Number.isFinite(maxErrorPixels)||maxErrorPixels<0)
    throw RangeError('Invalid mesh cluster view or error')
  const cameras=views.map(v=>({project:projection(v),view:v}))
  type Entry={cluster:MeshCluster3D;index:number;scale:number}
  const visible:Entry[]=[]
  const upgrades:{entry:Entry;priority:number;index:number}[]=[]
  for(const cluster of clusters){
    let scale=0
    for(const {project,view} of cameras){
      const hit=project(cluster.center,cluster.radius)
      if(!hit)continue
      const c=view.camera
      // Use the nearest possible point on this patch, including perspective
      // magnification toward the image edges, rather than its centre depth.
      const pixels=c.kind==='orthographic'?view.height/c.height:
        view.height/(2*Math.tan(c.fov/2)*Math.max(c.near??.05,hit.depth-cluster.radius,1e-6))*
          Math.hypot(1,Math.tan(c.fov/2)*Math.hypot(1,view.width/view.height))
      scale=Math.max(scale,pixels)
    }
    if(!scale)continue
    const levels=cluster.levels
    const entry={cluster,index:0,scale}
    visible.push(entry)
    budget-=levels[0].bytes
    if(reserve?!reserve(levels[0]):budget<0)throw RangeError('Visible coarse geometry exceeds world budget')
    for(let i=1;i<levels.length;i++){
      const priority=levels[i-1].error*scale
      if(priority<=maxErrorPixels||missing.has(levels[i].id))break
      upgrades.push({entry,priority,index:i})
    }
  }
  upgrades.sort((a,b)=>b.priority-a.priority)
  for(const {entry,index} of upgrades){
    const levels=entry.cluster.levels
    if(index!==entry.index+1)continue
    const cost=levels[index].bytes-levels[index-1].bytes
    if(reserve?reserve(levels[index],levels[index-1]):cost<=budget){
      budget-=cost
      entry.index=index
    }
  }
  return visible.map(({cluster,index,scale}):ClusterSelection3D=>{
    const level=cluster.levels[index]
    return {cluster:cluster.id,level:level.id,bytes:level.bytes,errorPixels:level.error*scale}
  })
}
