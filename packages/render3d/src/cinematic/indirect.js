// One screen-space bounce from the panel's own linear color and depth.
// No history or extra targets. A camera cut must never borrow the last panel.
export function validateIndirect(s){
  if(s===undefined)return
  if(!s||typeof s!=='object'||Array.isArray(s))throw TypeError('Invalid indirect settings')
  for(const [key,lo,hi] of [['radius',.001,1e4],['strength',0,8],['samples',4,128],['bias',0,1]]){
    const v=s[key]
    if(v!==undefined&&(!Number.isFinite(v)||v<lo||v>hi||(key==='samples'&&!Number.isInteger(v))))
      throw RangeError('Invalid indirect '+key)
  }
}
export const indirectShader=`
uniform mat4 bounceInverse;
uniform float bounceRadius,bounceStrength,bounceBias,bounceProjection;
uniform int bounceSamples;
vec3 bouncePoint(vec2 p){
 vec4 q=bounceInverse*vec4(p*2.-1.,textureLod(depth,p,0.).x*2.-1.,1.);
 return q.xyz/q.w;
}
bool blocked(vec2 a,vec2 b,float za,float zb){
 // Perspective-correct depth along the segment, with a world-space bias.
 for(int i=1;i<7;i++){
  float t=float(i)/7.;
  float z=1./mix(1./za,1./zb,t);
  if(metres(mix(a,b,t))+bounceBias<z)return true;
 }
 return false;
}
vec3 bounce(vec2 p){
 vec3 a=bouncePoint(p);
 vec3 n=cross(dFdx(a),dFdy(a));
 if(-a.z>=clip.y*.999||dot(n,n)<1.e-20)return vec3(0.);
 n=normalize(n);
 float radius=min(1.,bounceRadius*bounceProjection/(-a.z));
 vec3 sum=vec3(0.);
 for(int i=0;i<128;i++){
  if(i>=bounceSamples)break;
  float fi=float(i)+.5;
  float angle=fi*2.39996323;
  vec2 q=p+vec2(cos(angle)*pixel.x/pixel.y,sin(angle))*radius*(fi/float(bounceSamples));
  if(any(lessThanEqual(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.))))continue;
  vec3 b=bouncePoint(q);
  vec3 ray=b-a;
  float d=length(ray);
  if(d>=bounceRadius||d<.00001||-b.z>=clip.y*.999)continue;
  float cosine=(dot(ray,n)-bounceBias)/d;
  if(cosine<=0.||blocked(p,q,-a.z,-b.z))continue;
  sum+=textureLod(image,q,0.).rgb*cosine*(1.-d/bounceRadius);
 }
 return sum*(bounceStrength/float(bounceSamples));
}
`
