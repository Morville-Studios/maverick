import type {createViewport,Frame3D} from '../index.js'
import type {createCameraBank,Panel,Options,Pixels} from './views.js'

type Bank=ReturnType<typeof createCameraBank>
/** Dedicated WebGL2 export. Use a fresh canvas and keep inputs immutable until settlement. */
export function createOfflineCapture3D(...args:Parameters<typeof createViewport>):
  Pick<Bank,'diagnostics'|'evaluations'|'prepareFrameAsync'|'dispose'> & {
    readonly view:ReturnType<typeof createViewport>
    /** Four spatial samples at one instant. Use the returned pixels for output. */
    capture(frame:Frame3D,panels:readonly Panel[],settings?:Options):Promise<Pixels>
  }
