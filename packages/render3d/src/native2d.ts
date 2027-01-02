import {submissions} from './submission.js'
import {createViewport} from './index.js'
import {imageWidth,imageHeight} from './scene.js'
import {BrushPath} from './brush-path.js'
import {BrushAssets} from './brush-assets.js'
import {glyphRun} from './glyph-atlas.js'
import {surfaces,worlds,frameStats} from './passes.js'
import {captureSnapshot,layerSize,directGroups} from './shader-image.js'
import type {GPUImage,GPUSnapshot,ScreenImage,ShaderImage,ShaderImageDraw,SnapshotOptions} from './gpu-image-types.js'
import type {DrawPaint} from './brush-state.js'
import type {Frame3D,ScreenItem,ScreenPass,ScreenEffects} from './scene.js'

export type {DrawPaint,Gradient2D} from './brush-state.js'
type Image=NonNullable<ScreenItem['image']>
type Light={x:number,y:number,radius:number,color:string,intensity:number,height?:number}
const painting=new WeakSet<ScreenImage>()

/** Encode logical drawing commands without acquiring a second presentation context. */
export class Encoder2D extends BrushPath {
  readonly #pool:ScreenItem[]=[]
  #cursor=0
  #dirty?:WeakSet<Image>
  #child?:Encoder2D
  #busy=false
  constructor(private readonly assets:BrushAssets,private readonly reset:()=>void,
    private readonly capture:(options:SnapshotOptions|GPUSnapshot)=>GPUSnapshot,private readonly view?:object,
    private readonly direct?:(shader:ShaderImage,entries:readonly ShaderImageDraw[])=>void){super()}
  /** Submit a full-view composite shader group in screen coordinates. Its own
   * uniforms define placement, coverage and opacity, independently of brush state. */
  drawShaderGroup(shader:ShaderImage,entries:readonly ShaderImageDraw[]){
    if(!this.direct)throw Error('Direct shaders require the visible surface')
    this.direct(shader,entries)
  }
  /** Replace a transparent target using independent drawing state. Logical dimensions
   * default to target pixels. The callback is synchronous and must not retain its brush. */
  paintLayer(target:ScreenImage,paint:(draw:Draw2D)=>void,width?:number,height?:number):GPUImage{
    const size=layerSize(target,this.view&&surfaces.get(this.view))
    const w=width??size.width,h=height??size.height
    if(![w,h].every(n=>Number.isFinite(n)&&n>0&&n<=size.renderer.capabilities.maxTextureSize))
      throw RangeError('Invalid logical layer dimensions')
    if(painting.has(target))throw Error('Cannot recursively paint the same screen image')
    if(this.#busy)throw Error('Use the supplied brush for nested layers')
    const child=this.#child??=new Encoder2D(this.assets,()=>this.#child!.release(),
      ()=>{throw Error('Snapshots require the visible surface')},this.view)
    child.width=w;child.height=h;child.dpr=Math.max(size.width/w,size.height/h)
    painting.add(target)
    this.#busy=true
    try{
      const value:unknown=paint(child)
      if(value&&typeof value==='object'&&'then' in value)throw Error('Layer drawing must be synchronous')
      return target.render({width:w,height:h,items:child.items})
    }finally{
      painting.delete(target)
      this.#busy=false
      child.release()
      child.resetState()
      child.beginPath()
    }
  }
  /** Flush pending commands and retain a same-view GPU image. Dispose after its final submitted draw. */
  snapshot(options:SnapshotOptions={}){return this.capture(options)}
  /** Replace an unfiltered premultiplied snapshot after submitting its prior draws. */
  refreshSnapshot(snapshot:GPUSnapshot){return this.capture(snapshot)}
  width=1
  height=1
  dpr=1
  items:ScreenItem[]=[]
  protected command(x:number,y:number,width:number,height:number){
    const pool=this.#pool
    let item=pool[this.#cursor]
    if(!item){
      item={x,y,width,height}
      if(this.#cursor>=4096)return item
      pool.push(item)
    }else{
      item.x=x;item.y=y;item.width=width;item.height=height
    }
    this.#cursor++
    return item
  }
  release(){
    for(let i=0;i<this.#cursor;i++){
      const item=this.#pool[i]
      item.smoothing=item.dynamic=item.blur=item.mipmaps=undefined
      item.image=item.clip=item.polygon=item.crop=item.circle=item.transform=undefined
      item.masks=item.box=item.gradient=item.adjust=undefined
    }
    this.#cursor=0
    this.#dirty=undefined
    this.items.length=0
  }
  discard(){
    this.resetState()
    this.beginPath()
    this.assets.reset()
  }
  clear(){
    this.reset()
    this.resetTransform()
  }
  /** Call after changing cached artwork, before drawing it for the first time in a frame. */
  invalidateImage(image:Image){(this.#dirty??=new WeakSet()).add(image)}
  protected emit(item:ScreenItem,style?:DrawPaint){
    if(!item.width||!item.height||this.globalAlpha<=0)return
    const [a,b,c,d,e,f]=this.matrix
    const shadow=this.shadowColor!=='transparent'?this.assets.color(this.shadowColor):0
    if(!shadow&&a>0&&b===0&&c===0&&d>0&&(
      a*item.x+e>=this.width||d*item.y+f>=this.height||
      a*(item.x+item.width)+e<=0||d*(item.y+item.height)+f<=0))return
    if(style!==undefined&&typeof style!=='string'){
      const axis=style.axis
      if(!style.stops.length||(axis.length===4?axis[0]===axis[2]&&axis[1]===axis[3]:axis[2]===axis[5]))return
      item.image=this.assets.ramp(style)
      item.smoothing=true
      item.gradient=axis
    }
    const paint=typeof style==='string'?this.assets.color(style):0xffffffff
    const mode=this.globalCompositeOperation
    item.clip=this.bounds
    item.masks=item.polygon&&this.polygon?this.withPolygon():this.masks
    item.polygon??=this.polygon
    item.transform=this.affine
    item.adjust=this.adjust
    item.color=paint>>>8
    item.blend=mode==='lighter'?'additive':mode==='multiply'?'multiply':'normal'
    item.opacity=Math.min(1,this.globalAlpha)*(paint&255)/255
    if(shadow&255){
      const {x,y,width:w,height:h}=item
      const blur=Math.max(0,this.shadowBlur),pad=2*blur
      const under=this.command(x-pad,y-pad,w+pad*2,h+pad*2)
      under.color=shadow>>>8
      under.opacity=item.opacity*(shadow&255)/255
      under.blend=item.blend
      under.masks=item.masks
      under.clip=item.clip
      under.transform=[a,b,c,d,e+this.shadowOffsetX,f+this.shadowOffsetY]
      under.blur=blur
      under.box=item.box??[x+w/2,y+h/2,w/2,h/2,item.circle?.[2]??0,item.circle?.[3]??0]
      if(item.image&&!item.gradient){
        under.image=item.image
        under.dynamic=item.dynamic
        under.crop=item.crop
        under.smoothing=item.smoothing
        under.mipmaps=item.mipmaps
      }
      this.items.push(under)
    }
    this.items.push(item)
  }
  drawImage(image:Image,x:number,y:number,w=imageWidth(image),h=imageHeight(image),dx?:number,dy?:number,dw?:number,dh?:number){
    const item=this.command(dx??x,dy??y,dw??w,dh??h)
    if(dx!==undefined)item.crop=[x,y,w,h]
    item.image=image
    item.dynamic=this.#dirty?.has(image)
    item.smoothing=this.imageSmoothingEnabled
    item.mipmaps=dx===undefined&&this.imageSmoothingEnabled&&this.imageSmoothingQuality==='high'
    this.emit(item,this.imageTint==='#fff'?undefined:this.imageTint)
  }
  measureText(text:string){return this.assets.measure(this,text)}
  private label(text:string,x:number,y:number,outline:boolean,maxWidth?:number){
    if(!text)return
    if(this.assets.strict){
      const style=outline?this.strokeStyle:this.fillStyle
      if(typeof style!=='string')throw Error('Atlas text requires a solid color')
      glyphRun(this.assets.strict,this,text,outline?this.lineWidth:0,x,y,maxWidth,(image,crop,x,y,w,h)=>{
        const item=this.command(x,y,w,h)
        item.image=image
        item.crop=crop
        item.smoothing=this.imageSmoothingEnabled
        this.emit(item,style)
      })
      return
    }
    const {image,left,top}=this.assets.label(this,text,x,y,outline,this.dpr,maxWidth)
    const item=this.command(x-left,y-top,image.width/this.dpr,image.height/this.dpr)
    item.image=image
    this.emit(item)
  }
  fillText(text:string,x:number,y:number,w?:number){this.label(text,x,y,false,w)}
  strokeText(text:string,x:number,y:number,w?:number){this.label(text,x,y,true,w)}
}

export type Draw2D=Omit<Encoder2D,'width'|'height'|'dpr'|'items'|'release'|'discard'>
export type NativeSurface2D=ReturnType<typeof createNative2D>

export function createNative2D(canvas:HTMLCanvasElement,options?:Parameters<typeof createViewport>[1]){
  const assets=new BrushAssets(()=>canvas.ownerDocument.createElement('canvas'),options?.strictGPU?options:undefined)
  const view=createViewport(canvas,{...options,retain2D:true})
  // Replace cached fallback glyphs once a web font finishes loading.
  const fonts=options?.strictGPU?undefined:canvas.ownerDocument.fonts
  const invalidateGlyphs=()=>assets.reset()
  fonts?.addEventListener('loadingdone',invalidateGlyphs)
  const passes:ScreenPass[]=[]
  let world:Frame3D|undefined
  let clear=false
  function release(){
    world=undefined
    if(passes.length)draw.items=passes[0].items as ScreenItem[]
    draw.release()
    passes.length=0
  }
  let splitting=false
  const draw=new Encoder2D(assets,()=>{release();clear=true},snapshot,view,direct)
  function split(){
    worlds.get(view)!.passes.split()
    splitting=true
    try{surface.flush({vignette:0,glow:0,tint:'#fff'})}
    finally{splitting=false}
  }
  function direct(shader:ShaderImage,entries:readonly ShaderImageDraw[]){
    const renderer=surfaces.get(view),group=directGroups.get(shader)
    if(!renderer||view.status!=='ready'||!group)throw Error('Direct draws require a live composite shader')
    split()
    function submit(){
      group!(renderer!,entries)
      return frameStats(renderer!,view.status,true)
    }
    const observer=submissions.get(view)
    if(observer)observer(submit,entries.length)
    else submit()
  }
  function snapshot(options:SnapshotOptions|GPUSnapshot):GPUSnapshot{
    const renderer=surfaces.get(view)
    if(!renderer||view.status!=='ready')throw Error('Snapshot needs a live viewport')
    split()
    return captureSnapshot(renderer,options)
  }
  function finish(effects?:ScreenEffects){
    passes.push({width:draw.width,height:draw.height,items:draw.items,effects})
    draw.items=[]
  }
  const rgb=(css:string)=>assets.color(css)>>>8
  const commands:Draw2D=draw
  const surface={
    draw:commands,view,
    discard(){
      worlds.get(view)?.passes.finishSplit()
      release()
      clear=false
      draw.discard()
    },
    draw3D(frame:Frame3D){
      release()
      world=frame
      clear=true
    },
    resize(w:number,h:number,ratio:number){
      view.resize(w,h,ratio)
      draw.width=w;draw.height=h;draw.dpr=ratio
    },
    lighting(ambient:string,darkness:number,lights:Light[],shadows?:ScreenEffects['shadows']){
      finish({ambient:rgb(ambient),darkness,lights:lights.map(l=>({...l,color:rgb(l.color)})),shadows})
    },
    flush({vignette,glow,tint}:{vignette:number,glow:number,tint:string}){
      if(!world&&!clear&&!passes.length&&!draw.items.length){
        if(!splitting){worlds.get(view)?.passes.finishSplit();assets.sweep()}
        return
      }
      const color=rgb(tint)
      finish(vignette||glow||color!==0xffffff?{vignette,glow,tint:color}:undefined)
      function submit(){
        if(world)return view.render({...world,background:world.background??0x151a26,
          overlays:[...world.overlays??[],...passes]},{clear})
        if(!clear && view.status==='ready'){
          const renderer=surfaces.get(view)!
          worlds.get(view)!.passes.overlay(passes)
          return frameStats(renderer,view.status,true)
        }
        return view.render({nodes:[],overlays:passes,
          camera:{kind:'orthographic',height:1,position:[0,0,1],target:[0,0,0]}},{clear})
      }
      try {
        const observer=submissions.get(view)
        return observer?observer(submit,passes.reduce((n,p)=>n+p.items.length,0)):submit()
      } finally {
        clear=false
        release()
        if(!splitting){worlds.get(view)?.passes.finishSplit();assets.sweep()}
      }
    },
    dispose(){
      fonts?.removeEventListener('loadingdone',invalidateGlyphs)
      release()
      draw.discard()
      view.dispose()
    }
  }
  return surface
}
