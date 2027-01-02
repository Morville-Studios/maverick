import { LoadingScreen } from './LoadingScreen'
import { loadingActivity } from './PageActivity'

export type LoadingPhase = 'idle'|'loading'|'preparing'|'ready'|'active'|'failed'|'cancelled'
export interface LoadingOptions {
  target?: HTMLElement
  logo?: string
  logoAlt?: string
  accent?: string
  background?: string
  label?: string
  quickPlay?: boolean
  /** Inactivity budget for each task, measured in foreground milliseconds. */
  timeoutMs?: number
  concurrency?: number
  baseURL?: string
}
export class LoadingError extends Error {
  constructor(public stage: string, public assetId?: string, public reason?: unknown) {
    super('Loading ' + stage + (assetId ? ' (' + assetId + ')' : ''))
    this.name = 'LoadingError'
    Object.setPrototypeOf(this, LoadingError.prototype)
  }
}
export interface LoadingSnapshot {
  readonly phase: LoadingPhase
  readonly requestId: number
  readonly target: string
  readonly completed: number
  readonly total: number
  readonly stage: string
  readonly error?: LoadingError
  readonly warnings: readonly string[]
}
export interface LoadRequest {
  readonly ready: Promise<void>
  cancel(): void
  retry(): LoadRequest
}
export type LoadTask = (signal: AbortSignal, progress: () => void) => unknown
export type AssetKind = 'task'|'image'|'audio'|'json'|'font'
interface Item {
  id:string
  kind:AssetKind
  url:string
  optional:boolean
  task?:LoadTask
  dispose?:(value:any)=>void
  scope:string
}
export interface LoadingAdapter {
  load(kind: AssetKind,id:string,url:string,signal:AbortSignal,progress:()=>void): Promise<unknown>
  alias?(kind:AssetKind,from:string,id:string,value:unknown):unknown
  release(kind:AssetKind,id:string,value:unknown): void
}

export class LoadingBatch {
  /** @internal */
  constructor(private add:(item:Item)=>void, private scope:string) {}
  image(id:string,url:string,optional=false) { this.add({id,url,optional,kind:'image',scope:this.scope}) }
  audio(id:string,url:string,optional=false) { this.add({id,url,optional,kind:'audio',scope:this.scope}) }
  json(id:string,url:string,optional=false) { this.add({id,url,optional,kind:'json',scope:this.scope}) }
  font(id:string,url:string,optional=false) { this.add({id,url,optional,kind:'font',scope:this.scope}) }
  task(id:string,task:LoadTask,optional=false,dispose?:(value:any)=>void) {
    this.add({id,url:'',kind:'task',task,optional,dispose,scope:this.scope})
  }
  manifest(data:{images?:Record<string,string>,sounds?:Record<string,string>,version?:string,cacheBustParam?:string}) {
    const versioned = (url:string) => {
      if (!data.version || /^(data|blob):/.test(url)) return url
      const [path,hash] = url.split('#')
      return path + (path.includes('?') ? '&' : '?') + encodeURIComponent(data.cacheBustParam || 'v') + '=' + encodeURIComponent(data.version) + (hash ? '#'+hash : '')
    }
    for (const id of Object.keys(data.images || {})) this.image(id,versioned(data.images![id]))
    for (const id of Object.keys(data.sounds || {})) this.audio(id,versioned(data.sounds![id]))
  }
}

interface Entry { item:Item; scopes:Set<string>; value:unknown }
const empty: LoadingSnapshot = {phase:'idle',target:'',stage:'',completed:0,total:0,requestId:0,warnings:[]}
const shared = ''
type Declare = (batch:LoadingBatch)=>void
type Commit = (signal:AbortSignal)=>void|Promise<void>

/** Standalone managed launch for custom hosts, also used by Game.launch. */
export class LoadingSession {
  private state = empty
  private listeners = new Set<(state:LoadingSnapshot)=>void>()
  private screen: LoadingScreen
  private entries = new Map<string,Entry>()
  private pending?: AbortController
  private abandon?:()=>void
  private next = 0
  private boot = true
  private disposed = false
  private committed = false
  private readonly limit:number
  private readonly timeout:number

  constructor(private options:LoadingOptions = {}, private adapter?:LoadingAdapter) {
    this.limit = options.concurrency ?? 4
    this.timeout = options.timeoutMs ?? 30000
    if (!Number.isInteger(this.limit) || this.limit < 1 || this.limit > 64 || !Number.isFinite(this.timeout) || this.timeout <= 0)
      throw new RangeError('Invalid loading budget')
    this.screen = new LoadingScreen(options)
  }
  /** @internal */
  attach(target:HTMLElement) { this.screen.attach(target) }
  /** @internal */
  revealTransition() { this.screen.hide() }
  get snapshot() { return this.state }
  get busy() { return !!this.pending }
  has(id:string) { return this.entries.has(id) }
  get<T=unknown>(id:string):T {
    const entry = this.entries.get(id)
    if (!entry) throw new Error('Asset unavailable: '+id)
    return entry.value as T
  }
  subscribe(listener:(snapshot:LoadingSnapshot)=>void) {
    this.listeners.add(listener)
    listener(this.state)
    return () => { this.listeners.delete(listener) }
  }
  private emit(change:Partial<LoadingSnapshot>) {
    const state = this.state = Object.freeze({...this.state,...change})
    this.screen.show(state)
    this.listeners.forEach(listener => {
      if (this.state === state) {
        try { listener(state) } catch (error) { console.error(error) }
      }
    })
  }
  private release(item:Item,value:unknown) {
    if (item.kind === 'task') item.dispose?.(value)
    else if (this.adapter) this.adapter.release(item.kind,item.id,value)
    else if (item.kind === 'font') (document.fonts as FontFaceSet & Set<FontFace>).delete(value as FontFace)
  }
  private drop(id:string,entry:Entry) {
    this.entries.delete(id)
    try { this.release(entry.item,entry.value) } catch (error) { console.error(error) }
  }
  /** Release a scene after its exit hooks have finished. */
  releaseScene(id:string) {
    if (!id) return
    this.entries.forEach((entry,key) => {
      if (entry.scopes.delete(id) && !entry.scopes.size) this.drop(key,entry)
    })
  }
  private async load(item:Item,signal:AbortSignal,pulse:()=>void) {
    if (item.task) return item.task(signal,pulse)
    if (this.adapter) return this.adapter.load(item.kind,item.id,item.url,signal,pulse)
    if (item.kind === 'font') {
      const font = await new FontFace(item.id,'url('+JSON.stringify(item.url)+')').load()
      if (!signal.aborted) (document.fonts as FontFaceSet & Set<FontFace>).add(font)
      return font
    }
    if (item.kind === 'image') {
      const image = new Image()
      image.src = item.url
      await image.decode()
      return image
    }
    const response = await fetch(item.url,{signal})
    if (!response.ok) throw Error('HTTP '+response.status)
    return item.kind === 'json' ? response.json() : response.arrayBuffer()
  }

  run(target:string,declare:Declare,commit:Commit=()=>{},common?:Declare):LoadRequest {
    if (this.disposed || !target || this.committed || this.state.phase === "ready" || this.state.error?.stage === "commit") throw Error('Invalid loading request')
    const boot = this.boot
    const previous = this.abandon
    this.pending?.abort()
    previous?.()
    const controller = this.pending = new AbortController()
    const signal = controller.signal
    const requestId = ++this.next
    const valid = () => !signal.aborted && this.pending === controller
    const check = () => { if (!valid()) throw new LoadingError('cancelled') }
    const fresh = new Set<string>()
    this.entries.forEach((entry,id)=>{ if (!entry.scopes.size) fresh.add(id) })
    const rejectStale = () => fresh.forEach(id => {
      const entry = this.entries.get(id)
      if (entry && !entry.scopes.size) this.drop(id,entry)
    })
    this.abandon = rejectStale
    const cancel = () => {
      if (!valid() || this.committed || this.state.phase === 'ready' || this.state.error?.stage === 'commit') return
      controller.abort()
      rejectStale()
      this.pending = this.abandon = undefined
      this.screen.close()
      this.emit({phase:'cancelled',stage:'cancelled'})
    }
    const retry = ():LoadRequest => {
      if (!valid() || this.state.phase !== 'failed' || this.state.error?.stage === 'commit') throw Error('Request cannot retry')
      this.abandon = undefined
      return this.run(target,declare,commit,common)
    }
    const gate = this.screen.start(boot,()=>{ if (this.state.error?.stage === 'commit') location.reload(); else retry() },cancel)
    const items = new Map<string,Item>()
    const owners = new Map<string,Set<string>>()
    let sealed = false
    const add = (item:Item) => {
      if (sealed || !item.id || (!item.task && !item.url)) throw new LoadingError('declaration',item.id)
      if (item.url && (this.options.baseURL || typeof document !== 'undefined'))
        item.url = new URL(item.url,this.options.baseURL || document.baseURI).href
      const prior = items.get(item.id) || this.entries.get(item.id)?.item
      if (prior && (prior.kind !== item.kind || prior.url !== item.url || (item.task && prior.scope !== item.scope)))
        throw new LoadingError('conflict',item.id)
      if (!owners.has(item.id)) owners.set(item.id,new Set())
      owners.get(item.id)!.add(item.scope)
      if (!items.has(item.id) || !item.optional) items.set(item.id,item)
    }
    this.emit({...empty,target,requestId,phase:'loading',stage:'declaration'})
    const activity = loadingActivity(signal)
    const perform = async () => {
      while (activity.paused && valid()) await activity.wait()
      check()
      for (const [hook,scope] of [[common,shared],[declare,target]] as const) {
        const result:unknown = hook?.(new LoadingBatch(add,scope))
        if (result && typeof (result as Promise<unknown>).then === 'function') {
          sealed = true
          void Promise.resolve(result).catch(()=>{})
          throw new LoadingError('asynchronous declaration')
        }
      }
      sealed = true
      // One download and decode per canonical URL. Different IDs remain independent leases.
      const groups = new Map<string,Item[]>()
      items.forEach(item=>{
        const key = item.kind + ':' + (item.kind === 'task' || item.kind === 'font' ? item.id : item.url)
        if (!groups.has(key)) groups.set(key,[])
        groups.get(key)!.push(item)
      })
      const list = Array.from(groups.values())
      this.emit({total:list.length,stage:'assets'})
      let cursor = 0
      const worker = async () => {
        while (cursor < list.length) {
          while (activity.paused && valid()) await activity.wait()
          check()
          if (cursor >= list.length) return
          const group = list[cursor++]
          const item = group.find(it=>!it.optional) || group[0]
          if (item.url && item.kind !== 'font' && !this.entries.has(item.id)) {
            const cached = Array.from(this.entries.values()).find(e=>e.item.kind===item.kind && e.item.url===item.url)
            if (cached) {
              const value = this.adapter?.alias ? this.adapter.alias(item.kind,cached.item.id,item.id,cached.value) : cached.value
              this.entries.set(item.id,{item,value,scopes:new Set()})
              fresh.add(item.id)
            }
          }
          if (!this.entries.has(item.id)) {
            const task = new AbortController()
            const abort = () => task.abort()
            signal.addEventListener('abort',abort)
            const deadline = activity.deadline(this.timeout,abort)
            try {
              const value = await new Promise<unknown>((resolve,reject)=>{
                task.signal.addEventListener('abort',()=>reject(new LoadingError(signal.aborted?'cancelled':'timeout',item.id)),{once:true})
                this.load(item,task.signal,deadline.pulse).then(result=>{
                  if (task.signal.aborted) this.release(item,result)
                  else resolve(result)
                },reject)
              })
              if (!valid()) { this.release(item,value); check() }
              this.entries.set(item.id,{item,value,scopes:new Set()})
              fresh.add(item.id)
            } catch (error) {
              check()
              if (!item.optional) throw error instanceof LoadingError ? error : new LoadingError('asset',item.id,error)
              this.emit({warnings:[...this.state.warnings,item.id]})
            } finally {
              deadline.dispose()
              signal.removeEventListener('abort',abort)
            }
          }
          check()
          const source = this.entries.get(item.id)
          for (const alias of group) {
            if (!source || this.entries.has(alias.id)) continue
            const value = this.adapter?.alias ? this.adapter.alias(alias.kind,item.id,alias.id,source.value) : source.value
            this.entries.set(alias.id,{item:alias,value,scopes:new Set()})
            fresh.add(alias.id)
          }
          this.emit({completed:this.state.completed+1})
        }
      }
      const results = await Promise.all(Array.from({length:Math.min(list.length,this.limit)},()=>worker().then(()=>undefined,error=>error)))
      while (activity.paused && valid()) await activity.wait()
      check()
      const failure = results.find(Boolean)
      if (failure) throw failure
      this.emit({phase:'preparing',stage:'commit'})
      check()
      this.committed = true
      try { await commit(signal) }
      catch (error) { throw new LoadingError('commit',undefined,error) }
      finally { this.committed = false }
      check()
      owners.forEach((scopes,id)=>scopes.forEach(scope=>this.entries.get(id)?.scopes.add(scope)))
      this.emit({phase:'ready',stage:'presentation'})
      await gate
      while (activity.paused && valid()) await activity.wait()
      check()
      this.boot = false
      this.pending = this.abandon = undefined
      this.screen.close()
      this.emit({phase:'active',stage:'active'})
    }
    const ready = Promise.resolve().then(perform).finally(activity.release).catch(error=>{
      check()
      this.entries.forEach((entry,id)=>{ if(!entry.scopes.size) fresh.add(id) })
      const failure = error instanceof LoadingError ? error : new LoadingError('declaration',undefined,error)
      this.emit({phase:'failed',stage:failure.stage,error:failure})
      throw failure
    })
    // The presenter can own retry even when a caller only observes snapshots.
    void ready.catch(()=>{})
    return {ready,cancel,retry}
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    this.pending?.abort()
    if (this.pending) this.emit({phase:'cancelled',stage:'cancelled'})
    this.pending = this.abandon = undefined
    this.screen.close()
    this.entries.forEach((entry,id)=>this.drop(id,entry))
    this.listeners.clear()
  }
}
