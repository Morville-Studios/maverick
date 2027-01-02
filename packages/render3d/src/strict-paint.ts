import {Color,SRGBColorSpace} from 'three'
import type {Gradient2D} from './brush-state.js'

const unit=(n:number)=>Math.min(1,Math.max(0,n))
const byte=(n:number)=>Math.round(unit(n)*255)
const amount=(s:string,base=1)=>s.endsWith('%')?Number(s.slice(0,-1))/100:Number(s)/base

/** Parse display colors without a DOM style or a pixel readback. */
export function rgba(css:string){
  const s=css.trim().toLowerCase()
  if(s==='transparent')return 0
  if(Object.hasOwn(Color.NAMES,s))return Color.NAMES[s as keyof typeof Color.NAMES]*256+255
  if(/^#([a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})$/.test(s)){
    const hex=s.length<=5?s.slice(1).replace(/./g,'$&$&'):s.slice(1)
    return parseInt(hex.length===6?hex+'ff':hex,16)
  }
  const parts=/^(rgb|hsl)a?\((.+)\)$/.exec(s)
  if(parts){
    const fields=parts[2].trim().split(/\s*[,/]\s*|\s+/)
    if((fields.length===3||fields.length===4)&&fields.every(v=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?%?$/.test(v))){
      const [r,g,b,a='1']=fields
      const rgb=parts[1]==='hsl'
        ?new Color().setHSL(+r/360,amount(g),amount(b),SRGBColorSpace).getHex()
        :byte(amount(r,255))*65536+byte(amount(g,255))*256+byte(amount(b,255))
      if(Number.isFinite(rgb))return rgb*256+byte(amount(a))
    }
  }
  throw RangeError('Unsupported strict GPU color '+css)
}

/** Interpolate ordered stops in display space, retaining duplicate-stop edges. */
export function rampPixels(style:Gradient2D){
  const stops=style.stops.map(([at,css])=>{
    const c=rgba(css)
    return {at,bytes:[c>>>24,c>>>16&255,c>>>8&255,c&255]}
  }).sort((a,b)=>a.at-b.at)
  const pixels=new Uint8ClampedArray(1024*4)
  for(let i=0,j=0;stops.length&&i<1024;i++){
    const t=i/1023
    while(j+1<stops.length&&stops[j+1].at<=t)j++
    const p=stops[j],q=stops[j+1]??p
    const mix=q.at===p.at?0:unit((t-p.at)/(q.at-p.at))
    for(let k=0;k<4;k++)pixels[4*i+k]=p.bytes[k]+(q.bytes[k]-p.bytes[k])*mix
  }
  return pixels
}
