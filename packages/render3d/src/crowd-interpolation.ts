import {Matrix4,Quaternion,Vector3} from 'three'
import type {BakedCrowdPoses3D} from './crowd.js'

interface RowPair {source:Float32Array,table:Float32Array,a:number,b:number,mix:number}
const pairs=new WeakMap<Float32Array,RowPair>()
const tables=new WeakMap<Float32Array,Float32Array>()

/** @internal */
export function motionRows(palette:Float32Array){return pairs.get(palette)}

/** Cached per-row TRS table for affine animation. Original nearest rows stay untouched. */
function transforms(data:Float32Array){
  const old=tables.get(data)
  if(old)return old
  const packed=new Float32Array(data.length)
  const m=new Matrix4(),q=new Quaternion(),p=new Vector3(),s=new Vector3()
  for(let j=0;j<data.length;j+=16){
    m.fromArray(data,j).decompose(p,q,s)
    if(!Number.isFinite(q.w))throw RangeError('Singular crowd pose')
    q.normalize().toArray(packed,j)
    p.toArray(packed,j+4)
    s.toArray(packed,j+8)
  }
  tables.set(data,packed)
  return packed
}

/** Seconds may run backwards. Rotation follows the shortest quaternion arc.
 * Supply non-singular translation, rotation and scale matrices without shear. */
export function interpolateCrowdPose3D(poses:BakedCrowdPoses3D,seconds:number,fps:number,loop=true){
  const {data,width,height}=poses
  const time=seconds*fps,stride=width*4
  if(!Number.isSafeInteger(Math.floor(time))||!Number.isFinite(fps)||fps<=0||!Number.isSafeInteger(height)||height<1||
    !Number.isSafeInteger(width)||width<4||width%4||data.length!==stride*height)
    throw RangeError('Invalid interpolated crowd animation')
  const cursor=loop?(time%height+height)%height:Math.min(height-1,Math.max(0,time))
  const a=Math.floor(cursor),b=loop?(a+1)%height:Math.min(a+1,height-1),mix=cursor-a
  const table=transforms(data),palette=new Float32Array(stride)
  const q=new Quaternion(),r=new Quaternion(),u=new Vector3(),p=new Vector3(),s=new Vector3(),m=new Matrix4()
  for(let j=0;j<stride;j+=16){
    const x=a*stride+j,y=b*stride+j
    q.fromArray(table,x).slerp(r.fromArray(table,y),mix).normalize()
    p.fromArray(table,x+4).lerp(u.fromArray(table,y+4),mix)
    s.fromArray(table,x+8).lerp(u.fromArray(table,y+8),mix)
    m.compose(p,q,s).toArray(palette,j)
  }
  pairs.set(palette,{source:data,table,a,b,mix})
  return palette
}

export const interpolateGLSL=/* glsl */ `
mat4 liveTRS(int x,vec3 rows){
  ivec2 a=ivec2(x,int(rows.x)),b=ivec2(x,int(rows.y));
  float t=rows.z;
  vec4 q=texelFetch(liveAnimation,a,0),r=texelFetch(liveAnimation,b,0);
  if(dot(q,r)<0.)r=-r;
  float angle=acos(clamp(dot(q,r),0.,1.));
  q=normalize(angle<.001?mix(q,r,t):sin((1.-t)*angle)*q+sin(t*angle)*r);
  vec3 p=mix(texelFetch(liveAnimation,a+ivec2(1,0),0),texelFetch(liveAnimation,b+ivec2(1,0),0),t).xyz;
  vec3 s=mix(texelFetch(liveAnimation,a+ivec2(2,0),0),texelFetch(liveAnimation,b+ivec2(2,0),0),t).xyz;
  vec3 v=q.xyz;
  mat3 skew=mat3(0.,v.z,-v.y,-v.z,0.,v.x,v.y,-v.x,0.);
  mat3 rot=mat3(1.)+2.*(q.w*skew+skew*skew);
  return mat4(vec4(rot[0]*s.x,0.),vec4(rot[1]*s.y,0.),vec4(rot[2]*s.z,0.),vec4(p,1.));
}
`
