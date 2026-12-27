import { BufferAttribute, BufferGeometry, type Mesh, type SkinnedMesh } from 'three'
import { assetHash } from './cast-library.js'

interface Surface {
  positions:Float32Array
  indices:Uint32Array
}
interface Result extends Surface {workerMs:number}
/** Structural boundary keeps Three.js declaration packages optional for other consumers. */
export interface StaticGeometry3D {
  readonly isBufferGeometry:true
  dispose():void
}
export interface StaticDetailOptions3D<G extends StaticGeometry3D=StaticGeometry3D> {
  /** An offline level always wins and stays owned by the caller. */
  authored?:G
  /** Fraction of source vertices to retain, from 0.25 through 0.95. */
  keep?:number
  signal?:AbortSignal
}
export interface StaticDetailResult3D<G extends StaticGeometry3D=StaticGeometry3D> {
  geometry:G
  source:'authored'|'worker'|'cache'
  workerMs:number
  geometryBytes:number
}

const version='three-r180-simplify-1'
const size=(s:Surface)=>s.positions.byteLength+s.indices.byteLength
function geometry(s:Surface){
  const output=new BufferGeometry()
  output.setAttribute('position',new BufferAttribute(s.positions,3))
  output.setIndex(new BufferAttribute(s.indices,1))
  return output
}

function inspect(mesh:Mesh):Surface {
  const g=mesh.geometry,p=g.getAttribute('position'),index=g.index
  if((mesh as SkinnedMesh).isSkinnedMesh || mesh.animations.length || Object.keys(g.morphAttributes).length)
    throw Error('Use authored levels for animated, skinned or morphed meshes')
  if(mesh.type!=='Mesh'||'isInstancedMesh' in mesh||'isBatchedMesh' in mesh||Array.isArray(mesh.material)||g.groups.length||
    mesh.material.type!=='MeshBasicMaterial'||mesh.material.vertexColors||
    Object.values(mesh.material).some(value=>value?.isTexture))
    throw Error('Expected one static, untextured MeshBasicMaterial surface')
  if(!index||!p||!(p instanceof BufferAttribute)||p.itemSize!==3||p.normalized||
    !(p.array instanceof Float32Array)||Object.keys(g.attributes).length!==1||
    g.drawRange.start!==0||g.drawRange.count<index.count)
    throw Error('Require indexed positions only. Bake authored levels for UV or normal seams')
  if(p.count<8||p.count>16384||index.count>98304||index.count%3||index.count<12)
    throw Error('Unsupported static detail size')
  return {positions:p.array.slice(),indices:new Uint32Array(index.array)}
}

/** One worker at a time. Returned generated geometry is independent and caller-owned. */
export class StaticDetailCache3D {
  private readonly entries=new Map<string,Result>()
  private bytes=0
  private busy=false
  constructor(private readonly worker:()=>Worker,private readonly maxBytes=4*1024*1024) {
    if(!Number.isSafeInteger(maxBytes)||maxBytes<1)throw Error('Invalid detail cache limit')
  }
  get residentBytes(){return this.bytes}
  clear(){this.entries.clear();this.bytes=0}

  prepare<G extends StaticGeometry3D>(mesh:{readonly isMesh:true;geometry:G},options?:StaticDetailOptions3D<G>):Promise<StaticDetailResult3D<G>>
  async prepare(mesh:Mesh,{authored,keep=.5,signal}:StaticDetailOptions3D<BufferGeometry>={}):Promise<StaticDetailResult3D<BufferGeometry>>{
    signal?.throwIfAborted()
    if(authored){
      const bytes=Object.values(authored.attributes).reduce((sum,a)=>sum+a.array.byteLength,authored.index?.array.byteLength??0)
      return {source:'authored',geometry:authored,workerMs:0,geometryBytes:bytes}
    }
    if(!Number.isFinite(keep)||keep<.25||keep>.95)throw Error('Invalid detail ratio')
    if(this.busy)throw Error('Await the current detail request before starting another')
    this.busy=true
    try{
      const surface=inspect(mesh)
      const remove=Math.min(surface.positions.length/3-4,Math.ceil(surface.positions.length/3*(1-keep)))
      const key=[version,remove,await assetHash(surface.positions.buffer as ArrayBuffer),
        await assetHash(surface.indices.buffer as ArrayBuffer)].join(':')
      signal?.throwIfAborted()
      const cached=this.entries.get(key)
      const value=cached??await this.generate(surface,remove,signal)
      signal?.throwIfAborted()
      const geometryBytes=size(value)
      if(!cached&&geometryBytes<=this.maxBytes){
        while(this.bytes+geometryBytes>this.maxBytes){
          const [id,item]=this.entries.entries().next().value!
          this.entries.delete(id)
          this.bytes-=size(item)
        }
        this.entries.set(key,value)
        this.bytes+=geometryBytes
      }
      return {source:cached?'cache':'worker',geometry:geometry({
        positions:value.positions.slice(),indices:value.indices.slice()
      }),geometryBytes,workerMs:cached?0:value.workerMs}
    } finally {this.busy=false}
  }

  private async generate(surface:Surface,remove:number,signal?:AbortSignal) {
    const worker=this.worker()
    let cancel!:()=>void
    let timer:ReturnType<typeof setTimeout>|undefined
    try {
      return await new Promise<Result>((resolve,reject)=>{
        timer=setTimeout(()=>reject(Error('Detail time limit')),15000)
        cancel=()=>reject(signal?.reason)
        signal?.addEventListener('abort',cancel,{once:true})
        signal?.throwIfAborted()
        worker.onerror=e=>reject(Error(e.message))
        worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data)
        worker.postMessage({...surface,remove},[surface.positions.buffer,surface.indices.buffer])
      })
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort',cancel)
      worker.terminate()
    }
  }
}

// Decline split vertices, open boundaries, non-manifold edges and degenerate faces.
function closed({positions:p,indices}:Surface) {
  const unique=new Set<string>(),edges=new Set<number>(),n=p.length/3
  for(let i=0;i<p.length;i+=3){
    const xyz=p.subarray(i,i+3),key=xyz.join(',')
    if(!xyz.every(Number.isFinite)||unique.has(key))throw Error('Invalid position or seam')
    unique.add(key)
  }
  for(let i=0;i<indices.length;i++){
    const a=indices[i],b=indices[i%3===2?i-2:i+1]
    const key=a*n+b
    if(a>=n||a===b||edges.has(key))throw Error('Invalid static surface')
    edges.add(key)
  }
  if(!edges.size)throw Error('Empty static surface')
  for(const key of edges)
    if(!edges.has((key%n)*n+Math.floor(key/n)))throw Error('Open static surface')
}

/** Call only inside a dedicated module worker created by the game bundler. */
export function installStaticDetailWorker3D() {
  if(typeof document!=='undefined'||typeof self==='undefined')throw Error('Dedicated worker required')
  const scope=self as unknown as {
    onmessage:(message:MessageEvent<Surface&{remove:number}>)=>void
    postMessage:(message:unknown,transfer?:ArrayBufferLike[])=>void
  }
  scope.onmessage=async({data})=>{
    try{
      const start=performance.now()
      const {SimplifyModifier}=await import('three/addons/modifiers/SimplifyModifier.js')
      closed(data)
      const reduced=new SimplifyModifier().modify(geometry(data),data.remove)
      const result={positions:reduced.getAttribute('position').array as Float32Array,
        indices:new Uint32Array(reduced.index!.array)}
      closed(result)
      if(result.indices.length>=data.indices.length)throw Error('No useful reduction')
      scope.postMessage({...result,workerMs:performance.now()-start},[result.positions.buffer,result.indices.buffer])
    }catch(error){scope.postMessage({error:String(error)})}
  }
}
