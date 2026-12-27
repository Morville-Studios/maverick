// Camera-local one-bounce estimate from the current linear color and depth.
// No previous-frame inputs. Direct lighting and materials remain untouched.
export function validateIndirect(s){
  if(s===undefined)return
  if(!s||typeof s!=='object'||Array.isArray(s))throw TypeError('Invalid indirect settings')
  if(s.denoise!==undefined&&typeof s.denoise!=='boolean')throw TypeError('Invalid indirect denoise')
  for(const [key,lo,hi] of [['radius',.001,1e4],['strength',0,8],['samples',4,128],['bias',0,1]]){
    const v=s[key]
    if(v!==undefined&&(!Number.isFinite(v)||v<lo||v>hi||(key==='samples'&&!Number.isInteger(v))))
      throw RangeError('Invalid indirect '+key)
  }
}

const point=`
uniform mat4 bounceInverse;
vec3 pointAt(vec2 p) {
 vec4 q=bounceInverse*vec4(p*2.-1.,textureLod(depth,p,0.).x*2.-1.,1.);
 return q.xyz/q.w;
}
`

// Interleaved spiral phases decorrelate adjacent receivers. Each panel uses the
// same phase at a given pixel on every draw, including reverse seeks and cuts.
export const gatherShader=`
varying vec2 uv0;
uniform sampler2D image,depth;
uniform vec2 clip,pixel;
uniform float bounceRadius,bounceBias,bounceProjection;
uniform int bounceSamples;
${point}
bool blocked(vec2 a,vec2 b,float za,float zb){
 for(int i=1;i<7;i++){
  float t=float(i)/7.;
  float z=1./mix(1./za,1./zb,t);
  float d=textureLod(depth,mix(a,b,t),0.).r;
  if(clip.x*clip.y/(clip.y-d*(clip.y-clip.x))+bounceBias<z)return true;
 }
 return false;
}
void main(){
 vec2 p=uv0;
 vec3 a=pointAt(p);
 vec3 n=cross(dFdx(a),dFdy(a));
 gl_FragColor=vec4(0.);
 if(-a.z>=clip.y*.999||dot(n,n)<1.e-20)return;
 n=normalize(n);
 float radius=min(1.,bounceRadius*bounceProjection/(-a.z));
 vec3 sum=vec3(0.);
 vec2 cell=mod(floor(gl_FragCoord.xy),4.);
 float phase=cell.x+4.*cell.y;
 float rotation=fract(phase*.3125)*6.2831853/sqrt(float(bounceSamples));
 vec2 dir=vec2(cos(rotation),sin(rotation));
 vec2 stepScale=vec2(pixel.x/pixel.y,1.)*radius/float(bounceSamples);
 for(int i=0;i<128;i++){
  if(i>=bounceSamples)break;
  float fi=float(i)+fract(.5+phase*.381966);
  vec2 q=p+dir*stepScale*fi;
  dir=mat2(-.73736888,.67549029,-.67549029,-.73736888)*dir;
  if(any(lessThanEqual(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.))))continue;
  vec3 b=pointAt(q);
  vec3 ray=b-a;
  float d=length(ray);
  if(d>=bounceRadius||d<.00001||-b.z>=clip.y*.999)continue;
  float cosine=(dot(ray,n)-bounceBias)/d;
  if(cosine<=0.||blocked(p,q,-a.z,-b.z))continue;
  // Suppress isolated HDR glints only in the estimate. Preserve hue.
  vec3 c=textureLod(image,q,0.).rgb;
  c/=max(1.,max(c.x,max(c.y,c.z))/2.);
  sum+=c*cosine*(1.-d/bounceRadius);
 }
 #ifdef BOUNCE_VIEW_DEPTH
 gl_FragColor=vec4(sum/float(bounceSamples),1./max(-a.z,.0001));
 #else
 gl_FragColor=vec4(sum/float(bounceSamples),1.);
 #endif
}
`

// Reject neighbors across silhouettes using receiver-plane distance rather
// than raw depth so a grazing-angle floor can still share samples.
export const indirectShader=`
uniform sampler2D irradiance;
uniform float bounceStrength,bounceBias;
vec3 bounce(vec2 p){
 vec2 size=vec2(textureSize(irradiance,0));
 vec2 cell=1./size;
 float z=metres(p);
 float invZ=1./z;
 // Reciprocal view depth is affine across a perspective projection of a plane.
 vec2 slope=vec2(dFdx(invZ),dFdy(invZ))*cell/pixel;
 if(z>=clip.y*.999)return vec3(0.);
 vec3 sum=vec3(0.);
 float total=0.;
 float tolerance=max((.015+bounceBias)*invZ,.001)*invZ;
 #ifdef BOUNCE_DENOISE
 // Spatial filtering only. No previous shot or previous pose contributes.
 for(int i=0;i<25;i++){
  vec2 dir=vec2(i%5-2,i/5-2)*1.5;
  const float falloff=.105;
 #else
 for(int i=0;i<9;i++){
  vec2 dir=vec2(i%3-1,i/3-1)*1.5;
  const float falloff=.444444;
 #endif
  vec4 tap=textureLod(irradiance,p+dir*cell,0.);
  #ifdef BOUNCE_VIEW_DEPTH
  float difference=abs(tap.a-(invZ+dot(slope,dir)));
  #else
  float difference=abs(1./metres(p+dir*cell)-(invZ+dot(slope,dir)));
  #endif
  float w=(1.-smoothstep(tolerance*.1,tolerance,difference))*exp2(-falloff*dot(dir,dir));
  sum+=w*tap.rgb;
  total+=w;
 }
 return sum*(bounceStrength/max(.5,total));
}
`
