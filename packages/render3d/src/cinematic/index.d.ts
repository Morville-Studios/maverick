export {frameSeconds, validateViews} from './views.js'
export * from './finishing.js'
export * from './tracks.js'
export {passes, captureRange, captureSequence, captureTake, playback, shutterSamples, accumulate} from './capture.js'
export type {FrameRate, TakePlan, CapturePlan, CaptureProgress} from './capture.js'
export type {ExposureSample, Settings, Point, Light, Panel, PanelQuery, PanelPoint, Pass, Pixels, Options} from './views.js'
import type {Viewport3D} from '../index.js'
import type {createCameraBank as bind} from './views.js'
/** beforeDraw may attach host objects once per presentation. Return a cleanup function to undo transient edits after all panels. */
export function createCameraBank(viewport:Viewport3D,beforeDraw?:(scene:unknown,camera:unknown)=>void|(()=>void)):ReturnType<typeof bind>
