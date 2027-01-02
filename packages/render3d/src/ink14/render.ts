import {inkPasses,resolveInk,type InkFrame,type InkRequest,type InkPlanes,type InkSettings,type InkResult,type InkBounds} from './settings.js'
import {checkStroke,strokeMask} from './stroke.js'
import {edges} from './edges.js'
import {printPattern} from './tones.js'

function dimensions(w:number,h:number){
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>65536||h>65536||w*h>67108864)
    throw RangeError('Invalid illustration dimensions')
}
function prepare(f:InkFrame,r:InkRequest){
  r.signal?.throwIfAborted()
  dimensions(f.width,f.height)
  const n=f.width*f.height,s=resolveInk(r.settings)
  const passes=new Set(r.passes??['final' as const])
  if(!f.frameId||!f.projection||!passes.size||[...passes].some(p=>!inkPasses.includes(p))||
    (!(f.beauty instanceof Uint8Array)&&!(f.beauty instanceof Uint8ClampedArray))||f.beauty.length!==4*n||
    !(f.alpha instanceof Uint8Array)||f.alpha.length!==n||!(f.objectId instanceof Uint32Array)||f.objectId.length!==n||
    !(f.depth instanceof Float32Array)||f.depth.length!==n||!(f.normal instanceof Float32Array)||f.normal.length!==n*3||
    f.materialId&&(!(f.materialId instanceof Uint32Array)||f.materialId.length!==n)||
    f.shadow&&(!(f.shadow instanceof Uint8Array)||f.shadow.length!==n))
    throw RangeError('Mismatched illustration buffers or passes')
  for(const [name,data] of Object.entries(f.guides??{})){
    if(!data)continue
    const expected=name==='group'?Uint32Array:name==='lock'?Int32Array:
      ['weight','surface','flow'].includes(name)?Float32Array:Uint8Array
    if(!(data instanceof expected)||data.length!==n*(name==='surface'?2:1)||
      data instanceof Int32Array&&(!f.guides?.group||!data.every(v=>Math.abs(v)<=65535))||
      data instanceof Float32Array&&!data.every(v=>Number.isFinite(v)&&(name!=='weight'||v>=0&&v<=1)))
      throw RangeError('Invalid ink guide '+name)
  }
  if(!f.depth.every(v=>Number.isFinite(v)&&v>=0)||!f.normal.every(Number.isFinite))throw RangeError('Invalid geometry data')
  for(const stroke of r.strokes??[])checkStroke(stroke)
  const scale=s.referenceWidth?f.width/s.referenceWidth:1
  if(Math.max(s.width,s.interior,...(r.strokes??[]).map(p=>p.width??0))*scale>128)
    throw RangeError('Scaled line width exceeds 128 pixels')
  return {f,r,s,passes,scale}
}

function blend(rgb:number,ink:number,alpha:number){
  return Math.round((rgb*(255-alpha)+ink*alpha)/255)
}
function channel(s:InkSettings,c:number,rgb:number,shadow:number,tone:number,hatch:number,line:number,highlight:number,alpha:number){
  const ink=(s.ink>>>(16-8*c))&255
  for(const mask of [shadow,tone,hatch,line])if(mask)rgb=blend(rgb,ink,mask)
  if(highlight)rgb=blend(rgb,255,highlight)
  const color=s.background==='white'?blend(255,rgb,alpha):alpha?rgb:0
  return s.binary?(color<128?0:255):color
}
/** Recompose straight display RGB using the registered coverage once, after all ink layers. */
export function composeInk(result:InkResult){
  const {layers:p,width,height,settings}=result
  const n=width*height
  dimensions(width,height)
  if(!p.flat||p.flat.length!==3*n||!p.alpha||p.alpha.length!==n)throw Error('Ink needs flat and alpha planes')
  for(const a of [p.line,p.shadow,p.tone,p.hatch,p.highlight])if(a&&a.length!==n)throw Error('Ink mask size')
  const output=new Uint8Array(n*4)
  for(let i=0;i<n;i++){
    const a=p.alpha[i]
    for(let c=0;c<3;c++)output[4*i+c]=channel(settings,c,p.flat[3*i+c],p.shadow?.[i]??0,p.tone?.[i]??0,
      p.hatch?.[i]??0,p.line?.[i]??0,p.highlight?.[i]??0,a)
    output[4*i+3]=settings.background==='white'?255:a
  }
  return output
}

function render({f,r,s,passes,scale}:ReturnType<typeof prepare>,b:InkBounds):InkResult{
  const {width:w,height:h,x,y}=b
  dimensions(w,h)
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+w>f.width||y+h>f.height)throw RangeError('Ink bounds')
  const n=w*h,final=passes.has('final')
  const unsupported=passes.has('materialId')&&!f.materialId?['materialId' as const]:[]
  const bytes={line:1,flat:3,shadow:1,tone:1,hatch:1,highlight:1,alpha:1,objectId:4,
    materialId:f.materialId?4:0,depth:4,normal:12,final:4}
  const needLine=final&&!passes.has('line')&&(s.pen!=='white'||r.strokes?.some(p=>p.pen&&p.pen!=='white'))
  const needWhite=final&&!passes.has('highlight')&&(s.pen==='white'||r.strokes?.some(p=>p.pen==='white'))
  const bufferBytes=n*([...passes].reduce((sum,p)=>sum+bytes[p],0)+Number(!!needLine)+Number(!!needWhite))
  const limit=r.maxBytes??512*1024*1024
  if(!Number.isSafeInteger(limit)||limit<1||bufferBytes>limit)throw RangeError('Ink buffer budget exceeded. Use smaller tiles.')
  const layers:InkPlanes={}
  for(const p of passes){
    if(p==='materialId'){if(f.materialId)layers.materialId=new Uint32Array(n)}
    else if(p==='objectId')layers.objectId=new Uint32Array(n)
    else if(p==='normal'||p==='depth')layers[p]=new Float32Array(n*(bytes[p]/4))
    else layers[p]=new Uint8Array(n*bytes[p])
  }
  const line=layers.line??(needLine?new Uint8Array(n):undefined)
  const white=layers.highlight??(needWhite?new Uint8Array(n):undefined)
  const mask=s.pen==='white'?white:line
  if(mask)edges(f,b,s,scale,mask,r.signal)
  for(const stroke of r.strokes??[]){
    const dst=(stroke.pen??s.pen)==='white'?white:line
    if(dst)strokeMask(f,b,s,stroke,scale,dst,r.signal)
  }
  const g=f.guides
  const shades=s.bands-1
  for(let row=0;row<h;row++){
    r.signal?.throwIfAborted()
    for(let col=0;col<w;col++){
      const i=(y+row)*f.width+x+col,k=i*4,j=row*w+col
      const a=f.alpha[i],rgb=f.beauty
      if(layers.alpha)layers.alpha[j]=a
      if(layers.objectId)layers.objectId[j]=f.objectId[i]
      if(layers.materialId)layers.materialId[j]=f.materialId![i]
      if(layers.depth)layers.depth[j]=f.depth[i]
      if(layers.normal)for(let c=0;c<3;c++)layers.normal[j*3+c]=f.normal[i*3+c]
      if(!a){
        if(layers.final&&s.background==='white')layers.final.fill(255,j*4,j*4+4)
        continue
      }
      const luminance=(rgb[k]*2126+rgb[k+1]*7152+rgb[k+2]*722)/2550000
      const reserved=!!g?.reserve?.[i]
      const hi=Math.max(white?.[j]??0,g?.white?.[i]??0)
      const shadow=reserved?0:g?.shadow?.[i]??(luminance<s.threshold||f.shadow&&f.shadow[i]>=128?255:0)
      const density=s.density*(1-s.shadeResponse*luminance)*((g?.tone?.[i]??255)/255)
      const pattern=!shadow&&!reserved&&luminance<s.highlight
      const tone=pattern&&(final||layers.tone)&&s.pattern!=='none'?printPattern(f,s,i,x+col,y+row,density,scale,false):0
      const hatch=pattern&&(final||layers.hatch)&&s.hatch!=='none'?printPattern(f,s,i,x+col,y+row,density,scale,true):0
      const mark=Math.max(line?.[j]??0,Math.round((g?.mark?.[i]??0)*(1-(g?.suppress?.[i]??0)/255)))
      if(layers.shadow)layers.shadow[j]=shadow
      if(layers.highlight)layers.highlight[j]=hi
      if(layers.tone)layers.tone[j]=tone
      if(layers.hatch)layers.hatch[j]=hatch
      if(layers.line)layers.line[j]=mark
      if(layers.flat||layers.final){
        for(let c=0;c<3;c++){
          const v=s.fill==='gray'?luminance:rgb[k+c]/255
          const flat=reserved||s.fill==='white'||luminance>=s.highlight?255:Math.round(Math.round(v*shades)*255/shades)
          if(layers.flat)layers.flat[j*3+c]=flat
          if(layers.final)layers.final[j*4+c]=channel(s,c,flat,shadow,tone,hatch,mark,hi,a)
        }
        if(layers.final)layers.final[j*4+3]=s.background==='white'?255:a
      }
    }
  }
  return {...b,frameId:f.frameId,projection:f.projection,settings:s,layers,unsupported,bufferBytes}
}

export function illustrate(f:InkFrame,r:InkRequest={},bounds:InkBounds={x:0,y:0,width:f.width,height:f.height}){
  return render(prepare(f,r),bounds)
}

/** Yields one owned tile at a time. Keep the same input across tiles and release
 * completed tiles in the caller. Retrying a tile needs no prior history. */
export function* inkTiles(f:InkFrame,r:InkRequest,width:number,height:number,reverse=false){
  dimensions(width,height)
  const prepared=prepare(f,r)
  const columns=Math.ceil(f.width/width),count=columns*Math.ceil(f.height/height)
  for(let j=0;j<count;j++){
    const i=reverse?count-j-1:j,x=i%columns*width,y=Math.floor(i/columns)*height
    yield render(prepared,{x,y,width:Math.min(width,f.width-x),height:Math.min(height,f.height-y)})
  }
}
