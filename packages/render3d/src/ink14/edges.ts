import type {InkFrame,InkBounds,InkSettings} from './settings.js'
import {clamp,random,strokePressure} from './stroke.js'

/** Classify from visible data only. Neither UV coordinates nor triangle labels
 * participate. A visible foreground owns the occlusion edge. */
export function edges(f:InkFrame,b:InkBounds,s:InkSettings,scale:number,mask:Uint8Array,signal?:AbortSignal){
  const {width:w,height:h,objectId:id,depth,alpha,normal,materialId, guides:g}=f
  const width=s.width*scale,inner=s.interior*scale
  if(!width&&!inner)return
  const pressure=strokePressure(s.pen,.5)
  const margin=Math.ceil(Math.max(width,inner)*pressure)
  const left=Math.max(0,b.x-margin),right=Math.min(w,b.x+b.width+margin)
  const bottom=Math.min(h,b.y+b.height+margin)
  const crease=Math.cos(s.crease)
  const diff=(i:number,j:number)=>{
    i*=3;j*=3
    return normal[i]*normal[j]+normal[i+1]*normal[j+1]+normal[i+2]*normal[j+2]
  }
  for(let y=Math.max(0,b.y-margin);y<bottom;y++){
    signal?.throwIfAborted()
    for(let x=left;x<right;x++){
      const i=y*w+x
      if(!alpha[i]||g?.suppress?.[i]===255)continue
      let edge=0
      for(let dir=0;dir<4;dir++){
        if(dir===0&&!x||dir===1&&x===w-1||dir===2&&!y||dir===3&&y===h-1)continue
        const step=dir<2?(dir?1:-1):(dir===2?-w:w)
        const j=i+step
        if(!alpha[j]){edge=2;break}
        const group=g?.group?.[i]
        if(g?.suppress?.[j]===255)continue
        const dz=depth[j]-depth[i]
        if(group&&group===g?.group?.[j]){
          // Only a real depth break between two primary locks can reveal an
          // interior edge. Ignore ID transitions, companion fibers and caps.
          const a=g.lock?.[i],b=g.lock?.[j]
          if(a&&b&&a>0&&b>0&&a!==b&&dz>Math.max(.000001,s.depthBreak*depth[i])){
            edge=2;break
          }
          continue
        }
        if(dz>Math.max(.000001,s.depthBreak*depth[i])||id[i]!==id[j]&&(dz>0||dz===0&&id[i]<id[j])){
          edge=2;break
        }
        if(id[i]!==id[j]||dir%2===0)continue
        if(diff(i,j)<crease||s.materials&&materialId&&materialId[i]!==materialId[j])edge=1
        // Smooth view-facing ridge at a local minimum of |N dot V|.
        if((dir===1?x:y)>0&&s.curvature<Math.PI&&alpha[i-step]&&id[i-step]===id[i]){
          const z=Math.abs(normal[i*3+2])
          if(z<Math.abs(normal[j*3+2])&&z<=Math.abs(normal[(i-step)*3+2])&&
            diff(i-step,j)<Math.cos(s.curvature))edge=1
        }
      }
      if(!edge||s.pen==='dry'&&random(x,y,s.seed)<.18)continue
      const size=(edge===2?width:inner)*pressure*(g?.weight?.[i]??1)
      if(!size)continue
      const radius=edge===2?size-.5:size/2
      const r=Math.max(0,Math.ceil(radius))
      for(let v=Math.max(y-r,b.y);v<=Math.min(y+r,b.y+b.height-1);v++)
        for(let u=Math.max(x-r,b.x);u<=Math.min(x+r,b.x+b.width-1);u++){
          const k=v*w+u
          if(!alpha[k]||id[i]!==id[k]||Math.abs(depth[k]-depth[i])>Math.max(.000001,depth[i]*s.depthBreak))continue
          const d=radius-Math.hypot(v-y,u-x)
          const a=s.smoothing?clamp(.5+d/s.smoothing):Number(d>=0)
          const index=(v-b.y)*b.width+u-b.x
          mask[index]=Math.max(mask[index],Math.round(a*(255-(g?.suppress?.[k]??0))))
        }
    }
  }
}
