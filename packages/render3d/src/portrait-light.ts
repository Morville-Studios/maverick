import type {PortraitSurface3D,Portrait3D} from './portrait.js'
import {filterSpecular} from './portrait-filter.js'

// Integrate a diffuse response over a circular arc. Broader red diffusion
// carries warm light across the terminator. The small LUT is shared, linear,
// independent of skin tone and built only for an opted-in skin.
let profile:Float32Array|undefined
export function skinProfile(){
  if(profile)return profile
  const lut=new Float32Array(32*3)
  for(let i=0;i<32;i++){
    const angle=Math.acos(2*i/31-1)
    for(const [c,sigma] of [.36,.19,.11].entries()){
      let sum=0,energy=0
      for(let j=-48;j<=48;j++){
        const arc=j/32
        const w=Math.exp(-.5*(arc/sigma)**2)
        sum+=w*Math.max(0,Math.cos(angle+arc))
        energy+=w
      }
      lut[i*3+c]=sum/energy
    }
  }
  return profile=lut
}

// Inject inside Three's RE_Direct_Physical so light attenuation, shadows and
// the actual direction of each incident light survive. All values are linear.
export function portraitLight(role:PortraitSurface3D['role'],quality:Portrait3D['quality'],filtered=false){
  const fine=quality==='quality',fast=quality==='performance'
  const lambert='reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );'
  const highlight=/* glsl */ `
    vec3 pHalf=normalize(directLight.direction+geometryViewDir+vec3(0.,0.,1e-7));
    float pFacing=saturate(dot(geometryNormal,pHalf));
    float pCos=dot(geometryNormal,directLight.direction);
    float pFresnel=.04+.96*pow(1.-saturate(dot(geometryViewDir,pHalf)),5.);`
  if(role==='skin'){
    // Quality adds through-light modulated by local optical depth.
    if(fast)return lambert
    return highlight+/* glsl */ `
      float pX=clamp((1.+pCos)*15.5,0.,31.);
      int pI=min(int(pX),30);
      vec3 pScatter=mix(pProfile[pI],pProfile[pI+1],pX-float(pI));
      ${fine?`
        vec3 pNarrow=vec3(.20,.10,.06);
        pScatter=mix(pScatter,max(vec3(0.),vec3(pCos)+pNarrow)/((1.+pNarrow)*(1.+pNarrow)),.36);
        pScatter+=.42*max(-pCos,0.)*exp(-pThickness*vec3(3.,7.,12.))*
          (.4+.6*pow(saturate(dot(-directLight.direction,geometryViewDir)),3.));`:''}
      reflectedLight.directDiffuse+=directLight.color*BRDF_Lambert(material.diffuseColor)*
        mix(vec3(max(pCos,0.)),pScatter,pScattering);
      reflectedLight.directSpecular+=irradiance*pFresnel*pGloss*
        (.28*pow(pFacing,18.)+${fine?'1.8*pow(pFacing,175.)':'0.'});
    `
  }
  if(role==='hair'&&!fast)return lambert+highlight+/* glsl */ `
    float pArc=dot(pTangent,pHalf);
    ${filtered?filterSpecular+'float pSecondary='+(fine?'pFiltered.y':'0.')+';':`
    float pPrimary=pow(max(0.,1.-pArc*pArc),mix(12.,92.,pGloss));
    float pShifted=pArc+.18;
    float pSecondary=${fine?'pow(max(0.,1.-pShifted*pShifted),24.)':'0.'};
    `}
    reflectedLight.directSpecular+=irradiance*pGloss*(.3+.7*pStrand)*
      (.28*pPrimary+material.diffuseColor*.32*pSecondary);
  `
  if(['eye','tear','lip','oral'].includes(role)&&!fast)return lambert+highlight+/* glsl */ `
    reflectedLight.directSpecular+=irradiance*pMoisture*pFresnel*
      (${role==='lip'||role==='oral'?'1.1*pow(pFacing,64.)':'3.8*pow(pFacing,240.)'});
  `
  return lambert
}

// Derive a view-space basis from the deformed surface. A missing or degenerate
// UV field gets a stable tangent rather than a division by zero.
export const portraitBasis=/* glsl */ `
  mat3 portraitFrame(vec3 n,vec3 position,vec2 st){
    vec3 dx=dFdx(position),dy=dFdy(position);
    vec2 u=dFdx(st),v=dFdy(st);
    float hand=u.x*v.y-u.y*v.x<0.?-1.:1.;
    vec3 t=(dx*v.y-dy*u.y)*hand;
    t-=n*dot(t,n);
    if(dot(t,t)<1e-20)t=cross(n,abs(n.z)<.95?vec3(0,0,1):vec3(0,1,0));
    t=normalize(t);
    return mat3(t,hand*cross(n,t),n);
  }
`
