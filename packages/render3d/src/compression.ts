import { preflight, readGLBContainer } from './preflight.js'

export interface Variant3D {
  id: string
  bytes: ArrayBuffer
}

export interface VariantReport3D {
  id: string
  payloadBytes: number
  savedBytes: number
  extensions: string[]
  /** Dense accessor storage, including animation and morph streams. Excludes textures. */
  accessorBytes: number | null
  unsupported?: string
  decodeMs: number | null
  startupMs: number | null
  maxPoseError: number | null
}

export interface VariantProbe3D {
  /** Display or sample the same frame. Return corresponding points in a fixed order. */
  sample(): ArrayLike<number> | Promise<ArrayLike<number>>
  release(): void | Promise<void>
}

function inspectVariant({id,bytes}: Variant3D, baseline: number): VariantReport3D {
  const row: VariantReport3D = {id, payloadBytes: bytes.byteLength, savedBytes: baseline - bytes.byteLength,
    extensions: [], accessorBytes: null, decodeMs: null, startupMs: null, maxPoseError: null}
  try {
    const {doc} = readGLBContainer(bytes)
    row.extensions = [...new Set([...(doc.extensionsRequired ?? []), ...(doc.extensionsUsed ?? [])])]
    const widths = new Map([[5120,1],[5121,1],[5122,2],[5123,2],[5125,4],[5126,4]])
    const lanes = new Map([['SCALAR',1],['VEC2',2],['VEC3',3],['VEC4',4],['MAT4',16]])
    let estimate = 0
    for (const a of doc.accessors) {
      const width = widths.get(a.componentType), count = lanes.get(a.type)
      if (!width || !count || !Number.isSafeInteger(a.count) || a.count < 1) throw Error('Invalid accessor')
      estimate += width * count * a.count
      if (!Number.isSafeInteger(estimate)) throw Error('Invalid accessor size')
    }
    row.accessorBytes = estimate
    // Optional fallback data must never count as a successful compressed decode.
    const codecs = row.extensions.filter(name => ['KHR_texture_basisu','EXT_meshopt_compression',
      'KHR_meshopt_compression','KHR_draco_mesh_compression'].includes(name))
    if (codecs.length) throw Error('Unsupported compressed path ' + codecs.join(', '))
    preflight(bytes)
  } catch (error) {
    row.unsupported = error instanceof Error ? error.message : String(error)
  }
  return row
}

/** First variant is the reference. Unsupported inputs never reach the host decoder. */
export async function compareGLBVariants3D(variants: readonly Variant3D[],
  decode?: (variant: Variant3D) => Promise<VariantProbe3D>): Promise<VariantReport3D[]> {
  if (!variants.length || variants.some(v => !v.id) || new Set(variants.map(v=>v.id)).size !== variants.length)
    throw Error('Provide a reference and unique variant IDs')
  const rows = variants.map(v => inspectVariant(v, variants[0].bytes.byteLength))
  if (!decode) return rows
  let reference: number[] | undefined
  for (const [index,row] of rows.entries()) {
    if (row.unsupported) continue
    const start = performance.now()
    const probe = await decode(variants[index])
    try {
      row.decodeMs = performance.now() - start
      const points = Array.from(await probe.sample())
      row.startupMs = performance.now() - start
      if (!points.length || !points.every(Number.isFinite) || (reference && points.length !== reference.length))
        throw Error('Invalid or mismatched pose samples for ' + row.id)
      if (index === 0) reference = points
      if (reference) {
        let error = 0
        for (const [i,value] of points.entries()) error = Math.max(error, Math.abs(value - reference[i]))
        row.maxPoseError = error
      }
    } finally {
      await probe.release()
    }
  }
  return rows
}

export interface AtlasTile3D {
  id: string
  width: number
  height: number
  rgba: Uint8Array
}

/** Pack top-left RGBA8 tiles in rows. Replicate edge texels into the gutter. */
export function packAtlas3D(tiles: readonly AtlasTile3D[], limit = 4096, gutter = 1) {
  if (!tiles.length || !Number.isInteger(limit) || limit < 1 || limit > 8192 ||
    !Number.isInteger(gutter) || gutter < 0 || gutter >= limit) throw Error('Invalid atlas settings')
  const frames = new Map<string,{x:number,y:number,width:number,height:number}>()
  let x = 0, y = 0, width = 0, height = 0
  for (const tile of [...tiles].sort((a,b)=>b.height-a.height || b.width-a.width)) {
    const w = tile.width + 2*gutter, h = tile.height + 2*gutter
    if (!tile.id || frames.has(tile.id) || !Number.isInteger(tile.width) || !Number.isInteger(tile.height) ||
      tile.width < 1 || tile.height < 1 || w > limit || h > limit ||
      !(tile.rgba instanceof Uint8Array) || tile.rgba.length !== tile.width*tile.height*4)
      throw Error('Invalid atlas tile ' + tile.id)
    if (x + w > limit) { x = 0; y = height }
    if (y + h > limit) throw Error('Atlas exceeds limit')
    frames.set(tile.id,{x:x+gutter,y:y+gutter,width:tile.width,height:tile.height})
    x += w
    width = Math.max(width,x)
    height = Math.max(height,y+h)
  }
  const rgba = new Uint8Array(width*height*4)
  for (const tile of tiles) {
    const frame = frames.get(tile.id)!
    for (let j = -gutter; j < tile.height + gutter; j++) {
      const srcY = Math.max(0, Math.min(tile.height-1,j))
      for (let i = -gutter; i < tile.width + gutter; i++) {
        const srcX = Math.max(0, Math.min(tile.width-1,i))
        const src = 4*(srcY*tile.width + srcX)
        const dst = 4*((frame.y+j)*width + frame.x+i)
        for (let c = 0; c < 4; c++) rgba[dst+c] = tile.rgba[src+c]
      }
    }
  }
  return {width,height,rgba,frames}
}
