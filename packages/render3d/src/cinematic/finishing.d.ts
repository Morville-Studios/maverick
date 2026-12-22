export * from './color.js'
import type {Light, Settings} from './views.js'
/** Fresh point lamp, area window, sky fill and spot key, in that order. */
export function studioLights(settings?:Settings):[Light,Light,Light,Light]
export function parseCube(text:string):{texture:unknown;size:number;lo:number[];hi:number[];dispose():void}
export function kelvin(k:number):unknown
