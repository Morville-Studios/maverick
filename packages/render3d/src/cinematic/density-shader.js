// Distances and extinction are in world space. No screen noise or frame history.
export const densityShader=`
#include <packing>
varying vec2 uv0;
struct Region {
  vec3 origin, inverseRadius, tint, drift;
  float strength, scale, turbulence, phase;
};
struct Beam {
  vec3 origin, axis, tint;
  vec4 falloff;
  mat4 projection;
  bool shadow;
};
uniform Region regions[4];
uniform Beam beams[2];
uniform sampler2D firstShadow,secondShadow,depth;
uniform int steps,regionCount,beamCount;
uniform vec3 cameraWorld;
uniform mat4 toWorld;
uniform vec2 clip;
uniform float ambientAir,softness;

float hash3(vec3 p){
  p=fract(p*vec3(.1031,.103,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
  vec3 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec3 x=vec3(1,0,0),y=x.yxz,z=x.zyx;
  return mix(mix(mix(hash3(i),hash3(i+x),f.x),mix(hash3(i+y),hash3(i+x+y),f.x),f.y),
    mix(mix(hash3(i+z),hash3(i+x+z),f.x),mix(hash3(i+y+z),hash3(i+x+y+z),f.x),f.y),f.z);
}
float density(Region r,vec3 p){
  vec3 q=(p-r.origin)*r.inverseRadius;
  float edge=dot(q,q);
  if(edge>=1.)return 0.;
  float amount=r.strength*(1.-smoothstep(.18,1.,edge));
  if(r.turbulence<=0.)return amount;
  vec3 cell=(p-r.origin)*r.scale+r.drift;
  float curl=noise3(cell*.63+vec3(0.,r.phase,0.));
  float n=.72*noise3(cell+curl*1.7)+.28*noise3(cell*2.31-r.phase);
  // Erode the envelope itself so the top edge can billow in silhouette.
  float body=1.-smoothstep(.2,1.,edge+.7*(.5-curl));
  float cloud=body*smoothstep(.32,.71,n+.25*(curl-.5));
  return mix(amount,r.strength*cloud,r.turbulence);
}
vec3 incident(Beam b,vec3 p,sampler2D shadowMap){
  vec3 delta=p-b.origin;
  float d=max(length(delta),.001);
  vec4 f=b.falloff;
  float cone=smoothstep(f.x,max(f.x+.00001,f.y),dot(delta/d,b.axis));
  if(cone==0.||(f.z>0.&&d>=f.z))return vec3(0.);
  if(b.shadow){
    vec4 projected=b.projection*vec4(p,1.);
    vec3 q=projected.xyz/projected.w;
    if(all(greaterThanEqual(q,vec3(0.)))&&all(lessThanEqual(q,vec3(1.)))&&
       q.z>unpackRGBAToDepth(textureLod(shadowMap,q.xy,0.))+.0005)return vec3(0.);
  }
  float fade=f.z>0.?1.-pow(d/f.z,4.):1.;
  return b.tint*cone*fade*fade/max(.1,pow(d,f.w));
}
void main(){
  float depth01=textureLod(depth,uv0,0.).r;
  vec4 ray=toWorld*vec4(uv0*2.-1.,1.,1.);
  vec3 dir=ray.xyz-cameraWorld*ray.w;
  float surface=length(dir)*clip.x*clip.y/(clip.y-depth01*(clip.y-clip.x));
  dir=normalize(dir);
  float entry=surface,leave=0.;
  for(int i=0;i<4;i++){
    if(i>=regionCount)break;
    vec3 o=(cameraWorld-regions[i].origin)*regions[i].inverseRadius;
    vec3 d=dir*regions[i].inverseRadius;
    float a=dot(d,d),b=dot(o,d),disc=b*b-a*(dot(o,o)-1.);
    if(disc<=0.)continue;
    float lo=max(0.,(-b-sqrt(disc))/a),hi=min(surface,(-b+sqrt(disc))/a);
    if(hi>lo){entry=min(entry,lo);leave=max(leave,hi);}
  }
  vec3 light=vec3(0.);
  float trans=1.;
  float stepSize=(leave-entry)/float(steps);
  for(int i=0;i<32;i++){
    if(i>=steps||stepSize<=0.||trans<.001)break;
    float distanceAlong=entry+(float(i)+.5)*stepSize;
    vec3 p=cameraWorld+dir*distanceAlong;
    float extinction=0.;
    vec3 tint=vec3(0.);
    for(int j=0;j<4;j++){
      if(j>=regionCount)break;
      float weight=density(regions[j],p);
      extinction+=weight;
      tint+=weight*regions[j].tint;
    }
    if(extinction<=0.)continue;
    vec3 radiance=vec3(ambientAir);
    if(beamCount>0)radiance+=incident(beams[0],p,firstShadow);
    if(beamCount>1)radiance+=incident(beams[1],p,secondShadow);
    float soft=softness>0.?smoothstep(0.,softness,surface-distanceAlong):1.;
    float absorbed=1.-exp(-extinction*stepSize*soft);
    light+=trans*absorbed*radiance*(tint/extinction);
    trans*=1.-absorbed;
  }
  gl_FragColor=vec4(light,trans);
}`

// Bilateral upsampling discards taps across silhouettes. Uncovered foreground
// receives no fog when every low-resolution tap belongs to another surface.
export const compositeShader=`
uniform sampler2D localAir;
vec4 sampleAir(vec2 coord,float z){
  vec2 size=vec2(textureSize(localAir,0));
  if(all(equal(textureSize(depth,0),textureSize(localAir,0))))return textureLod(localAir,coord,0.);
  vec2 xy=coord*size-.5,base=floor(xy),f=fract(xy);
  vec4 sum=vec4(0.);
  float weights=0.;
  for(int i=0;i<4;i++){
    vec2 d=vec2(i%2,i/2),tap=(base+d+.5)/size;
    vec2 w=mix(1.-f,f,d);
    float weight=w.x*w.y*(1.-smoothstep(.005,.04,abs(metres(tap)-z)/max(.01,z)));
    sum+=textureLod(localAir,tap,0.)*weight;
    weights+=weight;
  }
  return weights>.00001?sum/weights:vec4(0.,0.,0.,1.);
}`
