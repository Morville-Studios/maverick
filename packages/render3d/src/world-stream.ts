import { StaticChunks3D } from './static-chunks.js'
import type { CharacterObstacle3D as Bounds } from './character.js'

export interface WorldChunk3D extends Bounds {
  id:string
  /** Estimated footprint used for prefetch admission. */
  bytes:number
}
export interface WorldLease3D<T> {
  value:T
  /** Release this lease only. Shared assets can remain alive for other leases. */
  release():void
}
export interface StreamOptions3D<T,C extends WorldChunk3D> {
  chunks: readonly C[]
  load:(chunk:C,signal:AbortSignal)=>Promise<WorldLease3D<T>>
  budgetBytes:number
  concurrency?:number
  cellSize?:number
}

/** Keep the previous playable region until all requested replacements are ready.
 * One update per region change. The loader owns decoding, authentication and storage.
 */
export class WorldStream3D<T,C extends WorldChunk3D=WorldChunk3D> {
  private readonly index:StaticChunks3D<C>
  private readonly byId=new Map<string,C>()
  private readonly budget:number
  private reserved=0
  private peak=0
  private readonly limit:number
  private readonly load:StreamOptions3D<T,C>['load']
  private readonly waiting=new Set<()=>void>()
  private loading=0
  private resident=new Map<C,WorldLease3D<T>>()
  private visible:C[]=[]
  private pending?:AbortController
  private disposed=false

  constructor({chunks,load,budgetBytes,concurrency=4,cellSize}:StreamOptions3D<T,C>){
    if(!Number.isSafeInteger(budgetBytes)||budgetBytes<=0||!Number.isSafeInteger(concurrency)||
      concurrency<1||concurrency>64||typeof load!=='function')throw new RangeError('Invalid world stream settings')
    for(const chunk of chunks){
      if(!chunk.id||this.byId.has(chunk.id)||!Number.isSafeInteger(chunk.bytes)||chunk.bytes<0)
        throw new RangeError('Invalid world chunk')
      this.byId.set(chunk.id,chunk)
    }
    this.index=new StaticChunks3D(chunks,cellSize)
    this.load=load
    this.budget=budgetBytes
    this.limit=concurrency
  }

  /** Largest combined manifest estimate for loading, staged and resident leases. */
  get peakReservedBytes(){return this.peak}

  get stats(){
    let bytes=0
    for(const chunk of this.resident.keys())bytes+=chunk.bytes
    return {visible:this.visible.length,resident:this.resident.size,bytes,loading:this.loading,queued:this.waiting.size}
  }

  /** Fresh map in manifest order. Values remain borrowed until the next successful update. */
  current(){
    return new Map(this.visible.map(chunk=>[chunk.id,this.resident.get(chunk)!.value]))
  }

  private async acquire(chunk:C,signal:AbortSignal){
    // Reserve one resident set and at most one replacement, even if an
    // abandoned decoder ignores abort. Release wakes byte-limited waiters.
    while(this.loading>=this.limit||this.reserved+chunk.bytes>2*this.budget){
      signal.throwIfAborted()
      await new Promise<void>(resolve=>{
        const wake=()=>{
          this.waiting.delete(wake)
          signal.removeEventListener('abort',wake)
          resolve()
        }
        this.waiting.add(wake)
        signal.addEventListener('abort',wake,{once:true})
      })
    }
    signal.throwIfAborted()
    this.loading++
    this.reserved+=chunk.bytes
    this.peak=Math.max(this.peak,this.reserved)
    try {
      const lease=await this.load(chunk,signal)
      if(signal.aborted){lease.release();signal.throwIfAborted()}
      return {value:lease.value,release:()=>{
        this.reserved-=chunk.bytes
        for(const wake of this.waiting)wake()
        lease.release()
      }}
    }catch(error){
      this.reserved-=chunk.bytes
      throw error
    }finally{
      this.loading--
      for(const wake of this.waiting)wake()
    }
  }

  /** A failed or superseded transaction cannot displace the last successful one.
   * Pass predicted bounds only for assets whose availability you want to await.
   */
  async update(current:Bounds,ahead:Bounds=current,signal?:AbortSignal){
    if(this.disposed)throw new Error('World stream disposed')
    signal?.throwIfAborted()
    this.cancel()
    const {visible,prefetch}=this.index.schedule(current,ahead)
    return this.commit(visible,prefetch,signal)
  }

  /** Explicit residency for per-cluster detail or stitched cell selection.
   * Inspect the complete ordered set synchronously before activation. Throwing
   * keeps previous leases live. Borrowed values are owned by the stream.
   */
  async select(ids:readonly string[],signal?:AbortSignal,prepare?:(values:ReadonlyMap<string,T>)=>void){
    if(this.disposed)throw new Error('World stream disposed')
    signal?.throwIfAborted()
    this.cancel()
    if(new Set(ids).size!==ids.length)throw RangeError('Duplicate world chunk')
    const visible=ids.map(id=>{
      const chunk=this.byId.get(id)
      if(!chunk)throw RangeError('Unknown world chunk '+id)
      return chunk
    })
    return this.commit(visible,[],signal,prepare)
  }

  private async commit(visible:C[],prefetch:C[],signal?:AbortSignal,prepare?:(values:ReadonlyMap<string,T>)=>void){
    let remaining=this.budget
    for(const item of visible){
      remaining-=item.bytes
      if(remaining<0)throw new RangeError('Visible region exceeds world budget')
    }
    const target=[...visible]
    for(const item of prefetch)if(item.bytes<=remaining){remaining-=item.bytes;target.push(item)}
    const controller=this.pending=new AbortController()
    const stop=()=>controller.abort(signal?.reason)
    signal?.addEventListener('abort',stop,{once:true})
    const added=new Map<C,WorldLease3D<T>>()
    const previous=this.resident
    let next=0
    const worker=async()=>{
      while(next<target.length){
        controller.signal.throwIfAborted()
        const chunk=target[next++]
        if(!previous.has(chunk)){
          const lease=await this.acquire(chunk,controller.signal)
          if(controller.signal.aborted){lease.release();controller.signal.throwIfAborted()}
          added.set(chunk,lease)
        }
      }
    }
    try{
      const cancelled=new Promise<never>((_,reject)=>{
        controller.signal.addEventListener('abort',()=>reject(controller.signal.reason),{once:true})
      })
      await Promise.race([Promise.all(Array.from({length:Math.min(this.limit,target.length)},worker)),cancelled])
      controller.signal.throwIfAborted()
      const ready=new Map(target.map(chunk=>[chunk,previous.get(chunk)??added.get(chunk)!]))
      if(prepare){
        const result:unknown=prepare(new Map(visible.map(c=>[c.id,ready.get(c)!.value])))
        if(result instanceof Promise)throw TypeError('World preparation must be synchronous')
        controller.signal.throwIfAborted()
      }
      this.resident=ready
      this.visible=visible
    }catch(error){
      controller.abort()
      for(const lease of added.values())lease.release()
      throw error
    }finally{
      signal?.removeEventListener('abort',stop)
      if(this.pending===controller)this.pending=undefined
    }
    for(const [chunk,lease] of previous)if(!this.resident.has(chunk))lease.release()
    return this.current()
  }

  cancel(){this.pending?.abort()}
  /** Drop speculative leases only. In-flight reservations count until cancellation settles. */
  trim(targetBytes:number){
    if(!Number.isSafeInteger(targetBytes)||targetBytes<0)throw RangeError('Invalid stream target')
    this.cancel()
    const visible=new Set(this.visible)
    for(const [chunk,lease] of this.resident){
      if(this.reserved<=targetBytes)break
      if(visible.has(chunk))continue
      this.resident.delete(chunk)
      lease.release()
    }
    return {bytes:this.reserved,unmetBytes:Math.max(0,this.reserved-targetBytes)}
  }
  dispose(){
    if(this.disposed)return
    this.disposed=true
    this.cancel()
    this.visible=[]
    for(const lease of this.resident.values())lease.release()
    this.resident.clear()
  }
}
