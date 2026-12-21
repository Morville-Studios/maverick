import type {Pixels} from './views.js'
export function parseCube(text:string):{texture:unknown;size:number;lo:number[];hi:number[];dispose():void}
export function scopes(image:Pixels,columns?:number):{histogram:Uint32Array;waveform:Uint32Array;falseColor:Uint8ClampedArray;highlights:number;shadows:number}
export function safeAreas(w:number,h:number,aspect?:number):{image:number[];action:number[];title:number[]}
export function kelvin(k:number):unknown
