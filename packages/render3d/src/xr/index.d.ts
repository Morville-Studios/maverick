import type {Viewport3D} from '../index.js'
import type {DeviceTestOptions} from '../device-benchmark.js'
import type {DeviceScore} from '../device-score.js'
/** Run from a click outside an active session. Select in the headset to cancel. */
export function testHeadset3D(options?:DeviceTestOptions):Promise<DeviceScore>

export interface XRInputSource3D {
  readonly hand?:unknown
  readonly handedness?:string
  readonly gamepad?:{readonly axes:readonly number[]; readonly buttons?:readonly {pressed:boolean}[]}|null
}

/** Attach before start. Call update after each tracked frame and dispose before headset teardown. */
export function attachXRInput<Group extends {visible:boolean}>(headset:{
  getController(index:0|1):Group
  getHand(index:0|1):Group
}, options?:{
  sources?:Map<Group,XRInputSource3D>
  press?:(pointer:Group,kind:'select'|'pinch'|'squeeze')=>void
  grab?:(pointer:Group)=>void
  release?:(pointer:Group)=>void
  cancel?:(pointer:Group)=>void
  menu?:(pointer:Group)=>void
  up?:(pointer:Group)=>void
  canSqueeze?:(pointer:Group)=>boolean
  /** Positive for left and negative for right, once per stick deflection. */
  turn?:(direction:1|-1)=>void
  tracked?:(pointer:Group,hand:Group,source:XRInputSource3D,index:0|1)=>void
}):{update():void;dispose():void;setEnabled(enabled:boolean):void}

/** Check immersive VR availability without requesting a session. */
export function supportsVR3D():Promise<boolean>
export interface XRSessionOptions3D {
  optionalFeatures?:string[]
  /** Separate setup and stereo deadlines in milliseconds. Defaults to 10000. */
  timeoutMs?:number
  /** Suspend desktop rendering here. The manager disposes the returned headset.
   * Release input and application resources on signal abort. */
  setup(session:EventTarget & {readonly frameRate?:number;readonly enabledFeatures?:readonly string[];readonly visibilityState:string},
    signal:AbortSignal):XRSessionSetup3D|Promise<XRSessionSetup3D>
  onReady?(size:[number,number]):void
  onVisibility?(state:string):void
  /** Draw synchronously even behind an overlay. Pause gameplay when unfocused. */
  onFrame(timeMs:number,focused:boolean):void
  /** Called once, including denied requests. Restore desktop ownership here. */
  onEnd(error?:Error):void
}
export interface XRSessionSetup3D {
  headset:Pick<ReturnType<typeof createHeadset>,'start'|'prepare'|'stereoDrawn'|'dispose'>
  input?:{setEnabled(enabled:boolean):void}
  scale?:number
  direct?:boolean
}
export function startXRSession3D(canvas:HTMLCanvasElement,options:XRSessionOptions3D):{
  readonly signal:AbortSignal
  end(error?:Error):void
}

/** Supply a Three.js group. The host owns the session and frame clock. */
export function createHeadset<Group extends {isGroup:boolean}>(
  viewport:Viewport3D, rig:Group,
  beforeDraw?:(scene:unknown,camera:unknown)=>void|(()=>void)
): {
  getController(index:0|1):Group
  getHand(index:0|1):Group
  getGrip(index:0|1):Group
  setQuality(scale:number,direct?:boolean):void
  setLook(look:'realistic'|'cel'|'anime'):void
  /** Borrowed from the current prepared frame. Empty when tracking is unavailable. */
  readonly views:ReadonlyArray<{readonly eye:string;readonly transform:{readonly matrix:ArrayLike<number>};readonly projectionMatrix:ArrayLike<number>}>
  /** Passive session-start observations. Null means unavailable. No capability is enabled by inspection. */
  readonly capabilities:undefined|{
    multiviewAdvertised:boolean|null
    projectionLayerAPI:boolean
    layersGranted:boolean|null
    frameRatesHz:number[]|null
    canRequestRate:boolean
    fixedFoveation:number|null
    layerAntialias:boolean|null
  }
  /** Both left and right draws finished after prepare. This cannot prove compositor visibility. */
  readonly stereoDrawn:boolean
  readonly eyes:ReadonlyArray<{eye:string;width:number;height:number;renderWidth:number;renderHeight:number}>
  readonly quality:undefined|{scale:number;direct:boolean;samples:number;antialias:'none'|'fxaa';width:number;height:number}
  /** Latest viewer pose in local-floor meters before application locomotion. */
  getCamera():{x:number;z:number;height:number;quaternion:{x:number;y:number;z:number;w:number}}
  start(session:object,scale:number,space:object,direct?:boolean):[number,number]
  prepare(frame:object,space:object):boolean
  stop():void
  dispose():void
}

/** Closest visible surface, including occluders. Supply a Three.js raycaster and scene root. */
export function pickScene3D(raycaster:object,scene:object):undefined|{
  actor?:string; action?:unknown; distance:number; point:[number,number,number]
}
