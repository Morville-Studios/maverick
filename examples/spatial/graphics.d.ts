export interface GraphicsPreferences {
  filter:'pixelated'|'auto'
  scale:number
  shadows:boolean
  brightness:number
}
export function graphics(options:{
  canvas:HTMLCanvasElement
  key:string
  settings:(keyof GraphicsPreferences)[]
  mount?:HTMLElement
  onChange?:(preferences:GraphicsPreferences)=>void
}):()=>void
