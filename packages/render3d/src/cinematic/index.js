export {frameSeconds, validateViews} from './views.js'
export {rendererVersion3D} from './version.js'
export * from './finishing.js'
export * from './tracks.js'
export {passes, captureRange, captureSequence, captureTake, playback, shutterSamples, accumulate} from './capture.js'
import {surfaces} from '../passes.js'
import {createCameraBank as bind} from './views.js'

export function createCameraBank(viewport,beforeDraw) {
  const renderer = surfaces.get(viewport)
  if (!renderer) throw Error('Expected a live Maverick viewport')
  return bind(viewport,renderer,beforeDraw)
}
export {createOfflineCapture3D} from './offline.js'
export * from '../ink14/index.js'
export * from '../stereo14/index.js'
