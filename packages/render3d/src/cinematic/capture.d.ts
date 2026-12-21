import type {Pass,Pixels} from './views.js'
export const passes: readonly Pass[]
export function captureRange<T,R>(plan:{
  start:number;end:number;rate:number;audioRate?:number;signal?:AbortSignal;channels?:Pass[]
  sample(frame:number,seconds:number):T|Promise<T>
  render(state:T,pass:Pass):R|Promise<R>
  write(result:{index:number;seconds:number;audioStart:number;audioEnd:number;images:Partial<Record<Pass,R>>}):void|Promise<void>
}):Promise<{next:number;complete:boolean}>
export function playback(config:{
  rate:number;end:number;restore():void;show(index:number,seconds:number):void
  events?:Array<{frame:number;fire():void}>
}):{seek(index:number):void;advance(index:number):void;skip():void;dispose():void}
export function shutterSamples(settings:{frame:number;rate:number;start?:number;end?:number;angle?:number;count?:number;seed?:number}):Array<{seconds:number;jitter:number[]}>
export function accumulate<T>(samples:T[],draw:(sample:T)=>Pixels|Promise<Pixels>):Promise<Pixels>
