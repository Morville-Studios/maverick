import { WebGLRenderer } from 'three'
import type { Status } from './index.js'

import {ViewportError} from './viewport-error.js'
const active = new WeakSet<HTMLCanvasElement>()

export function openSurface(canvas:HTMLCanvasElement,retain2D:boolean,releaseScene:()=>void){
  if (active.has(canvas)) throw new ViewportError('surface-busy')
  let renderer: WebGLRenderer
  try {
    // FramebufferTexture requires an RGBA source. World frames still clear opaque.
    const context = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: retain2D })
    if (!context || context.isContextLost()) throw new Error('A working WebGL2 surface is required')
    // A remounted canvas retains pixel-store flags from the last image or
    // framebuffer texture. WebGL2 forbids both when Three initializes 3D textures.
    context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL,false)
    context.pixelStorei(context.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
    renderer = new WebGLRenderer({ canvas, context, antialias: true })
  } catch (cause) {
    throw new ViewportError('webgl2-unavailable', { cause })
  }
  active.add(canvas)
  let width = canvas.width, height = canvas.height
  let disposed = false, lost = false
  function status(): Status {
    return disposed ? 'disposed' : lost ? 'lost' : width && height ? 'ready' : 'suspended'
  }
  function ensureLive() {
    if (disposed) throw new ViewportError('disposed')
  }
  function onLoss(event: Event) {
    event.preventDefault()
    lost = true
    // Release the old renderer's resource listeners while its context is lost.
    // Reusing them after restoration attempts to delete stale GL handles.
    releaseScene()
  }
  function onRestore() {
    lost = renderer.getContext().isContextLost()
    if (!lost && width && height) renderer.setSize(width, height, false)
  }
  canvas.addEventListener('webglcontextlost', onLoss)
  canvas.addEventListener('webglcontextrestored', onRestore)

  return {
    renderer, status, ensureLive,
    get aspect(){ return width/height },
    get lost(){ return lost },
    get disposed(){ return disposed },
    resize(w:number, h:number, ratio = 1) {
      ensureLive()
      if (![w,h,ratio].every(Number.isFinite) || w < 0 || h < 0 || ratio <= 0) throw new RangeError('Invalid size')
      const x = Math.floor(w * ratio), y = Math.floor(h * ratio)
      if (x > renderer.capabilities.maxTextureSize || y > renderer.capabilities.maxTextureSize)
        throw new RangeError('Size exceeds texture limit')
      if (width === x && height === y) return

      width = x
      height = y
      if (!lost && x && y) renderer.setSize(x, y, false)
      return true
    },
    dispose(cleanup?:()=>void){
      if(disposed)return
      disposed=true
      canvas.removeEventListener('webglcontextlost',onLoss)
      canvas.removeEventListener('webglcontextrestored',onRestore)
      try { releaseScene(); cleanup?.() }
      finally { renderer.dispose(); active.delete(canvas) }
    }
  }
}
