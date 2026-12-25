import { edgeFraction2D } from './PolygonRoutes2D';
import type { XY,Outline2D } from './ShapeContact2D';
import type { PointLight2D } from './Lighting2D';
export type Normal2D=readonly [number,number,number];
export interface ShadowMap2D {
  blockers:readonly Outline2D[];
  /** Decoded tangent-space normal in screen coordinates (+Y down, +Z toward viewer). */
  normalAt?:(x:number,y:number)=>Normal2D;
}
export function lightAt2D(light:PointLight2D,p:XY,map:ShadowMap2D){
  const x=light.x-p.x,y=light.y-p.y,d=Math.hypot(x,y);
  if(light.enabled===false||d>=light.radius)return 0;
  for(const ring of map.blockers)for(let i=0;i<ring.length;i++){
    if(edgeFraction2D(light,p,ring[i],ring[(i+1)%ring.length])<=1)return 0;
  }
  let factor=1;
  if(map.normalAt){
    const [a,b,c]=map.normalAt(p.x,p.y),z=light.height??light.radius/4;
    factor=Math.max(0,(a*x+b*y+c*z)/(Math.hypot(x,y,z)*Math.hypot(a,b,c)||1));
  }
  return factor*(1-d/light.radius)*Math.max(0,Math.min(1,light.intensity??1));
}
