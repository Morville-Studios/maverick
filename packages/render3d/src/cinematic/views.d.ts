import type {Frame3D,createViewport} from '../index.js'
type Viewport=ReturnType<typeof createViewport>
export type Settings={
  look?:'realistic'|'cel'|'anime'
  /** Anime only. 2–8 paint levels, ink and brush strengths 0–1, width in panel pixels 0–5. */
  bands?:number;ink?:number;brush?:number;inkWidth?:number
  /** sRGB hexadecimal colors, such as 0x19152c. */
  inkColor?:number;shadowTint?:number
  /** Backlit silhouette intensity in 0–1 and sRGB hex color. Anime beauty only. */
  rim?:number;rimColor?:number
  /** Directional shadow strength 0–1, bias -0.01 to 0.01 and normal offset 0–0.1 metres. */
  shadowStrength?:number;shadowBias?:number;normalBias?:number
  roll?:number;shift?:number;focus?:number;aperture?:number;exposure?:number;temperature?:number;tint?:number;contrast?:number;saturation?:number;bloom?:number;vignette?:number;fog?:number;grain?:number;focusEnd?:number
  outline?:number;rolloff?:number;rise?:number;focalLength?:number;sensorHeight?:number;sensorWidth?:number;fit?:"horizontal"|"vertical"
  detail?:boolean;cascades?:boolean;environment?:number;hour?:number;halation?:number;distortion?:number
  volume?:number;breathing?:number;squeeze?:number;lutMix?:number
  lamp?:number;window?:number;fill?:number;key?:number;contacts?:number
}
export type Point=readonly number[]
export type Light={
  kind:'area'|'spot'|'point'|'sky';position:Point;target?:Point;color?:number;kelvin?:number;intensity:number
  width?:number;height?:number;ground?:number;angle?:number;softness?:number;bias?:number;radius?:number
  shadows?:boolean;shadowSize?:256|512|1024|2048;distance?:number;decay?:number
}
export type Panel={
  position:Point;target:Point;fov:number;rect:readonly number[];id:string;settings?:Settings;look?:Settings['look']
  track?:{actor:string;joint:string;offset?:Point;boom?:Point}
  focusOn?:{actor:string;joint:string};lights?:Light[];flags?:{position:Point;size:Point;rotation?:Point}[]
  environment?:unknown;lut?:ReturnType<typeof import('./finishing.js').parseCube>
  surfaces?:Record<string,{emission?:number;intensity?:number;lightMap?:unknown;cosmetics?:unknown;wrinkles?:unknown;makeup?:number;crease?:number;bounce?:number}>
  seed?:number;jitter?:readonly number[];transparent?:boolean
}
export type Pass='beauty'|'alpha'|'depth'|'normal'|'id'|'shadow'|'motion'
export type Options={capture?:boolean;previous?:Map<string,unknown>;attachment?:{joint:string;actor:string;offset:number[];scale:number;children:number}}
export type Pixels={width:number;height:number;rgba:Uint8Array|Uint8ClampedArray}
export type ExposureSample={frame:Frame3D;views:readonly Panel[];options?:Options}
export function createCameraBank(view:Viewport,renderer:unknown,beforeDraw?:(scene:unknown,camera:unknown)=>void|(()=>void)):{
 readonly hdr:boolean
 readonly evaluations:number
 render(data:Frame3D,panels:readonly Panel[],options?:Options):ReturnType<Viewport['render']>
 reference(data:Frame3D,panels:readonly Panel[],options?:Options):Map<string,unknown>
 capture(data:Frame3D,panels:readonly Panel[],pass?:Pass,options?:Options):Pixels & {pass:Pass;labels?:Record<number,string>}
 expose(params:{frame:number;rate:import('./capture.js').FrameRate;start?:number;end?:number;count?:number;seed?:number;angle?:number},
   sample:(time:number)=>ExposureSample|Promise<ExposureSample>):Promise<Pixels>
 dispose():void
}

export function frameSeconds(frame:number, rate:{numerator:number;denominator:number}):number
export function validateViews(views:readonly Panel[]):void
