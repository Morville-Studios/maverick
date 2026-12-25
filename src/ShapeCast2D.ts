import {colliderParts,contact,dot,offset,project,sub,transform2D,
  type Collider2D,type Outline2D,type Pose2D,type XY} from './ShapeContact2D';

export interface CastHit2D<T> {
  target:T;
  fraction:number;
  distance:number;
  /** Pivot of the moving shape at contact. */
  position:XY;
  point:XY;
  /** From target toward the moving shape. */
  normal:XY;
}

// Intersect the interval of overlap along every separating axis.
// Rounded corners additionally need the moving centre against each vertex.
function arrival(a:Outline2D,b:Outline2D,velocity:XY,ra:number,rb:number){
  const radius=ra+rb;
  let first=0,last=1;
  for(const points of [a,b])for(let i=0;i<points.length;i++){
    if(points.length===1)continue;
    const edge=sub(points[(i+1)%points.length],points[i]);
    const length=Math.hypot(edge.x,edge.y);
    if(!length)continue;
    const normal={x:-edge.y/length,y:edge.x/length};
    for(const axis of points.length===2?[normal,{x:normal.y,y:-normal.x}]:[normal]){
      const u=project(a,axis),v=project(b,axis),speed=dot(axis,velocity);
      const low=v.min-u.max-radius,high=v.max-u.min+radius;
      if(speed===0){
        if(low>0||high<0)return;
        continue;
      }
      first=Math.max(first,(speed>0?low:high)/speed);
      last=Math.min(last,(speed>0?high:low)/speed);
      if(first>last+1e-12)return;
    }
  }
  const at=(t:number)=>contact(a.map(p=>offset(p,velocity,t)),b,ra,rb);
  let hit=at(first);
  if(!hit&&radius){
    const center=ra?a[0]:b[0],vertices=ra?b:a;
    const motion=ra?velocity:{x:-velocity.x,y:-velocity.y};
    const speed2=dot(motion,motion);
    if(!speed2)return;
    let best=Infinity;
    for(const p of vertices){
      const d=sub(p,center),along=dot(d,motion)/speed2;
      const near=sub(d,{x:along*motion.x,y:along*motion.y});
      const depth=radius*radius-dot(near,near);
      if(depth<0)continue;
      const t=along-Math.sqrt(depth/speed2);
      if(t>=first-1e-12&&t<=last+1e-12&&t<best)best=t;
    }
    if(!Number.isFinite(best))return;
    first=Math.max(0,Math.min(1,best));
    hit=at(first);
  }
  if(hit)return {fraction:Math.min(first,1),point:hit.point,normal:{x:-hit.normal.x,y:-hit.normal.y}};
}

/** Sweep in logical pixels at a fixed orientation. Touching counts, including
 * at the origin. Equal distances keep the first target in iteration order. */
export function castShape2D<T extends Pose2D & {shape:Collider2D}>(
  targets:readonly T[], shape:Collider2D, from:Pose2D, to:XY, include?:(target:T)=>boolean
):CastHit2D<T>|undefined {
  const parts=(s:Collider2D,p:Pose2D)=>{
    if(![p.x,p.y,p.angle??0].every(Number.isFinite))throw RangeError('Invalid cast pose');
    return colliderParts(s).map(poly=>poly.map(v=>transform2D(v,p)));
  };
  const source=parts(shape,from),velocity=sub(to,from),length=Math.hypot(velocity.x,velocity.y);
  if(!Number.isFinite(length))throw RangeError('Invalid cast destination');
  const radius=(s:Collider2D)=>s.kind==='circle'?s.radius:0;
  let best:CastHit2D<T>|undefined;
  for(const target of targets){
    if(include&&!include(target))continue;
    for(const b of parts(target.shape,target))for(const a of source){
      const hit=arrival(a,b,velocity,radius(shape),radius(target.shape));
      if(hit&&(!best||hit.fraction<best.fraction))
        best={...hit,target,position:offset(from,velocity,hit.fraction),distance:length*hit.fraction};
    }
  }
  return best;
}
