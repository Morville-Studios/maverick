import type { GridCoord } from './Pathfinding';
export type XY = GridCoord;
export type Outline2D = readonly XY[];
export type Collider2D =
  | { kind: 'circle'; radius: number }
  | { kind: 'rectangle'; width: number; height: number }
  | { kind: 'segment'; a: XY; b: XY }
  | { kind: 'polygon'; points: Outline2D };
export interface Pose2D extends XY { angle?: number }
export interface ContactPoint2D { point: XY; normal: XY; depth: number }

export const sub = (a: XY,b: XY): XY => ({x:a.x-b.x,y:a.y-b.y});
export const dot = (a: XY,b: XY) => a.x*b.x+a.y*b.y;
export const cross = (a: XY,b: XY) => a.x*b.y-a.y*b.x;
export const offset = (a: XY,b: XY,k: number): XY => ({x:a.x+k*b.x,y:a.y+k*b.y});
export function transform2D(p: XY, pose: Pose2D): XY {
  const a=pose.angle??0,c=Math.cos(a),s=Math.sin(a);
  return {x:pose.x+c*p.x-s*p.y,y:pose.y+s*p.x+c*p.y};
}
export function nearestOnEdge(p:XY,a:XY,b:XY){
  const d=sub(b,a);
  return offset(a,d,Math.max(0,Math.min(1,dot(sub(p,a),d)/(dot(d,d)||1))));
}

/** Clip ears only on concave outlines. Coordinates are local to the sprite pivot. */
function partition(points: Outline2D): Outline2D[] {
  const list=points.slice(),out:Outline2D[]=[];
  if(list.length<3 || list.some(p=>!Number.isFinite(p.x+p.y))) throw RangeError('Invalid polygon');
  const turn=(a:XY,b:XY,c:XY)=>cross(sub(b,a),sub(c,a));
  const area=list.reduce((v,p,i)=>v+cross(p,list[(i+1)%list.length]),0);
  if(!area) throw RangeError('Zero area polygon');
  if(area<0) list.reverse();
  const before=(i:number)=>list[(i+list.length-1)%list.length];
  const after=(i:number)=>list[(i+1)%list.length];
  while(list.some((b,i)=>turn(before(i),b,after(i))<0)){
    const i=list.findIndex((b,j)=>{
      const a=before(j),c=after(j);
      return turn(a,b,c)>0 && !list.some(p=>p!==a&&p!==b&&p!==c&&
        turn(a,b,p)>=0&&turn(b,c,p)>=0&&turn(c,a,p)>=0);
    });
    if(i<0) throw RangeError('Expected simple polygon');
    out.push([before(i),list[i],after(i)]);
    list.splice(i,1);
  }
  return [...out,list];
}
export function colliderParts(shape:Collider2D):Outline2D[]{
  if(shape.kind==='polygon')return partition(shape.points);
  if(shape.kind==='segment'){
    if(!Math.hypot(shape.a.x-shape.b.x,shape.a.y-shape.b.y))throw RangeError('Zero segment');
    return [[shape.a,shape.b]];
  }
  if(shape.kind==='circle'){
    if(!(shape.radius>0&&Number.isFinite(shape.radius))) throw RangeError('Circle radius');
    return [[{x:0,y:0}]];
  }
  const x=shape.width/2,y=shape.height/2;
  if(!(x>0&&y>0&&Number.isFinite(x+y)))throw RangeError('Rectangle size');
  return [[{x:-x,y:-y},{x,y:-y},{x,y},{x:-x,y}]];
}
export function project(points:Outline2D,n:XY){
  let min=Infinity,max=-Infinity;
  for(const p of points){const v=dot(p,n);min=Math.min(v,min);max=Math.max(v,max);}
  return {min,max};
}
export function contact(a:Outline2D,b:Outline2D,ra:number,rb:number):ContactPoint2D|undefined{
  let depth=Infinity,n={x:1,y:0},plane=0;
  const axis=(x:number,y:number)=>{
    const length=Math.hypot(x,y);
    if(!length)return true;
    const d={x:x/length,y:y/length},u=project(a,d),v=project(b,d);
    const forward=u.max-v.min+ra+rb,back=v.max-u.min+ra+rb;
    if(Math.min(forward,back)<-1e-9)return false;
    if(Math.min(forward,back)<depth){
      depth=Math.min(forward,back);
      n=forward<=back?d:{x:-d.x,y:-d.y};
      plane=forward<=back?(u.max+ra+v.min-rb)/2:-(u.min-ra+v.max+rb)/2;
    }
    return true;
  };
  for(const points of [a,b]){
    for(let i=0;i<points.length;i++){
      const p=points[i],d=sub(points[(i+1)%points.length],p);
      if(!axis(-d.y,d.x)||points.length===2&&!axis(d.x,d.y))return;
      if(ra&&!axis(p.x-a[0].x,p.y-a[0].y)||rb&&!axis(p.x-b[0].x,p.y-b[0].y))return;
    }
  }
  if(!Number.isFinite(depth)){depth=ra+rb;plane=a[0].x;}
  const t={x:-n.y,y:n.x};
  const range=(points:Outline2D,sign:number)=>{
    const edge=project(points,n);
    return project(points.filter(p=>Math.abs(dot(n,p)-(sign>0?edge.max:edge.min))<1e-7),t);
  };
  const u=range(a,1),v=range(b,-1);
  const along=(Math.max(u.min,v.min)+Math.min(u.max,v.max))/2;
  return {normal:n,depth:Math.max(0,depth),point:offset({x:n.x*plane,y:n.y*plane},t,along)};
}

/** Normal points from A toward B. Rectangles rotate about their centre, angles are radians. */
export function shapeContact2D(a:Collider2D,pa:Pose2D,b:Collider2D,pb:Pose2D){
  const world=(s:Collider2D,p:Pose2D)=>colliderParts(s).map(part=>part.map(v=>transform2D(v,p)));
  const left=world(a,pa),right=world(b,pb);
  let best: ContactPoint2D|undefined;
  for(const x of left)for(const y of right){
    const hit=contact(x,y,a.kind==='circle'?a.radius:0,b.kind==='circle'?b.radius:0);
    if(hit&&(!best||best.depth<hit.depth))best=hit;
  }
  return best;
}

/** Resolve sprite-local colliders through the element's actual parent transform and draw pivot. */
export function spriteCollider2D(element:Pick<import('./GameElement').GameElement,'Config'|'getWorldPosition'>,
  source:Collider2D,origin:XY={x:0,y:0},renderScale=1){
  const {rotation=0,flipX,flipY,spriteScale=1}=element.Config;
  const scale=renderScale*spriteScale;
  if(!(scale>0&&Number.isFinite(scale)))throw RangeError('Sprite scale');
  const local=(p:XY)=>({x:p.x*scale*(flipX?-1:1),y:p.y*scale*(flipY?-1:1)});
  const pose={...transform2D(local(origin),{...element.getWorldPosition(),angle:rotation}),angle:rotation};
  let shape:Collider2D;
  switch(source.kind){
    case 'circle':shape={kind:'circle',radius:source.radius*scale}; break;
    case 'rectangle':shape={kind:'rectangle',width:source.width*scale,height:source.height*scale}; break;
    case 'polygon':shape={kind:'polygon',points:source.points.map(local)};break;
    case 'segment':shape={kind:'segment',a:local(source.a),b:local(source.b)};break;
  }
  return {pose,shape};
}
