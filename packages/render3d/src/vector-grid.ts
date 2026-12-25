import type {Vec3} from './scene.js'
import {clamp,vector,zero} from './rig-math.js'

/** X-fastest linear RGB probe values or world-space vectors. IDs separate sealed regions. */
export interface VectorGrid3D {
  min:Vec3
  max:Vec3
  dimensions:Vec3
  values:Float32Array
  regions?:Uint16Array
}

/** Trilinear reconstruction. A missing region contributes exactly zero. */
export function sampleGrid3D(grid:VectorGrid3D,position:Vec3,region?:number):Vec3 {
  const {min,max,dimensions:d,values,regions}=grid
  const size=d[0]*d[1]*d[2]
  if(values.length!==size*3||regions&&regions.length!==size||
    d.some((n,i)=>!Number.isSafeInteger(n)||n<2||!(max[i]>min[i])))throw RangeError('Invalid vector grid')
  const uv=vector(position).map((x,i)=>clamp((x-min[i])/(max[i]-min[i]),0,1)*(d[i]-1))
  const [x,y,z]=uv.map(Math.floor)
  const [fx,fy,fz]=uv.map((u,i)=>u-[x,y,z][i])
  if(regions&&region===undefined)
    region=regions[Math.round(uv[0])+d[0]*(Math.round(uv[1])+d[1]*Math.round(uv[2]))]
  let r=0,g=0,b=0,total=0
  for(let i=0;i<8;i++){
    const a=i&1,c=(i>>1)&1,e=i>>2
    const weight=(a?fx:1-fx)*(c?fy:1-fy)*(e?fz:1-fz)
    if(!weight)continue
    const index=x+a+d[0]*(y+c+d[1]*(z+e))
    if(regions&&region!==regions[index])continue
    total+=weight
    r+=values[index*3]*weight
    g+=values[index*3+1]*weight
    b+=values[index*3+2]*weight
  }
  return total?[r/total,g/total,b/total]:[...zero]
}
