export interface ColorPixels {
  width:number
  height:number
  rgba:Uint8Array|Uint8ClampedArray
}
/** IRIDAS 3D LUT as transferable RGBA float data with red varying fastest. */
export function parseCubeData(text:string):{data:Float32Array;size:number;lo:number[];hi:number[]}
/** sRGB channels from 0 to 1 for a lamp temperature in kelvin. */
export function kelvinSRGB(k:number):[number,number,number]
/** Map a normalized grade from −1 (cool) through 0 (neutral) to +1 (warm). */
export function temperatureFromWarmth(stops:number):number
export function scopes(image:ColorPixels,columns?:number):{histogram:Uint32Array;waveform:Uint32Array;falseColor:Uint8ClampedArray;highlights:number;shadows:number}
export function safeAreas(w:number,h:number,aspect?:number):{image:number[];action:number[];title:number[]}
