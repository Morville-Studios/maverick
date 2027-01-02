import type {ScreenItem} from './scene.js'

type Axis=NonNullable<ScreenItem['gradient']>
export class Gradient2D {
  readonly stops:[number,string][]=[]
  constructor(readonly axis:Axis){
    if(!axis.every(Number.isFinite))throw RangeError('Invalid gradient coordinates')
    if(axis.length===6 && (axis[0]!==axis[3]||axis[1]!==axis[4]||axis[2]<0||axis[5]<0))
      throw RangeError('Radial gradients need concentric circles and nonnegative radii')
  }
  addColorStop(offset:number,css:string){
    if(!(offset>=0&&offset<=1))throw RangeError('Gradient stops must be in [0,1]')
    this.stops.push([offset,css])
  }
}

export type DrawPaint=string|Gradient2D
export type Affine=NonNullable<ScreenItem['transform']>
const identity:Affine=[1,0,0,1,0,0]
export function inverse([a,b,c,d,e,f]:Affine):Affine|undefined{
  const det=a*d-b*c
  if(!det)return undefined
  return [d/det,-b/det,-c/det,a/det,(c*f-d*e)/det,(b*e-a*f)/det]
}

function adjustment(value:string):ScreenItem['adjust']{
  if(value==='none')return
  let gray=0,brightness=1
  const unparsed=value.replace(/(grayscale|brightness)\(\s*(\d*\.?\d+)\s*(%?)\s*\)/g,(_,kind,n,percent)=>{
    const amount=Number(n)/(percent?100:1)
    if(kind==='grayscale')gray=Math.min(1,amount)
    else brightness=amount
    return ''
  })
  if(unparsed.trim())throw RangeError('Expected grayscale or brightness')
  return [gray,brightness]
}

class BrushStyle {
  fillStyle:DrawPaint='#000'
  strokeStyle:DrawPaint='#000'
  lineWidth=1
  lineJoin:CanvasLineJoin='miter'
  lineCap:CanvasLineCap='butt'
  globalAlpha=1
  globalCompositeOperation:'source-over'|'lighter'|'multiply'='source-over'
  imageSmoothingEnabled=true
  imageTint='#fff'
  imageSmoothingQuality:ImageSmoothingQuality='low'
  font='10px sans-serif'
  textAlign:CanvasTextAlign='start'
  textBaseline:CanvasTextBaseline='alphabetic'
  direction:CanvasDirection='inherit'
  shadowBlur=0
  shadowOffsetX=0
  shadowOffsetY=0
  shadowColor='transparent'
  masks:ScreenItem['masks']
  protected matrix:Affine=identity
  protected bounds:ScreenItem['clip']
  protected polygon:ScreenItem['polygon']
  protected dash:number[]=[]
  protected adjust:ScreenItem['adjust']
  protected filterText='none'
  lineDashOffset=0
}

/** Immutable transform and clip values are shared by commands until changed. */
export class BrushState extends BrushStyle {
  readonly #stack:BrushStyle[]=[]
  // Only copy the style fields. The owning encoder and path never belong to the save stack.
  readonly #keys=Object.keys(new BrushStyle())
  save(){
    const snapshot=new BrushStyle()
    for(const key of this.#keys)Reflect.set(snapshot,key,Reflect.get(this,key))
    this.#stack.push(snapshot)
  }
  restore(){
    const snapshot=this.#stack.pop()
    if(snapshot)Object.assign(this,snapshot)
  }
  protected resetState(){
    this.#stack.length=0
    Object.assign(this,new BrushStyle())
  }
  set filter(value:string){this.adjust=adjustment(value);this.filterText=value}
  get filter(){return this.filterText}
  createLinearGradient(x:number,y:number,endX:number,endY:number){return new Gradient2D([x,y,endX,endY])}
  createRadialGradient(x:number,y:number,r:number,endX:number,endY:number,endRadius:number){
    return new Gradient2D([x,y,r,endX,endY,endRadius])
  }
  getLineDash(){return this.dash.slice()}
  setLineDash(pattern:number[]){
    if(pattern.some(n=>n<0||!Number.isFinite(n)))throw RangeError('Invalid dash lengths')
    this.dash=pattern.length%2?[...pattern,...pattern]:pattern.slice()
  }
  resetTransform(){this.matrix=identity}
  getTransform(){
    const [a,b,c,d,e,f]=this.matrix
    return {a,b,c,d,e,f}
  }
  setTransform(...values:[number,number,number,number,number,number]){
    if(values.every(Number.isFinite))this.matrix=values
  }
  transform(a:number,b:number,c:number,d:number,e:number,f:number){
    const [m,n,o,p,x,y]=this.matrix
    this.setTransform(m*a+o*b,n*a+p*b,m*c+o*d,n*c+p*d,m*e+o*f+x,n*e+p*f+y)
  }
  rotate(angle:number){
    const c=Math.cos(angle),s=Math.sin(angle)
    this.transform(c,s,-s,c,0,0)
  }
  scale(x:number,y:number){this.transform(x,0,0,y,0,0)}
  translate(x:number,y:number){this.transform(1,0,0,1,x,y)}
  protected get affine(){return this.matrix===identity?undefined:this.matrix}
}
