import type {InkFrame,InkSettings} from './settings.js'
import {clamp,random} from './stroke.js'

// Adjacent visible pixels can belong to unrelated UV charts on a single object.
function sameSurface(f:InkFrame,i:number,j:number){
  const {objectId,materialId,guides:g}=f
  return objectId[i]===objectId[j]&&materialId?.[i]===materialId?.[j]&&
    g?.group?.[i]===g?.group?.[j]&&g?.lock?.[i]===g?.lock?.[j]
}

/** Rotated unit cells. For a dense screen invert a white dot of complementary
 * area, keeping both radii inside the cell. Sample centers never restart at a tile. */
export function printPattern(f:InkFrame,s:InkSettings,k:number,x:number,y:number,density:number,scale:number,hatch:boolean){
  const g=f.guides,uv=s.anchor==='surface'?g?.surface:undefined
  const pitch=s.pitch*scale,angle=s.angle+(g?.flow?.[k]??0)
  const c=Math.cos(angle),a=Math.sin(angle),n=s.samples
  const px=uv?uv[2*k]*scale:x+.5,py=uv?uv[2*k+1]*scale:y+.5
  let ux=1,uy=0,vx=0,vy=1
  if(uv){
    const dx=x+1<f.width&&sameSurface(f,k,k+1)?1:x&&sameSurface(f,k,k-1)?-1:0
    const dy=y+1<f.height&&sameSurface(f,k,k+f.width)?1:y&&sameSurface(f,k,k-f.width)?-1:0
    if(dx){
      ux=dx*(uv[2*(k+dx)]*scale-px);uy=dx*(uv[2*(k+dx)+1]*scale-py)
    }
    if(dy){
      vx=dy*(uv[2*(k+dy*f.width)]*scale-px);vy=dy*(uv[2*(k+dy*f.width)+1]*scale-py)
    }
  }
  const mix=clamp(pitch/Math.max(1,Math.hypot(ux,uy),Math.hypot(vx,vy))-1)
  if(!mix||!density||density===1)return Math.round(255*density)
  const cross=s.hatch==='cross',limit=(cross?1-Math.sqrt(1-density):density)/2
  let total=0
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const du=(i+.5)/n-.5,dv=(j+.5)/n-.5
    const qx=(px+du*ux+dv*vx)/pitch,qy=(py+du*uy+dv*vy)/pitch
    const u=qx*c+qy*a,v=qy*c-qx*a
    const l=Math.floor(u),m=Math.floor(v)
    let dx=Math.abs(u-l-.5),dy=Math.abs(v-m-.5)
    if(hatch){
      const gap=cross?Math.min(dx,dy):dy
      total+=clamp(.5+(limit-gap)*pitch*n)
    }else{
      if(s.pattern==='stippling'){
        dx=Math.abs(u-l-.5+.18*(random(l,m,s.seed)-.5))
        dy=Math.abs(v-m-.5+.18*(random(m,l,s.seed+1)-.5))
      }
      const black=density<=.5,area=black?density:1-density
      const distance=s.pattern==='halftone'?Math.sqrt(area/2)-dx-dy:Math.sqrt(area/Math.PI)-Math.hypot(dx,dy)
      const coverage=clamp(.5+distance*pitch*n)
      total+=black?coverage:1-coverage
    }
  }
  return Math.round(255*(density*(1-mix)+mix*total/(n*n)))
}
