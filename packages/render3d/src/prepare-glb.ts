import type {Viewport3D} from './index.js'
import type {AssetInfo} from './scene.js'
import {checkAbort} from './shader-ready.js'

/** Register one self-contained GLB in a viewport. The caller owns the returned release function. */
export async function prepareGLB(view: Viewport3D, id: string, url: string | URL,
  {signal, progress, clips = []}: {
    signal?: AbortSignal
    progress?: () => void
    clips?: readonly string[]
  } = {}): Promise<{asset: AssetInfo, release: () => void}> {
  checkAbort(signal)
  // Some browsers reject a cancelled response stream with TypeError.
  // Normalize only when the caller actually cancelled this transfer.
  const bytes = await fetchGLB(id,url,signal,progress).catch(error=>{
    checkAbort(signal)
    throw error
  })
  checkAbort(signal)
  return registerGLB(view,id,bytes,signal,clips)
}
async function fetchGLB(id:string,url:string|URL,signal?:AbortSignal,progress?:()=>void){
  const response = await fetch(url, {signal})
  if (!response.ok) throw Error('Failed to load ' + id + ' (' + response.status + ')')
  let bytes: ArrayBuffer
  if (response.body && progress) {
    const report = new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        if (chunk.byteLength) progress()
        checkAbort(signal)
        controller.enqueue(chunk)
      }
    })
    bytes = await new Response(response.body.pipeThrough(report, {signal})).arrayBuffer()
  } else bytes = await response.arrayBuffer()
  // Static hosts can serve a precompressed GLB without Content-Encoding.
  // Check the bytes because fetch may have already decoded the HTTP body.
  const header = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength))
  if (header[0] === 0x1f && header[1] === 0x8b) {
    checkAbort(signal)
    const decoded = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'), {signal})
    return new Response(decoded).arrayBuffer()
  }
  return bytes
}
async function registerGLB(view:Viewport3D,id:string,bytes:ArrayBuffer,signal:AbortSignal|undefined,clips:readonly string[]){
  // loadGLB rejects duplicates and owns cleanup on parse failure or cancellation.
  const asset = await view.loadGLB(id, bytes, signal)
  let released = false
  const release = () => {
    if (released) return
    released = true
    if (view.status !== 'disposed') view.unloadGLB(id)
  }
  try {
    checkAbort(signal)
    for (const name of clips) {
      if (!asset.clips.some(clip => clip.name === name)) throw Error('Missing clip ' + id + '/' + name)
    }
    return {asset, release}
  } catch (error) {
    release()
    throw error
  }
}
