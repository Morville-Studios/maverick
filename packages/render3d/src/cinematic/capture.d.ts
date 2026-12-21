import type {Pass,Pixels} from './views.js'
export type FrameRate=number|{numerator:number;denominator:number}
export type TakePlan=Omit<CapturePlan<unknown,Pixels & {pass:Pass;labels?:Record<number,string>}>,'sample'|'render'>&{
  bank:Pick<ReturnType<typeof import('./views.js').createCameraBank>,'capture'|'reference'>
  width:number;height:number;yieldEvery?:number
  sample(frame:number,seconds:number):TakeSample|Promise<TakeSample>
  progress?:(checkpoint:CaptureProgress)=>void|Promise<void>
}
type TakeSample=import('./views.js').ExposureSample & {cut?:boolean}
export function captureTake(plan:TakePlan):Promise<CaptureProgress>
export const passes: readonly Pass[]
export type CapturePlan<T,R>={
  start:number;end:number;rate:FrameRate;audioRate?:number;signal?:AbortSignal;channels?:Pass[]
  sample(frame:number,seconds:number):T|Promise<T>
  render(state:T,pass:Pass):R|Promise<R>
  write(result:{index:number;seconds:number;audioStart:number;audioEnd:number;images:Partial<Record<Pass,R>>}):void|Promise<void>
}
export function captureRange<T,R>(plan:CapturePlan<T,R>):Promise<{next:number;complete:boolean}>
export type CaptureProgress={
  next:number;complete:boolean;frames:number;bytes:number;elapsedMs:number;slowestMs:number;fps:number
}
/** Stream one RGBA frame at a time. End is exclusive. Resume using the last acknowledged next index. */
export function captureSequence<T,R extends Pixels>(plan:CapturePlan<T,R>&{
  width:number;height:number;yieldEvery?:number
  progress?:(checkpoint:CaptureProgress)=>void|Promise<void>
}):Promise<CaptureProgress>
export function playback(config:{
  rate:FrameRate;end:number;restore():void;show(index:number,seconds:number):void
  events?:Array<{frame:number;fire():void}>
}):{seek(index:number):void;advance(index:number):void;skip():void;dispose():void}
export function shutterSamples(settings:{frame:number;rate:FrameRate;start?:number;end?:number;angle?:number;count?:number;seed?:number}):Array<{seconds:number;jitter:number[]}>
export function accumulate<T>(samples:T[],draw:(sample:T)=>Pixels|Promise<Pixels>):Promise<Pixels>
