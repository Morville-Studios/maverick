import type { GameViewport } from './GameViewport';
import { transform2D, type Pose2D, type XY } from './ShapeContact2D';

export interface SpriteSkin2D {
  /** Parents precede children. Each offset is supplied in the corresponding joint frame. */
  joints:readonly {parent:number;keys:readonly (Pose2D & {time:number})[]}[];
  vertices:readonly {uv:XY;weights:readonly {joint:number;offset:XY;weight:number}[]}[];
  triangles:readonly (readonly [number,number,number])[];
}

/** Absolute time works for playback in either direction, independent of sampling order. */
export function sampleSpriteSkin2D(skin:SpriteSkin2D,time:number,mirror=false){
  if(!Number.isFinite(time))throw RangeError('Invalid clip time');
  const joints:Required<Pose2D>[]=[];
  for(const {parent,keys} of skin.joints){
    if(!keys.length||parent< -1||parent>=joints.length||!Number.isInteger(parent))throw RangeError('Invalid joint');
    let i=0;
    while(i+1<keys.length&&keys[i+1].time<=time)i++;
    const a=keys[i],b=keys[i+1]??a,t=b===a?0:Math.max(0,(time-a.time)/(b.time-a.time));
    const origin=joints[parent]??{x:0,y:0,angle:0};
    const pose=transform2D({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},origin);
    joints.push({...pose,angle:origin.angle+(a.angle??0)*(1-t)+(b.angle??0)*t});
  }
  const vertices=skin.vertices.map(({weights})=>{
    let x=0,y=0,sum=0;
    for(const {joint,offset,weight} of weights){
      if(!joints[joint]||!(weight>=0))throw RangeError('Invalid skin weight');
      const p=transform2D(offset,joints[joint]);
      sum+=weight;x+=weight*p.x;y+=weight*p.y;
    }
    if(Math.abs(sum-1)>1e-5)throw RangeError('Expected normalized weights');
    return {x:mirror?-x:x,y};
  });
  if(mirror)for(const joint of joints){joint.x=-joint.x;joint.angle=-joint.angle;}
  return {vertices,joints};
}

/** UVs are source-image pixels. Draw into the existing viewport texture. */
export function drawSpriteSkin2D(viewport:GameViewport,image:NonNullable<import('@morvillestudios/maverick/render3d').ScreenItem['image']>,skin:SpriteSkin2D,time:number,mirror=false){
  const result=sampleSpriteSkin2D(skin,time,mirror),ctx=viewport.Draw;
  for(const indices of skin.triangles){
    const [p,q,r]=indices.map(i=>result.vertices[i]),[u,v,w]=indices.map(i=>skin.vertices[i].uv);
    const vx=v.x-u.x,vy=v.y-u.y,wx=w.x-u.x,wy=w.y-u.y,det=vx*wy-vy*wx;
    if(!det)continue;
    const a=((q.x-p.x)*wy-(r.x-p.x)*vy)/det,b=((q.y-p.y)*wy-(r.y-p.y)*vy)/det;
    const c=((r.x-p.x)*vx-(q.x-p.x)*wx)/det,d=((r.y-p.y)*vx-(q.y-p.y)*wx)/det;
    ctx.save();
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.lineTo(r.x,r.y);ctx.closePath();ctx.clip();
    ctx.transform(a,b,c,d,p.x-a*u.x-c*u.y,p.y-b*u.x-d*u.y);
    ctx.drawImage(image,0,0);
    ctx.restore();
  }
  return result;
}
