import type {Stats,Viewport3D} from './index.js'

// The optional profiler registers only while attached. Avoid importing its GPU
// timer, inspection materials or reporting code into every game.
export const submissions=new WeakMap<Viewport3D,(draw:()=>Stats,items:number)=>Stats>()
