import { AppUpdateResult, VersionChecker, VersionCheckerOptions } from './PersistenceAndAssets'
import { contentDigest } from './ContentCatalog'
import { VerifiedAssetReads } from './VerifiedAssetReads'
import { changeRevision, checkStartup, currentRevision, type GameRevisionChange } from './GameRevision'
export type { GameRevision, GameRevisionChange } from './GameRevision'

export interface GameAssetDeliveryOptions extends VersionCheckerOptions {
  /** Stable, origin-unique project ID. Only the exact cacheName belongs to this repair. */
  gameId: string
  /** Require a matching game and a checked startup manifest before refreshing. */
  requireManifest?: boolean
  onCheck?: (result:AppUpdateResult) => void
  onError?: (error:unknown) => void
  reload?: () => void | Promise<void>
}

export interface GameRefreshOptions {
  /** Return true only when progress is secure and the session may safely exit. */
  checkpoint: (update:AppUpdateResult) => boolean | Promise<boolean>
  /** Explicit user consent to remove this game's Cache Storage entry, even at the same version. */
  repair?: boolean
}

/** Uses VersionChecker for deployment discovery. No check or timer ever initiates a reload. */
export class GameAssetDelivery {
  readonly cacheName:string
  private readonly checker:VersionChecker
  private readonly fetcher:typeof fetch
  private readonly reads:VerifiedAssetReads
  private inFlight?:Promise<AppUpdateResult>
  private timer?:ReturnType<typeof setInterval>
  private applying = false
  private disposed = false
  private checked?:number
  private controller?:AbortController
  private revisionController?:AbortController

  constructor(private readonly options:GameAssetDeliveryOptions) {
    if (!options.gameId.trim() || !options.currentVersion.trim()) throw Error('Missing game or build ID')
    const ms = options.pollIntervalMs ?? 0
    if (ms !== 0 && (!Number.isSafeInteger(ms) || ms < 10000 || ms > 2147483647))
      throw Error('Use manual checks or a polling interval of at least 10 seconds')
    this.cacheName = 'maverick:assets:' + encodeURIComponent(options.gameId)
    this.fetcher = options.fetcher ?? fetch.bind(globalThis)
    this.reads = new VerifiedAssetReads(this.cacheName,this.fetcher)
    this.checker = new VersionChecker({
      currentVersion:options.currentVersion, versionUrl:options.versionUrl,
      fetcher:(url,init)=>this.fetcher(url,{...init,signal:this.controller?.signal})
    })
  }

  get lastCheck() { return this.checked }

  /** Read and verify all startup bytes from the last committed installation. Never fetches. */
  async currentRevision(compatibility:string) {
    if (this.disposed) throw Error('Delivery disposed')
    return currentRevision(this.options.gameId,compatibility)
  }

  /** Install a complete startup from version.json. Returns undefined when checkpoint declines. */
  installRevision(options:GameRevisionChange) { return this.activate(options,false) }

  /** Restore the previous complete startup without using the network. */
  rollbackRevision(options:GameRevisionChange) { return this.activate(options,true) }

  private async activate(options:GameRevisionChange,rollback:boolean) {
    if (this.disposed) throw Error('Delivery disposed')
    if (this.applying) throw Error('Refresh already in progress')
    options.signal?.throwIfAborted()
    this.applying = true
    const controller = this.revisionController = new AbortController()
    const cancel = () => controller.abort()
    options.signal?.addEventListener('abort',cancel,{once:true})
    const timeout = setTimeout(cancel,60000)
    try {
      const request = {...options,signal:controller.signal}
      if (rollback) return await changeRevision(this.options.gameId,request)
      const pointer = new URL(this.checker.versionUrl,globalThis.location?.href)
      const reads = new VerifiedAssetReads(this.cacheName,async(url,init)=>{
        const response = await this.fetcher(url,{...init,cache:'reload',redirect:'error'})
        if (/\bno-store\b/i.test(response.headers.get('cache-control') ?? ''))
          throw Error('Startup file forbids persistent storage')
        return response
      })
      return await changeRevision(this.options.gameId,request,async()=>{
        const update = structuredClone(await this.check())
        controller.signal.throwIfAborted()
        const {gameId,compatibility,version,startup} = update.info
        if (version !== update.latestVersion) throw Error('Deployment version mismatch')
        return {gameId,compatibility,version,startup,
          read:({url,sha256})=>reads.read({url:new URL(url,pointer).href,sha256},controller.signal)}
      })
    } finally {
      clearTimeout(timeout)
      options.signal?.removeEventListener('abort',cancel)
      this.revisionController = undefined
      this.applying = false
    }
  }

  /** Opt in to verified offline replay of public, content-addressed assets. */
  async readAsset(file:{url:string,sha256:string},signal?:AbortSignal):Promise<Uint8Array> {
    if (this.disposed) throw Error('Delivery disposed')
    return this.reads.read(file,signal)
  }

  start() {
    if (this.disposed) throw Error('Delivery disposed')
    const poll = () => { if (!this.applying) void this.check().catch(()=>{}) }
    if (this.timer === undefined && this.options.pollIntervalMs)
      this.timer = setInterval(poll,this.options.pollIntervalMs)
    poll()
  }

  check():Promise<AppUpdateResult> {
    if (this.disposed) return Promise.reject(Error('Delivery disposed'))
    if (this.inFlight) return this.inFlight
    const controller = this.controller = new AbortController()
    const timeout = setTimeout(()=>controller.abort(),15000)
    this.inFlight = this.checker.check().then(result=>{
      const {gameId,startup} = result.info
      if (this.disposed) throw Error('Delivery disposed')
      if ((this.options.requireManifest || gameId !== undefined) && gameId !== this.options.gameId)
        throw Error('Deployment belongs to another game')
      if (this.options.requireManifest || startup !== undefined) checkStartup(startup)
      this.checked = Date.now()
      this.options.onCheck?.(result)
      if (result.updateAvailable) this.options.onUpdateAvailable?.(result)
      return result
    }).catch(error=>{
      if (!this.disposed) this.options.onError?.(error)
      throw error
    }).finally(()=>{
      clearTimeout(timeout)
      this.inFlight = undefined
    })
    return this.inFlight
  }

  /** Verify the shell and initial resources only. Future stages remain demand-loaded. */
  private async verify(update:AppUpdateResult,repair:boolean) {
    const files = update.info.startup as Array<{url:string,sha256:string}> | undefined
    if (!files) return
    const pointer = new URL(this.checker.versionUrl,globalThis.location?.href)
    const controller = this.controller = new AbortController()
    const timeout = setTimeout(()=>controller.abort(),60000)
    try {
      for (const {url,sha256} of files) {
        const response = await this.fetcher(new URL(url,pointer),{
          signal:controller.signal, cache:repair || url==='index.html' ? 'reload' : 'default',
          redirect:'error'
        })
        if (!response.ok || await contentDigest(new Uint8Array(await response.arrayBuffer())) !== sha256)
          throw Error('Deployment incomplete or stale: '+url)
      }
    } finally { clearTimeout(timeout) }
  }

  async apply({repair=false,checkpoint}:GameRefreshOptions):Promise<'current'|'deferred'|'refreshing'> {
    if (this.applying) throw Error('Refresh already in progress')
    this.applying = true
    try {
      const update = await this.check()
      if (!repair && !update.updateAvailable) return 'current'
      await this.verify(update,repair)
      if (this.disposed || !await checkpoint(update) || this.disposed) return 'deferred'
      if (repair) {
        this.reads.abort()
        if (typeof caches !== 'undefined') await caches.delete(this.cacheName)
      }
      if (this.disposed) return 'deferred'
      if (this.options.reload) await this.options.reload()
      else await VersionChecker.reloadApp(false)
      return 'refreshing'
    } finally { this.applying = false }
  }

  dispose() {
    this.disposed = true
    clearInterval(this.timer)
    this.controller?.abort()
    this.revisionController?.abort()
    this.reads.abort()
    this.checker.dispose()
  }
}
