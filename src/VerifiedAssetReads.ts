import { contentDigest, type CatalogAsset } from './ContentCatalog'
import { appendCacheBust } from './CacheBust'

type File = Pick<CatalogAsset,'url'|'sha256'>
interface Transfer {
  controller:AbortController
  bytes:Promise<Uint8Array>
  clients:number
}

/** Optional offline storage for explicitly requested, immutable public content. */
export class VerifiedAssetReads {
  private pending = new Map<string,Transfer>()
  constructor(private name:string,private fetcher:typeof fetch) {}

  private async load({url,sha256}:File,signal:AbortSignal) {
    const key = appendCacheBust(url,sha256,'maverick-sha256')
    let cache:Cache | undefined
    let stale = false
    try {
      if (typeof caches !== 'undefined') cache = await caches.open(this.name)
      const hit = await cache?.match(key)
      if (hit) {
        const bytes = new Uint8Array(await hit.arrayBuffer())
        if (await contentDigest(bytes) === sha256) return bytes
        stale = true
        await cache?.delete(key)
      }
    } catch { /* Restricted storage may still permit normal HTTP delivery. */ }
    signal.throwIfAborted()
    const response = await this.fetcher(url,{signal,cache:stale?'reload':'default'})
    if (!response.ok) throw Error('Asset unavailable (HTTP '+response.status+')')
    const data = new Uint8Array(await response.arrayBuffer())
    if (await contentDigest(data) !== sha256) throw Error('Asset digest mismatch')
    signal.throwIfAborted()
    if (cache && !/\bno-store\b/i.test(response.headers.get('cache-control') ?? '')) {
      try { await cache.put(key,new Response(data)) } catch { /* Quota is best effort. */ }
    }
    return data
  }

  async read(file:File,signal?:AbortSignal) {
    signal?.throwIfAborted()
    if (!file.url || !/^[a-f0-9]{64}$/.test(file.sha256)) throw Error('Invalid asset descriptor')
    const key = file.sha256
    let transfer = this.pending.get(key)
    if (!transfer) {
      const controller = new AbortController()
      transfer = {controller,clients:0,bytes:this.load(file,controller.signal)}
      this.pending.set(key,transfer)
    }
    transfer.clients++
    let cancel!:()=>void
    try {
      const stopped = new Promise<never>((_,reject)=>{
        cancel = ()=>reject(signal?.reason ?? new DOMException('Aborted','AbortError'))
        signal?.addEventListener('abort',cancel,{once:true})
      })
      const data = await Promise.race([transfer.bytes,stopped])
      signal?.throwIfAborted()
      transfer.controller.signal.throwIfAborted()
      return transfer.clients===1 ? data : data.slice()
    } finally {
      signal?.removeEventListener('abort',cancel)
      if (--transfer.clients===0) {
        transfer.controller.abort()
        this.pending.delete(key)
      }
    }
  }

  abort() {
    this.pending.forEach(transfer=>transfer.controller.abort())
  }
}
