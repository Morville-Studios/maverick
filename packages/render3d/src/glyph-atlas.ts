import {imageWidth,imageHeight,type ScreenItem} from './scene.js'
import {layoutScreenText} from './screen-text.js'

/** Atlas pixel units. The origin is the baseline at the start of the glyph. */
export interface AtlasGlyph {
  advance:number
  x?:number
  y?:number
  /** Leave empty for whitespace. */
  crop?:NonNullable<ScreenItem['crop']>
}
export interface GlyphAtlas {
  image:HTMLImageElement|ImageBitmap|ImageData
  size:number
  ascent:number
  descent:number
  /** Exact shaped strings take precedence over individual grapheme clusters. */
  glyphs:Readonly<Record<string,AtlasGlyph>>
}
export interface ScreenOptions {
  /** Require decoded assets and atlas text. Use with the strict Three build. */
  strictGPU?:boolean
  /** Resolve a fill atlas for zero stroke width and an outline atlas otherwise. */
  glyphs?:(font:string,strokeWidth:number)=>GlyphAtlas|undefined
}
/** Shared by all screen passes on a view, including camera-bank overlays. */
export const strictScreens=new WeakMap<object,ScreenOptions>()

export function atlasItems(options:ScreenOptions,items:readonly ScreenItem[]){
  if(!items.some(item=>item.text!==undefined))return items
  const out:ScreenItem[]=[]
  for(const item of items){
    if(item.text===undefined){out.push(item);continue}
    const {text,textStyle:style,width,height,x,y,font='16px sans-serif',...sprite}=item
    if(!text||!width||!height||!item.opacity&&item.opacity!==undefined)continue
    if(style?.outline||style?.shadow||sprite.circle||sprite.box||sprite.blur!==undefined)
      throw Error('Use Draw commands for styled atlas text')
    const state:Layout={font,textAlign:'left',textBaseline:'middle',direction:'ltr'}
    const lines=style?layoutScreenText(text,width,height,style,s=>glyphRun(options,state,s).width).lines:
      [{text,x:0,y:height/2}]
    const [cx,cy,cw,ch]=sprite.clip??[x,y,width,height]
    const l=Math.max(x,cx),t=Math.max(y,cy)
    const clip:ScreenItem['clip']=[l,t,Math.max(0,Math.min(x+width,cx+cw)-l),Math.max(0,Math.min(y+height,cy+ch)-t)]
    for(const line of lines)glyphRun(options,state,line.text,0,x+line.x,y+line.y,style?Infinity:width,
      (image,crop,x,y,width,height)=>out.push({...sprite,image,crop,x,y,width,height,clip}))
  }
  return out
}

type Layout={font:string,textAlign:CanvasTextAlign,textBaseline:CanvasTextBaseline,direction:CanvasDirection}
type Quad=(image:GlyphAtlas['image'],crop:NonNullable<AtlasGlyph['crop']>,x:number,y:number,w:number,h:number)=>void
let segmenter:Intl.Segmenter|undefined

/** Reuse the same advances and origin for measurement and drawing. */
export function glyphRun(options:ScreenOptions,state:Layout,text:string,stroke=0,x=0,y=0,maxWidth=Infinity,quad?:Quad):TextMetrics{
  const atlas=options.glyphs?.(state.font,stroke)
  if(!atlas)throw Error('Missing glyph atlas for '+state.font)
  const {image,size,ascent,descent,glyphs}=atlas
  const px=Number(/(?:^|\s)([\d.]+)px\b/.exec(state.font)?.[1])
  const w=imageWidth(image),h=imageHeight(image)
  if(![w,h,px,size,ascent,descent].every(Number.isFinite)||Math.min(w,h,px,size)<=0||
     Math.min(ascent,descent)<0||!(ascent+descent>0)||!(maxWidth>0))
    throw RangeError('Invalid atlas, px font or text dimensions')
  const scale=px/size
  const a=ascent*scale,d=descent*scale
  const rtl=state.direction==='rtl',align=state.textAlign
  const baseline=state.textBaseline
  const offset=baseline==='middle'?(a-d)/2:baseline==='top'?a:baseline==='hanging'?.8*a:
    baseline==='bottom'||baseline==='ideographic'?-d:0
  const whole=Object.hasOwn(glyphs,text)
  if(rtl&&!whole&&text)throw Error('Supply a shaped right-to-left run')
  const keys=whole?[text]:Array.from((segmenter??=new Intl.Segmenter(undefined,{granularity:'grapheme'}))
    .segment(text),part=>part.segment)
  let advance=0,minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity
  const placements=keys.map(key=>{
    if(!Object.hasOwn(glyphs,key))throw Error('Missing atlas glyph '+key)
    const glyph=glyphs[key],dx=advance+(glyph.x??0),dy=glyph.y??-ascent,crop=glyph.crop
    if(![dx,dy,glyph.advance].every(Number.isFinite)||glyph.advance<0)throw RangeError('Invalid glyph metrics')
    advance+=glyph.advance
    if(crop){
      const [u,v,cw,ch]=crop
      if(crop.length!==4||!crop.every(Number.isFinite)||u<0||v<0||cw<=0||ch<=0||u+cw>w||v+ch>h)
        throw RangeError('Invalid glyph crop')
      minX=Math.min(minX,dx);minY=Math.min(minY,dy)
      maxX=Math.max(maxX,dx+cw);maxY=Math.max(maxY,dy+ch)
    }
    return {crop,dx,dy}
  })
  const width=Math.min(advance*scale,maxWidth),sx=advance?width/advance:scale
  const shift=align==='center'?width/2:align==='right'||align===(rtl?'start':'end')?width:0
  if(quad)for(const {crop,dx,dy} of placements)if(crop)
    quad(image,crop,x-shift+dx*sx,y+offset+dy*scale,crop[2]*sx,crop[3]*scale)
  const ink=minX!==Infinity
  return {width,actualBoundingBoxLeft:ink?shift-minX*sx:0,actualBoundingBoxRight:ink?maxX*sx-shift:0,
    actualBoundingBoxAscent:ink?-minY*scale-offset:0,actualBoundingBoxDescent:ink?maxY*scale+offset:0,
    fontBoundingBoxAscent:a-offset,fontBoundingBoxDescent:d+offset,emHeightAscent:a-offset,emHeightDescent:d+offset,
    alphabeticBaseline:-offset,hangingBaseline:.8*a-offset,ideographicBaseline:-d-offset}
}
