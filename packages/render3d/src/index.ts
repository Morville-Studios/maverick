import { LivePreview } from './live.js'
import { Cast } from './actors.js'
import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, Group, Mesh, MeshStandardMaterial,
  OrthographicCamera, PCFSoftShadowMap, PerspectiveCamera, Scene, SphereGeometry, WebGLRenderer
} from 'three'
import { validateFrame, type Frame3D, type Node3D, type Sample, type AssetInfo, type Vec3 } from './scene.js'
export * from './scene.js'

export type Status = 'ready' | 'suspended' | 'lost' | 'disposed'
export interface Stats {
  status: Status
  draws: number
  triangles: number
  geometries: number
  textures: number
}
export interface Viewport3D {
  loadGLB(id: string, bytes: ArrayBuffer, signal?: AbortSignal): Promise<AssetInfo>
  unloadGLB(id: string): void
  joints(id: string): Record<string, Vec3>
  readonly status: Status
  /** CSS pixels. For offline frames use the output dimensions and ratio 1. */
  resize(width: number, height: number, pixelRatio?: number): void
  render(frame: Frame3D): Stats
  sample(seconds: number, sceneAt: Sample): Stats
  dispose(): void
}
export class ViewportError extends Error {
  constructor(readonly code: 'surface-busy' | 'webgl2-unavailable' | 'disposed', options?: ErrorOptions) {
    super('Maverick 3D: ' + code, options)
    this.name = 'ViewportError'
  }
}
const active = new WeakSet<HTMLCanvasElement>()
type Part = Group | Mesh<BoxGeometry | SphereGeometry, MeshStandardMaterial>
type Entry = { shape: Node3D['shape'], object: Part }

/** One host-owned canvas. No clock, resize observer, Game, or UI dependencies. */
export function createViewport(canvas: HTMLCanvasElement, { studio = false }: { studio?: boolean } = {}): Viewport3D {
  if (active.has(canvas)) throw new ViewportError('surface-busy')
  let renderer: WebGLRenderer
  try {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
    if (!context || context.isContextLost()) throw new Error('A working WebGL2 surface is required')
    renderer = new WebGLRenderer({ canvas, context, antialias: true })
  } catch (cause) {
    throw new ViewportError('webgl2-unavailable', { cause })
  }
  active.add(canvas)
  renderer.shadowMap.type = PCFSoftShadowMap
  const scene = new Scene()
  const cast = new Cast(scene,studio)
  const preview = new LivePreview(scene,studio)
  const background = new Color()
  scene.background = background
  const sun = new DirectionalLight()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.015
  if (studio) {
    sun.color.setRGB(1.84/1.88,1,1.94/1.88)
    sun.shadow.intensity = .8
    sun.shadow.normalBias = .006
    sun.shadow.bias = -.00035
  }
  const ambient = new AmbientLight()
  scene.add(sun, ambient)
  const box = new BoxGeometry()
  const sphere = new SphereGeometry(.5, 32, 24)
  const perspective = new PerspectiveCamera()
  const ortho = new OrthographicCamera()
  const objects = new Map<string, Entry>()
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

  function remove(entry: Entry) {
    entry.object.removeFromParent()
    if (entry.object instanceof Mesh) entry.object.material.dispose()
  }
  function releaseScene() {
    preview.dispose()
    cast.reset(disposed)
    for (const entry of objects.values()) remove(entry)
    objects.clear()
    box.dispose()
    sphere.dispose()
    sun.shadow.dispose()
    sun.shadow.map = null
  }
  function sync(nodes: Frame3D['nodes']) {
    const ids = new Set(nodes.map(n => n.id))
    for (const [id, entry] of objects) {
      if (!ids.has(id)) {
        remove(entry)
        objects.delete(id)
      }
    }
    for (const n of nodes) {
      const old = objects.get(n.id)
      if (old?.shape === n.shape) continue
      if (old) remove(old)
      const object = n.shape === 'group' ? new Group() :
        new Mesh(n.shape === 'box' ? box : sphere, new MeshStandardMaterial())
      objects.set(n.id, { shape: n.shape, object })
    }
    // Detach changed links first so reversing a hierarchy cannot form a temporary cycle.
    const parentOf = (n: Node3D) => n.parent === undefined ? scene : objects.get(n.parent)!.object
    for (const n of nodes) {
      const o = objects.get(n.id)!.object
      if (o.parent !== parentOf(n)) o.removeFromParent()
    }
    for (const n of nodes) {
      const o = objects.get(n.id)!.object
      if (!o.parent) parentOf(n).add(o)
      o.position.set(...(n.position ?? origin))
      o.rotation.set(...(n.rotation ?? origin))
      o.scale.set(...(n.scale ?? unit))
      if (o instanceof Mesh) {
        o.material.color.setHex(n.color ?? 0xffffff)
        o.material.roughness = n.roughness ?? .65
        o.material.metalness = n.metalness ?? 0
        o.castShadow = n.castShadow ?? true
        o.receiveShadow = n.receiveShadow ?? true
      }
    }
  }
  function stats(drawn: boolean): Stats {
    const { render, memory } = renderer.info
    return { status: status(), draws: drawn ? render.calls : 0, triangles: drawn ? render.triangles : 0,
      textures: memory.textures, geometries: memory.geometries }
  }
  function render(frame: Frame3D) {
    ensureLive()
    if (status() !== 'ready') return stats(false)
    validateFrame(frame)
    cast.sync(frame.actors ?? [])
    preview.sync(frame.live)
    sync(frame.nodes)
    background.setHex(frame.background ?? 0x151a26)
    ambient.intensity = frame.ambient ?? 1
    sun.visible = !!frame.sun
    sun.castShadow = renderer.shadowMap.enabled = !!frame.sun?.shadows
    if (frame.sun) {
      sun.position.set(...frame.sun.position)
      sun.intensity = frame.sun.intensity
    }
    const c = frame.camera
    const aspect = width / height
    const camera = c.kind === 'perspective' ? perspective : ortho
    if (c.kind === 'perspective') {
      perspective.fov = c.fov * 180 / Math.PI
      perspective.aspect = aspect
    } else {
      ortho.top = c.height / 2
      ortho.bottom = -ortho.top
      ortho.right = ortho.top * aspect
      ortho.left = -ortho.right
    }
    camera.near = c.near ?? .05
    camera.far = c.far ?? 500
    camera.position.set(...c.position)
    camera.lookAt(...c.target)
    camera.updateProjectionMatrix()
    try { renderer.render(scene, camera) } finally { preview.releaseRetired() }
    return stats(true)
  }
  return {
    async loadGLB(id, bytes, signal) {
      ensureLive()
      if (lost) throw new Error('Wait for WebGL restoration before loading')
      return cast.load(id, bytes, signal)
    },
    unloadGLB(id) { ensureLive(); cast.unload(id) },
    joints(id) { ensureLive(); return cast.joints(id) },
    get status() { return status() },
    resize(w, h, ratio = 1) {
      ensureLive()
      if (![w,h,ratio].every(Number.isFinite) || w < 0 || h < 0 || ratio <= 0) throw new RangeError('Invalid size')
      const x = Math.floor(w * ratio), y = Math.floor(h * ratio)
      if (x > renderer.capabilities.maxTextureSize || y > renderer.capabilities.maxTextureSize)
        throw new RangeError('Size exceeds texture limit')
      if (width === x && height === y) return
      width = x
      height = y
      if (!lost && x && y) renderer.setSize(x, y, false)
    },
    render,
    sample(seconds, sceneAt) {
      ensureLive()
      if (!Number.isFinite(seconds)) throw new RangeError('Invalid time')
      return status() === 'ready' ? render(sceneAt(seconds)) : stats(false)
    },
    dispose() {
      if (disposed) return
      disposed = true
      canvas.removeEventListener('webglcontextlost', onLoss)
      canvas.removeEventListener('webglcontextrestored', onRestore)
      releaseScene()
      scene.clear()
      renderer.dispose()
      active.delete(canvas)
    }
  }
}

const origin = [0, 0, 0] as const
const unit = [1, 1, 1] as const
