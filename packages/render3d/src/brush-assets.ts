import {Gradient2D,type DrawPaint,type BrushState} from './brush-state.js'
import {glyphRun,type ScreenOptions} from './glyph-atlas.js'
import {rgba,rampPixels} from './strict-paint.js'

type Label={image:HTMLCanvasElement|ImageData,left:number,top:number}

/** Only font metrics, cached glyph runs and one-row color ramps touch a raster asset. */
export class BrushAssets {
  readonly #images=new Map<string,Label>()
  readonly #used=new Set<string>()
  readonly #colors=new Map<string,number>()
  readonly #pen?:CanvasRenderingContext2D
  constructor(private readonly make:()=>HTMLCanvasElement,readonly strict?:ScreenOptions){
    if(strict)return
    const tile=make()
    tile.width=tile.height=1
    const pen=tile.getContext('2d',{willReadFrequently:true})
    if(!pen)throw Error('Unable to measure text')
    this.#pen=pen
  }
  sweep(){
    for(const key of this.#images.keys())if(!this.#used.has(key))this.#images.delete(key)
    this.#used.clear()
  }
  reset(){
    this.#images.clear()
    this.#colors.clear()
    this.#used.clear()
  }
  color(css:string){
    const cached=this.#colors.get(css)
    if(cached!==undefined)return cached
    const value=this.#pen?this.sample(this.#pen,css):rgba(css)
    if(this.#colors.size>=512)this.#colors.clear()
    this.#colors.set(css,value)
    return value
  }
  private sample(pen:CanvasRenderingContext2D,css:string){
    pen.globalCompositeOperation='copy'
    pen.fillStyle='#000'
    pen.fillStyle=css
    pen.fillRect(0,0,1,1)
    const [r,g,b,a]=pen.getImageData(0,0,1,1).data
    return (r*65536+g*256+b)*256+a
  }
  ramp(style:Gradient2D){
    const key=JSON.stringify(['ramp',style.stops])
    this.#used.add(key)
    const entry=this.#images.get(key)
    if(entry)return entry.image
    if(this.strict){
      const image=new ImageData(rampPixels(style),1024)
      this.#images.set(key,{image,left:0,top:0})
      return image
    }
    const image=this.make()
    image.width=1024
    image.height=1
    const pen=image.getContext('2d')!
    const gradient=pen.createLinearGradient(.5,0,image.width-.5,0)
    for(const [offset,css] of style.stops)gradient.addColorStop(offset,css)
    pen.fillStyle=gradient
    pen.fillRect(0,0,image.width,1)
    this.#images.set(key,{image,left:0,top:0})
    return image
  }
  private font(state:BrushState,pen:CanvasRenderingContext2D){
    pen.font=state.font
    pen.textAlign=state.textAlign
    pen.textBaseline=state.textBaseline
    pen.direction=state.direction
  }
  measure(state:BrushState,text:string){
    if(!this.#pen)return glyphRun(this.strict!,state,text)
    this.font(state,this.#pen)
    return this.#pen.measureText(text)
  }
  private paint(pen:CanvasRenderingContext2D,style:DrawPaint,left:number,top:number){
    if(typeof style==='string')return style
    const axis=style.axis
    const gradient=axis.length===4
      ?pen.createLinearGradient(axis[0]+left,axis[1]+top,axis[2]+left,axis[3]+top)
      :pen.createRadialGradient(axis[0]+left,axis[1]+top,axis[2],axis[3]+left,axis[4]+top,axis[5])
    for(const [offset,css] of style.stops)gradient.addColorStop(offset,css)
    return gradient
  }
  label(state:BrushState,text:string,x:number,y:number,outline:boolean,dpr:number,maxWidth?:number){
    if(this.strict)throw Error('Use atlas glyphs in strict GPU mode')
    const style=outline?state.strokeStyle:state.fillStyle
    const {font,direction,textAlign,textBaseline,lineWidth,lineJoin}=state
    const key=JSON.stringify(['label',text,font,direction,textAlign,textBaseline,style,
      typeof style==='string'?null:[x,y],outline,lineWidth,lineJoin,maxWidth,dpr])
    this.#used.add(key)
    const cached=this.#images.get(key)
    if(cached)return cached
    const m=this.measure(state,text)
    const pad=Math.ceil(lineWidth+2)
    const left=Math.ceil(m.actualBoundingBoxLeft)+pad,top=Math.ceil(m.actualBoundingBoxAscent)+pad
    const image=this.make()
    image.width=Math.ceil(Math.max(1,left+m.actualBoundingBoxRight+pad)*dpr)
    image.height=Math.ceil(Math.max(1,top+m.actualBoundingBoxDescent+pad)*dpr)
    const pen=image.getContext('2d')!
    pen.scale(dpr,dpr)
    this.font(state,pen)
    pen.lineJoin=lineJoin
    pen.lineWidth=lineWidth
    pen.fillStyle=pen.strokeStyle=this.paint(pen,style,left-x,top-y)
    if(outline)pen.strokeText(text,left,top,maxWidth)
    else pen.fillText(text,left,top,maxWidth)
    const entry={image,left,top}
    this.#images.set(key,entry)
    return entry
  }
}
