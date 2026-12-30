import {DataTexture,FloatType,RGBAFormat,type MeshStandardMaterial} from 'three'
import {length,sub,vector} from './rig-math.js'
import {sampleGrid3D,type VectorGrid3D} from './vector-grid.js'
import type {Vec3} from './scene.js'

export interface ReceiverLighting3D {
  /** World-space linear RGB radiance. Finite support gives exact culling. */
  lights?:readonly {position:Vec3,radius:number,color:Vec3}[]
  /** Conservative bound of every shaded fragment. Omit for exhaustive evaluation. */
  bounds?:{center:Vec3,radius:number}
  /** World-space axis-aligned occluders between the surface and supplied diffuse sources. */
  blockers?:readonly {min:Vec3,max:Vec3,transmission?:number}[]
  /** Evaluate a supplied irradiance field at the moving receiver's anchor. */
  probes?:{grid:VectorGrid3D,anchor:Vec3,region?:number}
  /** A soft projected cloud on the given world-space plane. */
  cloud?:{center:Vec3,radius:number,opacity:number,normal:Vec3}
}

export function validateLighting(settings:ReceiverLighting3D){
  const {lights=[],blockers=[],bounds,cloud,probes}=settings
  const positive=(n:number)=>Number.isFinite(n)&&n>0
  const unit=(n:number)=>Number.isFinite(n)&&n>=0&&n<=1
  if(lights.length>256||blockers.length>16)throw RangeError('Lighting budget exceeded')
  for(const light of lights){
    if(vector(light.color).some(n=>n<0)||!positive(light.radius))throw RangeError('Invalid light')
    vector(light.position)
  }
  if(bounds){
    if(!positive(bounds.radius))throw RangeError('Invalid light bounds')
    vector(bounds.center)
  }
  for(const b of blockers){
    const max=vector(b.max)
    if(vector(b.min).some((n,i)=>n>=max[i])||!unit(b.transmission??0))throw RangeError('Invalid light blocker')
  }
  if(cloud){
    vector(cloud.center)
    if(!positive(cloud.radius)||!unit(cloud.opacity)||Math.abs(length(vector(cloud.normal))-1)>1e-6)
      throw RangeError('Invalid cloud projection')
  }
  if(probes)sampleGrid3D(probes.grid,probes.anchor,probes.region)
}

/** @internal */
export function bindLighting(material:MeshStandardMaterial,first:ReceiverLighting3D){
  const rows=new Float32Array(256*4*3)
  const table=new DataTexture(rows,256,3,RGBAFormat,FloatType)
  const dispose=()=>{
    table.dispose()
    material.removeEventListener('dispose',dispose)
  }
  material.addEventListener('dispose',dispose)
  const uniforms={
    lightTable:{value:table},lightCount:{value:0},blockCount:{value:0},
    cloudSphere:{value:[0,0,0,1]},cloudAxis:{value:[0,1,0,0]},localProbe:{value:[0,0,0] as Vec3}
  }
  const update=({lights=[],bounds,blockers=[],probes,cloud}:ReceiverLighting3D)=>{
    let n=0
    for(const light of lights){
      if(bounds&&length(sub(light.position,bounds.center))>light.radius+bounds.radius)continue
      rows.set(light.position,n*4)
      rows[n*4+3]=light.radius
      rows.set(light.color,1024+n*4)
      n++
    }
    for(let i=0;i<blockers.length;i++){
      const b=blockers[i]
      rows.set(b.min,2048+i*8)
      rows[2051+i*8]=b.transmission??0
      rows.set(b.max,2052+i*8)
    }
    uniforms.lightCount.value=n
    uniforms.blockCount.value=blockers.length
    uniforms.cloudSphere.value=cloud?[...cloud.center,cloud.radius]:[0,0,0,1]
    uniforms.cloudAxis.value=cloud?[...cloud.normal,cloud.opacity]:[0,1,0,0]
    uniforms.localProbe.value=probes?sampleGrid3D(probes.grid,probes.anchor,probes.region):[0,0,0]
    if(n||blockers.length)table.needsUpdate=true
  }
  update(first)
  return {uniforms,update}
}

export const receiverHeader=/* glsl */ `
uniform highp sampler2D lightTable;
uniform int lightCount,blockCount;
uniform vec4 cloudSphere,cloudAxis;
uniform vec3 localProbe;
varying vec3 litWorld;
float transmissionAlong(vec3 delta){
  if(blockCount==0)return 1.;
  vec3 safeDelta=mix(delta,vec3(1.e-10),lessThan(abs(delta),vec3(1.e-10)));
  float value=1.;
  for(int j=0;j<blockCount;j++){
    vec4 lo=texelFetch(lightTable,ivec2(2*j,2),0);
    vec3 hi=texelFetch(lightTable,ivec2(2*j+1,2),0).xyz;
    vec3 a=(lo.xyz-litWorld)/safeDelta,b=(hi-litWorld)/safeDelta;
    vec3 entry=min(a,b),exitT=max(a,b);
    if(max(.000001,max(entry.x,max(entry.y,entry.z)))<min(1.,min(exitT.x,min(exitT.y,exitT.z))))value*=lo.w;
  }
  return value;
}
vec3 localLighting(vec3 n){
  vec3 sum=localProbe;
  for(int i=0;i<lightCount;i++){
    vec4 light=texelFetch(lightTable,ivec2(i,0),0);
    vec3 delta=light.xyz-litWorld;
    float d=length(delta);
    if(d>=light.w||d<.000001)continue;
    float a=1.-d/light.w;
    sum+=texelFetch(lightTable,ivec2(i,1),0).rgb*(a*a*max(0.,dot(n,delta)/d)*transmissionAlong(delta));
  }
  return sum;
}
`
export const receiverBody=/* glsl */ `
  vec3 shadowDelta=litWorld-cloudSphere.xyz;
  float radial=length(shadowDelta-dot(shadowDelta,cloudAxis.xyz)*cloudAxis.xyz);
  float visibility=1.-cloudAxis.w*(1.-smoothstep(0.,cloudSphere.w,radial));
  reflectedLight.directDiffuse*=visibility;
  reflectedLight.directSpecular*=visibility;
  reflectedLight.indirectDiffuse+=localLighting(inverseTransformDirection(normal,viewMatrix))*diffuseColor.rgb;
`
