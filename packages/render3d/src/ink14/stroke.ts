import {inkPens,type InkFrame,type InkBounds,type InkStroke,type InkPen,type InkSettings} from './settings.js'
export const clamp=(x:number)=>Math.max(0,Math.min(1,x))
export function random(x:number,y:number,seed:number){
  let v=Math.imul(x,0x45d9f3b)^Math.imul(y,0x27d4eb2d)^seed
  v=Math.imul(v^(v>>>16),0x7feb352d)
  return ((v^(v>>>15))>>>0)/4294967296
}
const weights:Record<InkPen,number[]>={
  g:[.48,.8,1.08,.92,.37],maru:[.42,.57,.66,.59,.38],brush:[.24,1.28,1.52,.98,.12],
  technical:[1],white:[1],dry:[.76,1,.86,.68,.53]
}
export function strokePressure(pen:InkPen,t:number,curve:readonly number[]=weights[pen]){
  const offset=clamp(t)*(curve.length-1),i=Math.floor(offset)
  return curve[i]+((curve[i+1]??curve[i])-curve[i])*(offset-i)
}
export function checkStroke(p:InkStroke){
  if(p.points.length<2||!Number.isSafeInteger(p.objectId)||p.objectId<1||p.objectId>0xffffffff||
    !p.points.every(v=>v.length===2&&v.every(Number.isFinite))||
    p.depth&&(p.depth.length!==p.points.length||!p.depth.every(n=>Number.isFinite(n)&&n>=0))||
    p.tolerance!==undefined&&!(p.tolerance>=0&&Number.isFinite(p.tolerance))||
    p.pressure&&(!p.pressure.length||p.pressure.length>128||!p.pressure.every(v=>v>=0&&v<=4))||
    p.taper&&(p.taper.length!==2||!p.taper.every(n=>n>=0&&n<=1))||
    p.pen!==undefined&&!inkPens.includes(p.pen)||p.width!==undefined&&!(p.width>=0&&p.width<=64))
    throw RangeError('Invalid ink stroke')
}

/** Directed paths are evaluated at full-image pixel centers. Overlapping segments use
 * maximum coverage, so a dark join cannot appear solely from visiting a corner twice. */
export function strokeMask(f:InkFrame,b:InkBounds,s:InkSettings,p:InkStroke,scale:number,out:Uint8Array,signal?:AbortSignal){
  const pen=p.pen??s.pen,[start,end]=p.taper??[0,0],n=s.samples
  const w=(p.width??s.width)*scale
  const pad=w*Math.max(...p.pressure??weights[pen])/2+1
  const points=p.points
  const distance=(j:number)=>Math.hypot(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1])
  let total=0
  for(let i=1;i<points.length;i++)total+=distance(i)
  if(!Number.isFinite(total))throw RangeError('Invalid ink length')
  for(let i=1,base=0;i<points.length;i++){
    const [x0,y0]=points[i-1],[x1,y1]=points[i],dx=x1-x0,dy=y1-y0,length=distance(i)
    if(!length)continue
    const left=Math.max(b.x,Math.floor(Math.min(x0,x1)-pad)),top=Math.max(b.y,Math.floor(Math.min(y0,y1)-pad))
    const right=Math.min(b.x+b.width,Math.ceil(Math.max(x0,x1)+pad)),bottom=Math.min(b.y+b.height,Math.ceil(Math.max(y0,y1)+pad))
    for(let y=top;y<bottom;y++){
      signal?.throwIfAborted()
      for(let x=left;x<right;x++){
        const k=y*f.width+x
        if(!f.alpha[k]||f.objectId[k]!==p.objectId||f.guides?.suppress?.[k]===255)continue
        const along=clamp(((x+.5-x0)*dx+(y+.5-y0)*dy)/(length*length))
        if(p.depth&&p.depth[i-1]+along*(p.depth[i]-p.depth[i-1])>f.depth[k]+(p.tolerance??.0001))continue
        const t=(base+along*length)/total
        if(pen==='dry'&&random(Math.floor(t*total/scale),i,s.seed)<.19)continue
        const radius=w/2*strokePressure(pen,t,p.pressure)*Math.min(start?t/start:1,end?(1-t)/end:1,1)
        if(!radius)continue
        let coverage=0
        for(let sy=0;sy<n;sy++)for(let sx=0;sx<n;sx++){
          const a=x+(sx+.5)/n-x0,c=y+(sy+.5)/n-y0
          const u=clamp((a*dx+c*dy)/(length*length))
          const d=radius-Math.hypot(a-u*dx,c-u*dy)
          coverage+=s.smoothing?clamp(.5+d*n/s.smoothing):Number(d>=0)
        }
        const j=(y-b.y)*b.width+x-b.x
        out[j]=Math.max(out[j],Math.round(coverage*(255-(f.guides?.suppress?.[k]??0))/(n*n)))
      }
    }
    base+=length
  }
}
