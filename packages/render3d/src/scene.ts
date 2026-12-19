/** Right-handed metres, +Y up. Angles are radians. Colors are sRGB hex integers. */
export type Vec3 = readonly [number, number, number]
export type Camera = {
  position: Vec3
  target: Vec3
  near?: number
  far?: number
} & ({ kind: 'perspective', fov: number } | { kind: 'orthographic', height: number })

export interface Node3D {
  id: string
  parent?: string
  shape: 'group' | 'box' | 'sphere'
  position?: Vec3
  /** Local XYZ Euler rotation. */
  rotation?: Vec3
  scale?: Vec3
  color?: number
  roughness?: number
  metalness?: number
  castShadow?: boolean
  receiveShadow?: boolean
}

export interface AssetInfo {
  readonly id: string
  readonly clips: readonly { name: string, duration: number }[]
  readonly materials: readonly string[]
  readonly joints: readonly string[]
  readonly textures: number
}

export interface Motion {
  clip: string
  seconds: number
  loop?: boolean
}
export interface Actor3D {
  id: string
  asset: string
  position?: Vec3
  rotation?: Vec3
  scale?: number
  colors?: Readonly<Record<string, number>>
  showSkeleton?: boolean
  motion?: Motion
  blend?: Motion & { weight: number }
  castShadow?: boolean
  receiveShadow?: boolean
}

export type Surface = 'skin' | 'hair' | 'eye' | 'fabric' | 'oral' | 'standard'

/** Borrowed buffers in bind space. Color factors are linear. */
export interface SkinPart {
  surface?: Surface
  positions: Float32Array
  normals: Float32Array
  uvs: Float32Array
  joints: Uint16Array
  weights: Float32Array
  indices: Uint16Array | Uint32Array
  colors?: Float32Array
  color?: Vec3
  metallic?: number
  roughness?: number
  cutoff?: number
  albedo?: ImageBitmap
  normal?: ImageBitmap
  metalRough?: ImageBitmap
}
export interface LiveSkin {
  /** Replace this list on topology, material or static buffer changes. */
  parts: readonly SkinPart[]
  /** Column-major world times inverse bind matrices, packed in joint order. */
  palette: Float32Array
  /** Indices of parts with updated position or normal data. Defaults to all. */
  changed?: readonly number[]
  segments?: Float32Array
  wireframe?: boolean
}
export interface Frame3D {
  live?: LiveSkin
  actors?: readonly Actor3D[]
  camera: Camera
  nodes: readonly Node3D[]
  background?: number
  ambient?: number
  sun?: { position: Vec3, intensity: number, shadows?: boolean }
}
export type Sample = (seconds: number) => Frame3D

function check(ok: boolean, label: string) {
  if (!ok) throw new RangeError('Invalid 3D ' + label)
}
function vector(v: Vec3) {
  check(v.length === 3 && v.every(Number.isFinite), 'vector')
}
function color(v: number) {
  check(Number.isInteger(v) && v >= 0 && v <= 0xffffff, 'color')
}

/** Validate before mutating the retained scene. Parents may follow their children. */
export function validateFrame(frame: Frame3D): void {
  const c = frame.camera
  vector(c.position)
  vector(c.target)
  check(c.position.some((v,i) => v !== c.target[i]), 'camera direction')
  const near = c.near ?? 0.05, far = c.far ?? 500
  check(near > 0 && far > near && Number.isFinite(far), 'clip range')
  check(c.kind === 'perspective' ? c.fov > 0 && c.fov < Math.PI :
    c.kind === 'orthographic' && c.height > 0 && Number.isFinite(c.height), 'projection')
  color(frame.background ?? 0)
  const ambient = frame.ambient ?? 1
  check(Number.isFinite(ambient) && ambient >= 0, 'ambient')
  if (frame.sun) {
    vector(frame.sun.position)
    check(frame.sun.position.some(v => v !== 0) && frame.sun.intensity >= 0 &&
      Number.isFinite(frame.sun.intensity), 'sun')
  }
  for (const actor of frame.actors ?? []) {
    if (actor.position) vector(actor.position)
    if (actor.rotation) vector(actor.rotation)
    if (actor.scale !== undefined) check(Number.isFinite(actor.scale) && actor.scale > 0, 'actor scale')
  }
  const byId = new Map<string, Node3D>()
  for (const node of frame.nodes) {
    check(!!node.id && !byId.has(node.id), 'node ID')
    check(['group','box','sphere'].includes(node.shape), 'shape')
    byId.set(node.id, node)
    if (node.position) vector(node.position)
    if (node.rotation) vector(node.rotation)
    if (node.scale) {
      vector(node.scale)
      check(node.scale.every(n => n > 0), 'scale')
    }
    color(node.color ?? 0xffffff)
    for (const v of [node.roughness ?? 1, node.metalness ?? 0]) check(v >= 0 && v <= 1, 'material')
  }
  const resolved = new Set<string>()
  for (const node of frame.nodes) {
    const path = new Set<string>()
    let cursor: Node3D | undefined = node
    while (cursor && !resolved.has(cursor.id)) {
      check(!path.has(cursor.id), 'parent cycle')
      path.add(cursor.id)
      if (cursor.parent === undefined) break
      cursor = byId.get(cursor.parent)
      check(!!cursor, 'missing parent')
    }
    for (const id of path) resolved.add(id)
  }
}
