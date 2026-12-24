import {BufferAttribute,BufferGeometry,DoubleSide,Mesh,MeshStandardMaterial} from 'three'
import type {Vec3} from './scene.js'
import {WorldEffect3D} from './particles.js'
import {WorldStream3D,type WorldChunk3D,type WorldLease3D} from './world-stream.js'
import {selectClusters,validateClusters,type ClusterDetail3D,type ClusterLevel3D,
  type ClusterSelection3D,type MeshCluster3D} from './cluster-detail.js'

export type {ClusterDetail3D,ClusterLevel3D,ClusterSelection3D,MeshCluster3D} from './cluster-detail.js'

export interface ClusterGeometry3D {
  positions:Float32Array
  indices:Uint16Array|Uint32Array
  /** Include authored normals to preserve smooth lighting across seams. */
  normals?:Float32Array
  uvs?:Float32Array
}

export interface MeshClusterOptions3D {
  clusters:readonly MeshCluster3D[]
  budgetBytes:number
  concurrency?:number
  load:(cluster:MeshCluster3D,level:ClusterLevel3D,signal:AbortSignal)=>Promise<WorldLease3D<ClusterGeometry3D>>
  /** A failed refinement can be retried at a lower tier. Missing base data always rejects. */
  fallback?:boolean
}

interface Request extends WorldChunk3D {cluster:MeshCluster3D;level:ClusterLevel3D}

function edge(a:string,b:string){
  return a<b?a+'|'+b:b+'|'+a
}

function boundaryPoint(p:Vec3){
  if(p.length!==3||!p.every(Number.isFinite))throw RangeError('Invalid cluster boundary')
  return p.map(Math.fround).join(',')
}

// Compare actual unpaired edges, including hard-normal splits, in local Float32
// coordinates. A subdivision or a moved seam cannot silently open a crack.
function geometry({cluster,level}:Request,{positions:p,indices,uvs,normals}:ClusterGeometry3D){
  const buffers=new Set([p.buffer,indices.buffer])
  if(normals)buffers.add(normals.buffer)
  if(uvs)buffers.add(uvs.buffer)
  const bytes=[...buffers].reduce((n,b)=>n+b.byteLength,normals?0:p.byteLength)
  if(bytes>level.bytes||!(p instanceof Float32Array)||p.length%3||!p.length||
    !(indices instanceof Uint16Array||indices instanceof Uint32Array)||indices.length%3||!indices.length||
    normals&&(!(normals instanceof Float32Array)||normals.length!==p.length||!normals.every(Number.isFinite))||
    uvs&&(!(uvs instanceof Float32Array)||uvs.length!==p.length/3*2||!uvs.every(Number.isFinite)))
    throw RangeError('Invalid or oversized cluster geometry '+level.id)
  const vertices:string[]=[]
  for(let i=0;i<p.length;i+=3){
    if(!(Math.hypot(p[i],p[i+1],p[i+2])<=cluster.radius*(1+1e-6)))
      throw RangeError('Vertex outside cluster '+level.id)
    vertices.push(p[i]+','+p[i+1]+','+p[i+2])
  }
  const edges=new Map<string,number>()
  for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
    const a=vertices[indices[i+j]],b=vertices[indices[i+(j+1)%3]]
    if(a===undefined||b===undefined||a===b)throw RangeError('Invalid cluster triangle '+level.id)
    const key=edge(a,b)
    const count=(edges.get(key)??0)+1
    if(count>2)throw RangeError('Non-manifold cluster '+level.id)
    edges.set(key,count)
  }
  for(const [a,b] of cluster.boundary){
    const key=edge(boundaryPoint(a),boundaryPoint(b))
    if(edges.get(key)!==1)throw RangeError('Missing cluster boundary '+level.id)
    edges.delete(key)
  }
  for(const n of edges.values())if(n!==2)throw RangeError('Unexpected cluster boundary '+level.id)
  const g=new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(p,3))
  g.setIndex(new BufferAttribute(indices,1))
  if(normals)g.setAttribute('normal',new BufferAttribute(normals,3))
  else g.computeVertexNormals()
  if(uvs)g.setAttribute('uv',new BufferAttribute(uvs,2))
  return g
}

class Missing extends Error{
  constructor(readonly id:string,readonly reason:unknown){super('Mesh refinement unavailable '+id)}
}

async function acquire(request:Request,load:MeshClusterOptions3D['load'],signal:AbortSignal){
  const {cluster,level}=request
  let lease:WorldLease3D<ClusterGeometry3D>
  try{lease=await load(cluster,level,signal)}
  catch(error){
    if(signal.aborted||level===cluster.levels[0])throw error
    throw new Missing(level.id,error)
  }
  try{
    signal.throwIfAborted()
    const g=geometry(request,lease.value)
    const m=new MeshStandardMaterial({color:cluster.color??0xffffff,side:DoubleSide})
    const mesh=new Mesh(g,m)
    mesh.position.fromArray(cluster.center)
    mesh.receiveShadow=mesh.castShadow=true
    return {value:mesh,release:()=>{
      mesh.removeFromParent()
      g.dispose()
      m.dispose()
      lease.release()
    }}
  }catch(error){lease.release();throw error}
}

/** Stream indexed patches of a single surface independently, without whole-model swaps.
 * Attach to the same viewport as other world effects. Keep manifests immutable. */
export class MeshClusters3D extends WorldEffect3D {
  #stream:WorldStream3D<Mesh,Request>
  #clusters:readonly MeshCluster3D[]
  #budget:number
  #fallback:boolean
  #serial=0
  #selection:ClusterSelection3D[]=[]

  constructor({clusters,budgetBytes,concurrency,load,fallback=true}:MeshClusterOptions3D){
    super()
    validateClusters(clusters)
    if(typeof load!=='function')throw TypeError('Expected mesh cluster loader')
    this.#clusters=clusters
    this.#budget=budgetBytes
    this.#fallback=fallback
    const chunks=clusters.flatMap(cluster=>cluster.levels.map(level=>({
      cluster,level,id:level.id,bytes:level.bytes,min:cluster.center,max:cluster.center
    })))
    this.#stream=new WorldStream3D({chunks,budgetBytes,concurrency,load:(item,signal)=>acquire(item,load,signal)})
  }
  get stats(){return {...this.#stream.stats,peakReservedBytes:this.#stream.peakReservedBytes}}
  current(){return this.#selection.map(s=>({...s}))}
  cancel(){this.#serial++;this.#stream.cancel()}

  async update(detail:ClusterDetail3D,signal?:AbortSignal){
    this.live()
    signal?.throwIfAborted()
    this.cancel()
    const serial=this.#serial
    const missing=new Set<string>()
    while(true){
      const selection=selectClusters(this.#clusters,detail,this.#budget,missing)
      try{
        await this.#stream.select(selection.map(s=>s.level),signal,ready=>{
          this.live()
          if(serial!==this.#serial)throw new DOMException('Superseded','AbortError')
          for(const mesh of ready.values())if(!mesh.parent)this.add(mesh)
          this.#selection=selection
        })
        return {selection:selection.map(s=>({...s})),unavailable:[...missing]}
      }catch(error){
        if(!(error instanceof Missing))throw error
        if(!this.#fallback)throw error.reason
        if(serial!==this.#serial)throw new DOMException('Superseded','AbortError')
        missing.add(error.id)
      }
    }
  }
  protected release(){this.#serial++;this.#selection=[];this.#stream.dispose()}
}
