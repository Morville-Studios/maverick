import type {AssetInfo, Frame3D, ScreenPass} from './scene.js'
import type {Viewport3D} from './index.js'

/** Register one self-contained GLB in a viewport. The caller owns the returned release function. */
export async function prepareGLB(view: Viewport3D, id: string, url: string | URL,
  {signal, progress, clips = []}: {
    signal?: AbortSignal
    progress?: () => void
    clips?: readonly string[]
  } = {}): Promise<{asset: AssetInfo, release: () => void}> {
  signal?.throwIfAborted()
  const response = await fetch(url, {signal})
  if (!response.ok) throw Error('Failed to load ' + id + ' (' + response.status + ')')
  let bytes: ArrayBuffer
  if (response.body && progress) {
    const report = new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        if (chunk.byteLength) progress()
        controller.enqueue(chunk)
      }
    })
    bytes = await new Response(response.body.pipeThrough(report, {signal})).arrayBuffer()
  } else bytes = await response.arrayBuffer()
  signal?.throwIfAborted()
  // loadGLB rejects duplicates and owns cleanup on parse failure or cancellation.
  const asset = await view.loadGLB(id, bytes, signal)
  let released = false
  const release = () => {
    if (released) return
    released = true
    if (view.status !== 'disposed') view.unloadGLB(id)
  }
  try {
    signal?.throwIfAborted()
    for (const name of clips) {
      if (!asset.clips.some(clip => clip.name === name)) throw Error('Missing clip ' + id + '/' + name)
    }
    return {asset, release}
  } catch (error) {
    release()
    throw error
  }
}

/** Submit the exact initial scene under a loading cover to warm shaders, buffers and textures. */
export function prepareFrame(view: Viewport3D, initial: Frame3D | ScreenPass) {
  const result = 'camera' in initial ? view.render(initial) : view.render2D(initial)
  if (result.status !== 'ready') throw Error('Viewport unavailable during preparation: ' + result.status)
  return result
}
