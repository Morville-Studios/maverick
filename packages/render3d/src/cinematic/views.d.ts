import type {Frame3D,createViewport,PreparationMeasure3D} from '../index.js'
type Viewport=ReturnType<typeof createViewport>
export type Settings={
  /** Require 32-bit floating-point HDR blending for precision-sensitive panels. Throws on unsupported WebGL2 devices. */
  float32Blend?:boolean
  atmosphere?:import('./atmosphere.js').Atmosphere3D
  look?:'realistic'|'cel'|'anime'
  /** Panel pixels by default. Surface mode follows bind-pose UVs or local coordinates on geometry without UVs. */
  brushSpace?:'panel'|'surface'
  /** Anime only. 2–8 paint levels, ink and brush strengths 0–1, width in panel pixels 0–5. */
  bands?:number;ink?:number;brush?:number;inkWidth?:number
  /** sRGB hexadecimal colors, such as 0x19152c. */
  inkColor?:number;shadowTint?:number
  /** Backlit silhouette intensity in 0–1 and sRGB hex color. Anime beauty only. */
  rim?:number;rimColor?:number
  /** Directional shadow strength 0–1, bias -0.01 to 0.01 and normal offset 0–0.1 metres. */
  shadowStrength?:number;shadowBias?:number;normalBias?:number
  /** Draw an inspection overlay. Half-width in metres around focus. Green is in range, red near, blue far. */
  focusGuide?:number
  /** Suppress cross-edge bleeding by limiting blur samples across depth discontinuities. */
  depthAwareFocus?:boolean
  /** Legacy grade scale, neutral 6500. Use temperatureFromWarmth for normalized controls. */
  temperature?:number
  roll?:number;shift?:number;focus?:number;aperture?:number;exposure?:number;tint?:number;contrast?:number;saturation?:number;bloom?:number;vignette?:number;fog?:number;grain?:number;focusEnd?:number
  outline?:number;rolloff?:number;rise?:number;focalLength?:number;sensorHeight?:number;sensorWidth?:number;fit?:"horizontal"|"vertical"
  detail?:boolean;cascades?:boolean;environment?:number;hour?:number;halation?:number;distortion?:number
  volume?:number;breathing?:number;squeeze?:number;lutMix?:number
  /** One visible-surface bounce, in world units. Defaults to radius 2, strength 1, 24 samples, bias .02. */
  indirect?:{radius?:number;strength?:number;samples?:number;bias?:number;denoise?:boolean}
  postShader?:import('../shader-graph.js').ShaderGraph3D
  lamp?:number;window?:number;fill?:number;key?:number;contacts?:number
}
export type Point=readonly number[]
export type Light={
  kind:'area'|'spot'|'point'|'sky';position:Point;target?:Point;color?:number;kelvin?:number;intensity:number
  width?:number;height?:number;ground?:number;angle?:number;softness?:number;bias?:number;normalBias?:number;radius?:number
  shadows?:boolean;shadowSize?:256|512|1024|2048;distance?:number;decay?:number
}
export type Panel={
  /** Explicit lights replace the studio list by default. Append keeps the active studio lamps. */
  lightMode?:'replace'|'append'
  position:Point;target:Point;fov:number;rect:readonly number[];id:string;settings?:Settings;look?:Settings['look']
  track?:{actor:string;joint:string;offset?:Point;boom?:Point}
  focusOn?:{actor:string;joint:string};lights?:Light[];flags?:{position:Point;size:Point;rotation?:Point}[]
  environment?:unknown;lut?:ReturnType<typeof import('./finishing.js').parseCube>
  /** Keys match the source material name. Each override applies only to this panel. */
  surfaces?:Record<string,{
    /** Override global detail. The physical material controls range from 0 to 1. */
    detail?:boolean;roughness?:number;specularIntensity?:number;anisotropy?:number;sheen?:number
    /** Multiplier applied to both normal map axes, from 0 to 4. */
    normalScale?:number
    /** Per-material anime paint amounts, 0 to 1. Ink width is in panel pixels, 0 to 5. */
    brush?:number;ink?:number;inkWidth?:number
    emission?:number;intensity?:number;lightMap?:unknown;cosmetics?:unknown;wrinkles?:unknown;makeup?:number;crease?:number;bounce?:number}>
  seed?:number;jitter?:readonly number[];transparent?:boolean
}
export type Pass='beauty'|'alpha'|'depth'|'normal'|'id'|'shadow'|'motion'
/** One dedicated box screen per feed. All feed screens are hidden in auxiliary views.
 * Each auxiliary panel must have a unique ID and rect [0,0,1,1]. */
export type CameraFeed3D={
  node:string; panel:Panel; width:number; height:number
  /** Additional actor or frame node IDs hidden only in this auxiliary view. */
  exclude?:readonly string[]
}
export type CameraPassTiming3D={
  sequence:number;panel:string;feed:boolean;pass:Pass;submitMs:number
  gpuMs:number|null;presentationMs:null;draws:number;triangles:number
}
export type CameraDiagnostics3D={
  version:string;threeRevision:string;backend:'webgl2';hdr:boolean;gpuTimer:boolean
  maxTextureSize:number;feedPixels:number;textures:number;geometries:number
  programs:number;fallbacks:string[];samples:CameraPassTiming3D[]
}
export type Options={
  /** Up to two feeds of at most 2048 × 2048 physical pixels each. Beauty only. */
  feeds?:readonly CameraFeed3D[]
  /** Measure this presentation. GPU timing may be unavailable or pending. */
  profile?:boolean
  /** Opt into shadowed beauty batching on an eligible batchActorSkins viewport.
   * The original meshes remain the shadow casters. */
  batchShadows?:boolean
  /** Share compatible opaque, refraction and directional shadow work across
   * live realistic views. Requires batchActorSkins and shareActorMaterials.
   * Other passes stay independent. */
  sharedViewWork?:boolean
  /** Queue material programs once on the first requested non-cel beauty pass. */
  precompile?:boolean
  capture?:boolean
  previous?:Map<string,unknown>
  /** Use this legacy single-group selector or attachments, never both. */
  attachment?:{joint:string;actor:string;offset:number[];scale:number;children:number}
  /** Immutable root bindings. Offset places the prop-local pivot relative to
   * the joint. World (default) keeps the node's orientation and scale.
   * Joint inherits the full joint transform including scale, before applying
   * the node's authored XYZ rotation and scale. Replace the list on edits. */
  attachments?:readonly {node:string;actor:string;joint:string;offset?:Point;space?:'world'|'joint';pivot?:Point}[]
}
export interface PanelPoint {
  x:number; y:number; depth:number; inside:boolean
}
/** Coordinates use top-left drawing-buffer pixels. Queries expire at callback return. */
export interface PanelQuery {
  readonly id:string
  readonly left:number; readonly top:number; readonly width:number; readonly height:number
  project(point:Point):PanelPoint|null
  joint(actor:string,joint:string):PanelPoint|null
  ray(x:number,y:number):{origin:Point;direction:Point}
  /** Null for a clear ray or a point outside this panel. Distances start at the near plane. */
  occluder(point:Point):import('../visual-deformation.js').VisualHit3D|null
  /** Projected triangle extents before material tests and occlusion. Rectilinear panels only. */
  bounds(id:string):{left:number;top:number;width:number;height:number;clipped:boolean}|null
}
export type Pixels={width:number;height:number;rgba:Uint8Array|Uint8ClampedArray}
export type ExposureSample={frame:Frame3D;views:readonly Panel[];options?:Options}
export function createCameraBank(view:Viewport,renderer:unknown,beforeDraw?:(scene:unknown,camera:unknown)=>void|(()=>void)):{
 /** Last 120 measured passes. Query again later for asynchronous GPU results. */
 diagnostics():CameraDiagnostics3D
 readonly hdr:boolean
 readonly evaluations:number
 /** Compile the requested panels, then present one frame. Keep inputs
  * immutable until settlement. A newer draw or disposal cancels preparation.
  * The optional beforeDraw callback runs only on presentation. */
 prepareFrameAsync(data:Frame3D,panels:readonly Panel[],options?:Options & {signal?:AbortSignal;measure?:PreparationMeasure3D;upcomingLooks?:readonly NonNullable<Settings['look']>[]}):Promise<ReturnType<Viewport['render']>>
 render(data:Frame3D,panels:readonly Panel[],options?:Options):ReturnType<Viewport['render']>
 /** Present the frame and visit each resolved camera synchronously before drawing its panel. */
 inspect(data:Frame3D,panels:readonly Panel[],visit:(query:PanelQuery)=>void,options?:Options):ReturnType<Viewport['render']>
 /** Invalidate the evaluated frame and remove one or all entries from a caller-owned motion reference. */
 resetHistory(history?:Map<string,unknown>,panelId?:string):void
 reference(data:Frame3D,panels:readonly Panel[],options?:Options):Map<string,unknown>
 capture(data:Frame3D,panels:readonly Panel[],pass?:Pass,options?:Options):Pixels & {pass:Pass;labels?:Record<number,string>;objects?:Record<number,{kind:'node'|'actor';id:string}>}
 expose(params:{frame:number;rate:import('./capture.js').FrameRate;start?:number;end?:number;count?:number;seed?:number;angle?:number;screenTiming?:'final'|'sample';finalScreen?:import('../index.js').ScreenPass|readonly import('../index.js').ScreenPass[];signal?:AbortSignal;target?:Pixels},
   sample:(time:number)=>ExposureSample|Promise<ExposureSample>):Promise<Pixels>
 dispose():void
}

export function frameSeconds(frame:number, rate:{numerator:number;denominator:number}):number
export function validateViews(views:readonly Panel[]):void
