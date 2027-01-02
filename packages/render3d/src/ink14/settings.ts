export const inkPresets=['pencil','clean','manga','detailed','colored','comic','novel'] as const
export const inkPens=['g','maru','brush','dry','technical','white'] as const
export const inkPasses=['line','flat','shadow','tone','highlight','hatch','alpha','objectId','materialId','depth','normal','final'] as const
export type InkPreset=typeof inkPresets[number]
export type InkPen=typeof inkPens[number]
export type InkPass=typeof inkPasses[number]

/** Pixels are in full-output coordinates. Angles use radians. Masks are linear coverage. */
export interface InkSettings {
  preset:InkPreset
  pen:InkPen
  fill:'white'|'gray'|'color'
  pattern:'none'|'dots'|'halftone'|'stippling'
  hatch:'none'|'parallel'|'cross'
  anchor:'output'|'surface'
  background:'white'|'transparent'
  width:number
  interior:number
  depthBreak:number
  crease:number
  curvature:number
  materials:boolean
  smoothing:number
  binary:boolean
  bands:number
  threshold:number
  highlight:number
  pitch:number
  angle:number
  density:number
  shadeResponse:number
  seed:number
  samples:1|2|4
  ink:number
  referenceWidth:number
}

const base:InkSettings={preset:'clean',pen:'technical',fill:'white',pattern:'none',hatch:'none',
  anchor:'output',background:'white',width:2,interior:1,depthBreak:.03,crease:.6,curvature:.3,
  materials:false,smoothing:1,binary:true,bands:2,threshold:.35,highlight:.94,
  pitch:8,angle:Math.PI/6,density:.5,shadeResponse:1,seed:1,samples:2,ink:0,referenceWidth:0}
const looks:Record<InkPreset,Partial<InkSettings>>={
  clean:{},
  pencil:{pen:'dry',ink:0x49413d,width:1,interior:.6,fill:'gray',bands:5,threshold:.08,hatch:'parallel'},
  manga:{pen:'g',pattern:'dots',threshold:.22},
  detailed:{pen:'maru',pattern:'dots',density:.32,hatch:'cross',materials:true,threshold:.16},
  colored:{pen:'g',fill:'color',bands:6,pattern:'dots',threshold:.1,density:.22},
  comic:{pen:'brush',fill:'color',bands:4,pattern:'halftone',width:3,threshold:.23},
  novel:{pen:'brush',fill:'color',bands:5,hatch:'cross',ink:0x201729,threshold:.28}
}
export function resolveInk(settings:Partial<InkSettings>={}):InkSettings{
  const preset=settings.preset??'clean'
  if(!inkPresets.includes(preset))throw RangeError('Invalid ink preset')
  const s={...base,binary:preset==='clean',...looks[preset],...settings}
  for(const key of Object.keys(s) as (keyof InkSettings)[]){
    if(!Object.hasOwn(base,key)||typeof s[key]!==typeof base[key])throw RangeError('Invalid ink setting '+key)
  }
  if(!inkPens.includes(s.pen)||!['white','gray','color'].includes(s.fill)||
    !['none','dots','halftone','stippling'].includes(s.pattern)||!['none','parallel','cross'].includes(s.hatch)||
    !['output','surface'].includes(s.anchor)||!['white','transparent'].includes(s.background)||
    ![1,2,4].includes(s.samples)||![s.width,s.interior].every(n=>n>=0&&n<=64)||
    ![s.smoothing,s.density,s.threshold,s.highlight,s.shadeResponse].every(n=>n>=0&&n<=1)||
    ![s.crease,s.curvature].every(n=>n>=0&&n<=Math.PI)||s.depthBreak<0||!Number.isFinite(s.depthBreak)||
    !(s.pitch>=1&&s.pitch<=65536)||!Number.isFinite(s.angle)||!Number.isSafeInteger(s.seed)||
    !Number.isInteger(s.ink)||s.ink<0||s.ink>0xffffff||!Number.isInteger(s.bands)||s.bands<2||s.bands>256||
    !Number.isInteger(s.referenceWidth)||s.referenceWidth<0)throw RangeError('Invalid ink settings')
  return s
}

/** Annotation arrays use the same projection and top-left bounds as the registered capture.
 * Use unsigned 8-bit values for coverage and scalar control masks, zero group for no grouping. */
export interface InkGuides {
  suppress?:Uint8Array
  mark?:Uint8Array
  white?:Uint8Array
  reserve?:Uint8Array
  tone?:Uint8Array
  shadow?:Uint8Array
  group?:Uint32Array
  /** Primitive-local feature IDs within a group. Negative values are companion rows. */
  lock?:Int32Array
  /** Pattern directions in anchor-space radians, before adding the artist's angle. */
  flow?:Float32Array
  /** Two reference-pixel coordinates per sample in surface space. */
  surface?:Float32Array
  /** Per-pixel multiplier for projected stroke width, between 0 and 1. */
  weight?:Float32Array
}
export interface InkFrame {
  frameId:string
  projection:string
  width:number
  height:number
  beauty:Uint8Array|Uint8ClampedArray
  alpha:Uint8Array
  objectId:Uint32Array
  materialId?:Uint32Array
  /** Positive camera distance in scene units and signed unit normals in view space. */
  depth:Float32Array
  normal:Float32Array
  shadow?:Uint8Array
  guides?:InkGuides
}
export interface InkStroke {
  points:readonly (readonly [x:number,y:number])[]
  objectId:number
  /** Optional visibility test for self-occlusion. One depth per point. */
  depth?:readonly number[]
  tolerance?:number
  pen?:InkPen
  width?:number
  /** Equal-spaced multipliers sampled over arc length. */
  pressure?:readonly number[]
  taper?:readonly [start:number,end:number]
}
export interface InkRequest {
  settings?:Partial<InkSettings>
  strokes?:readonly InkStroke[]
  passes?:readonly InkPass[]
  signal?:AbortSignal
  /** Upper bound on dedicated output and coverage buffers per tile. */
  maxBytes?:number
}
export interface InkPlanes {
  line?:Uint8Array
  flat?:Uint8Array
  shadow?:Uint8Array
  tone?:Uint8Array
  highlight?:Uint8Array
  hatch?:Uint8Array
  alpha?:Uint8Array
  objectId?:Uint32Array
  materialId?:Uint32Array
  depth?:Float32Array
  normal?:Float32Array
  final?:Uint8Array
}
export interface InkBounds {x:number;y:number;width:number;height:number}
export interface InkResult extends InkBounds {
  frameId:string
  projection:string
  settings:InkSettings
  layers:InkPlanes
  unsupported:InkPass[]
  bufferBytes:number
}
