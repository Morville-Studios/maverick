import type {Mesh} from 'three'
import type {WorldCell3D} from './world-cells.js'
import type {DetailView3D} from './detail.js'
import type {TextureTile3D} from './texture-pages.js'
import {type TextureHandle3D,textureHandles} from './material-program.js'
import {WorldEffect3D} from './particles.js'
import {selectClusters,validateClusters,type ClusterLevel3D,type ClusterDetail3D,
  type MeshCluster3D,type ClusterSelection3D} from './cluster-detail.js'
import {acquireCluster,type MeshClusterOptions3D} from './mesh-clusters.js'
import {WorldStream3D,type WorldLease3D,type WorldChunk3D} from './world-stream.js'
import {sub,add,mul} from './rig-math.js'

export interface ScenePage3D extends TextureTile3D {
  id:string
  /** Decoded payload upper bound. */
  bytes:number
}
export interface SceneCluster3D extends MeshCluster3D {
  cell?:string
  levels:readonly (ClusterLevel3D & {page?:string})[]
}
export interface SceneStreamOptions3D<T> {
  clusters:readonly SceneCluster3D[]
  /** Hard ceiling across previous, staged, resident and abandoned in-flight payloads. */
  budgetBytes:number
  concurrency?:number
  load:MeshClusterOptions3D['load']
  pages?:readonly ScenePage3D[]
  loadPage?:(page:ScenePage3D,signal:AbortSignal)=>Promise<WorldLease3D<TextureHandle3D>>
  cells?:readonly WorldCell3D[]
  loadCell?:(cell:WorldCell3D,signal:AbortSignal)=>Promise<WorldLease3D<T> & {bytes:number}>
}
type Resource=WorldChunk3D & (
  {kind:'mesh';cluster:SceneCluster3D;level:ClusterLevel3D}|
  {kind:'page';page:ScenePage3D}|
  {kind:'cell';cell:WorldCell3D})
type Payload<T>={mesh:Awaited<ReturnType<typeof acquireCluster>>['value']}|{texture:TextureHandle3D}|{cell:T}

function predict(views:readonly DetailView3D[],previous:readonly DetailView3D[],factor:number){
  return views.map(({camera,width,height},i)=>{
    const shift=mul(sub(camera.position,previous[i].camera.position),factor)
    return {width,height,camera:{...camera,position:add(camera.position,shift),target:add(camera.target,shift)}}
  })
}

// Deduplicate shared pages and cells. Replace a tier only if its complete
// resource bundle fits, without temporarily charging both in the new region.
function residency(bundles:Map<string,Resource[]>,limit:number){
  const uses=new Map<Resource,number>()
  let bytes=0
  function adjust(level:ClusterLevel3D,delta:number){
    for(const asset of bundles.get(level.id)!){
      const count=(uses.get(asset)??0)+delta
      if(!count){uses.delete(asset);bytes-=asset.bytes}
      else {
        if(count===1&&delta===1)bytes+=asset.bytes
        uses.set(asset,count)
      }
    }
  }
  function reserve(level:ClusterLevel3D,previous?:ClusterLevel3D){
    if(previous)adjust(previous,-1)
    adjust(level,1)
    if(bytes<=limit)return true
    adjust(level,-1)
    if(previous)adjust(previous,1)
    return false
  }
  return {uses,reserve}
}

/** One camera-driven transaction for authored mesh tiers, texture pages and cell data.
 * Use the returned selection only after update resolves. Keep rendering the previous
 * view during a distant cut. Regions may overlap. Provide all eyes and relevant views. */
export class SceneStream3D<T=unknown> extends WorldEffect3D {
  #stream:WorldStream3D<Payload<T>,Resource>
  #bundles=new Map<string,Resource[]>()
  #clusters:readonly SceneCluster3D[]
  #budget:number
  #previous?:{seconds:number;views:readonly DetailView3D[]}
  #selection:ClusterSelection3D[]=[]
  #active=new Set<Mesh>()
  #cells=new Map<string,T>()
  #prefetch=0
  #serial=0
  #failures=new WeakMap<Error,string>()

  constructor(options:SceneStreamOptions3D<T>){
    super()
    const {clusters,budgetBytes,concurrency,load,loadPage,loadCell}=options
    validateClusters(clusters)
    if(!Number.isSafeInteger(budgetBytes)||budgetBytes<2||typeof load!=='function')
      throw RangeError('Invalid scene budget or loader')
    this.#clusters=clusters
    // WorldStream reserves at most two complete sets, including decoders ignoring abort.
    this.#budget=Math.floor(budgetBytes/2)
    const pages=new Map(options.pages?.map(page=>[page.id,page]))
    const cells=new Map(options.cells?.map(cell=>[cell.id,cell]))
    if(pages.size!==(options.pages?.length??0)||cells.size!==(options.cells?.length??0))
      throw RangeError('Duplicate scene page or cell')
    const assets=new Map<string,Resource>()
    function bind(resource:Resource){
      if(assets.has(resource.id))throw RangeError('Duplicate scene resource '+resource.id)
      assets.set(resource.id,resource)
      return resource
    }
    for(const cluster of clusters)for(const level of cluster.levels){
      const bounds={min:cluster.center,max:cluster.center}
      const mesh=bind({...bounds,id:'mesh/'+level.id,kind:'mesh',cluster,level,bytes:level.bytes})
      const bundle=[mesh]
      if(level.page!==undefined){
        const page=pages.get(level.page)
        if(!page||!page.id||!loadPage)throw RangeError('Missing texture page '+level.page)
        const id='page/'+page.id
        bundle.push(assets.get(id)??bind({...bounds,id,kind:'page',page,bytes:page.bytes}))
      }
      if(cluster.cell!==undefined){
        const cell=cells.get(cluster.cell)
        if(!cell||!cell.id||!loadCell)throw RangeError('Missing world cell '+cluster.cell)
        const id='cell/'+cell.id
        bundle.push(assets.get(id)??bind({...bounds,id,kind:'cell',cell,bytes:cell.bytes}))
      }
      this.#bundles.set(level.id,bundle)
    }
    async function acquire(item:Resource,signal:AbortSignal):Promise<WorldLease3D<Payload<T>>>{
      if(item.kind==='mesh'){
        const lease=await acquireCluster(item,load,signal)
        return {value:{mesh:lease.value},release:()=>lease.release()}
      }
      if(item.kind==='page'){
        const lease=await loadPage!(item.page,signal)
        if(!textureHandles.has(lease.value)||lease.value.bytes>item.bytes){
          lease.release()
          throw RangeError('Invalid or oversized texture '+item.page.id)
        }
        return {value:{texture:lease.value},release:()=>lease.release()}
      }
      const lease=await loadCell!(item.cell,signal)
      if(!Number.isSafeInteger(lease.bytes)||lease.bytes<0||lease.bytes>item.bytes){
        lease.release()
        throw RangeError('Invalid or oversized cell '+item.cell.id)
      }
      return {value:{cell:lease.value},release:()=>lease.release()}
    }
    this.#stream=new WorldStream3D<Payload<T>,Resource>({
      chunks:[...assets.values()],concurrency,budgetBytes:this.#budget,
      load:async(item,signal)=>{
        try{return await acquire(item,signal)}
        catch(error){
          if(error instanceof Error)this.#failures.set(error,item.id)
          throw error
        }
      }
    })
  }

  get stats(){return {...this.#stream.stats,visible:this.#selection.length,visibleCells:this.#cells.size,
    prefetched:this.#prefetch,peakReservedBytes:this.#stream.peakReservedBytes}}
  current(){return {selection:this.#selection.map(s=>({...s})),cells:new Map(this.#cells)}}
  cancel(){this.#serial++;this.#stream.cancel()}
  protected release(){
    this.cancel()
    this.#stream.dispose()
    this.#selection=[];this.#cells.clear();this.#active.clear();this.#prefetch=0;this.#previous=undefined
  }

  /** seconds is the current simulation time. lookAhead is a prediction horizon in seconds.
   * Use zero for a hard cut. Predictions are never shown before entering the view. */
  async update(detail:ClusterDetail3D & {seconds:number;lookAhead?:number},signal?:AbortSignal){
    this.live()
    signal?.throwIfAborted()
    this.cancel()
    const serial=this.#serial,{seconds,lookAhead=.35,views}=detail
    if(!Number.isFinite(seconds)||!Number.isFinite(lookAhead)||lookAhead<0)throw RangeError('Invalid scene time')
    const previous=this.#previous
    const ahead=lookAhead&&previous&&seconds>previous.seconds&&previous.views.length===views.length?
      predict(views,previous.views,lookAhead/(seconds-previous.seconds)):undefined
    const {reserve,uses}=residency(this.#bundles,this.#budget)
    const selected=selectClusters(this.#clusters,detail,this.#budget,new Set(),reserve)
    const active=new Set(selected.map(s=>s.cluster))
    const required=[...uses.keys()]
    if(ahead){
      const future=this.#clusters.filter(c=>!active.has(c.id))
      const forecast=selectClusters(future,{views:ahead,maxErrorPixels:Number.MAX_VALUE},Infinity,new Set())
      for(const item of forecast)reserve({id:item.level,error:0,bytes:item.bytes})
    }
    const snapshot=structuredClone(views)
    const commit=(resources:Resource[])=>this.#stream.select(resources.map(r=>r.id),signal,ready=>{
      const cells=new Map<string,T>(),meshes=new Set<Mesh>()
      for(const choice of selected){
        const bundle=this.#bundles.get(choice.level)!
        const model=ready.get(bundle[0].id)!
        if(!('mesh' in model))throw Error('Invalid scene mesh')
        const mesh=model.mesh
        for(const resource of bundle.slice(1)){
          const asset=ready.get(resource.id)!
          if('cell' in asset&&resource.kind==='cell')cells.set(resource.cell.id,asset.cell)
          if('texture' in asset){
            const map=textureHandles.get(asset.texture)
            if(!map||!mesh.geometry.getAttribute('uv'))throw RangeError('Missing UVs or texture for '+choice.level)
            mesh.material.map=map
          }
        }
        meshes.add(mesh)
      }
      for(const mesh of this.#active)if(!meshes.has(mesh))mesh.removeFromParent()
      for(const mesh of meshes)if(!this.#active.has(mesh))this.add(mesh)
      this.#active=meshes;this.#cells=cells;this.#selection=selected
      this.#prefetch=resources.length-required.length
      this.#previous={seconds,views:snapshot}
    })
    try{await commit([...uses.keys()])}
    catch(error){
      const failed=error instanceof Error&&this.#failures.get(error)
      if(!failed||signal?.aborted||serial!==this.#serial||required.some(r=>r.id===failed))throw error
      await commit(required)
    }
    if(serial!==this.#serial)throw new DOMException('Superseded','AbortError')
    return this.current()
  }
}
