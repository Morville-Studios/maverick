import type {Frame3D} from '../index.js'
import {shutterSamples, type FrameRate} from '../cinematic/capture.js'
import type {createCameraBank, Options} from '../cinematic/views.js'
import {stereoViews3D, type StereoRig3D} from './rig.js'
import {groupRead, StereoReadback} from './readback.js'

export * from './rig.js'

export interface StereoCapture3D {
  frame: number
  rate: FrameRate
  rig: StereoRig3D
  /** Permute all panel IDs to control submission. Output order stays canonical. */
  order?: readonly string[]
  signal?: AbortSignal
  /** Reuse one temporary GPU transfer buffer with float32Blend. Default is direct. */
  readback?: 'direct'|'buffered'
  options?: Pick<Options, 'profile'|'attachments'|'attachment'|'batchShadows'|'precompile'>
}

type Bank = Pick<ReturnType<typeof createCameraBank>, 'resetHistory'|'evaluations'|'capture'>

/** Sample absolute time once. No frame or partial group is published if any eye fails.
 * The caller owns bank lifetime and retries the same frame on a restored bank. */
export function captureStereo3D(
  bank: Bank,
  request: StereoCapture3D,
  sample: (seconds: number, frame: number) => Frame3D
) {
  const {frame, rate, rig, order, signal, options} = request
  const [{seconds}] = shutterSamples({frame, rate, count: 1, angle: 0})
  const {panels, omitted} = stereoViews3D(rig)
  if (request.readback !== undefined && request.readback !== 'direct' &&
      (request.readback !== 'buffered' || !panels.every(p => p.settings?.float32Blend))) {
    throw new RangeError('Buffered stereo capture requires float32Blend')
  }
  const ids = panels.map(p => p.id)
  const indices = order === undefined ? ids.map((_, i) => i) : Array.from(order, id => ids.indexOf(id))
  if (indices.length !== ids.length || new Set(indices).size !== ids.length || indices.includes(-1)) {
    throw new RangeError('Expected every stereo view exactly once')
  }
  signal?.throwIfAborted()
  const scene = sample(seconds, frame)
  if (scene.screens?.length || scene.overlays?.length) {
    throw new Error('Stereo capture requires an immutable scene without live screens or overlays')
  }
  const {profile, attachments, attachment, batchShadows, precompile} = options ?? {}
  const start = bank.evaluations
  let bytes = 0, width = 0, height = 0
  const images = new Array<ReturnType<Bank['capture']>>(ids.length)
  const transfer = request.readback === 'buffered' ? new StereoReadback(ids.length) : undefined
  const capture = {profile, attachments, attachment, batchShadows, precompile, [groupRead]:transfer}
  bank.resetHistory()
  try {
    for (const index of indices) {
      signal?.throwIfAborted()
      const image = bank.capture(scene, [panels[index]], 'beauty', capture)
      signal?.throwIfAborted()
      if ((width && (image.width !== width || image.height !== height)) ||
          (rig.projection !== 'parallel' && image.width !== image.height) ||
          (rig.overlapSize !== undefined && image.width !== rig.overlapSize)) {
        throw new RangeError('Stereo capture size changed or does not match the projection')
      }
      width = image.width
      height = image.height
      bytes += image.rgba.byteLength
      images[index] = image
    }
    transfer?.complete()
    const evaluations = bank.evaluations - start
    if (evaluations !== 1) throw new Error('Stereo capture lost the shared scene')
    const views = panels.map((panel, i) => ({frame, seconds, panel, image: images[i]}))
    return {frame, seconds, views, omitted, evaluations, bytes}
  } finally {
    try { transfer?.dispose() } finally { bank.resetHistory() }
  }
}
