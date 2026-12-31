import {Color,ShaderChunk,type Material} from 'three'
import type {Portrait3D,PortraitMap3D,PortraitSurface3D} from './portrait.js'
import {portraitBasis,portraitLight,skinProfile} from './portrait-light.js'
import {filterCoverage,sampleStrands,strandFunctions} from './portrait-filter.js'

type Uniforms=Record<string,{value:unknown}>
export function signature(s:PortraitSurface3D,q:Portrait3D['quality']){
  return [s.role,q,!!s.flow,!!s.coverage,!!s.detail,!!s.poreNormal,!!s.wrinkleNormal,!!s.coverageFilter,!!s.specularFilter,
    ...(s.layers??[]).map(l=>[!!l.mask,!!l.normal].join('/'))].join(':')
}
type MapHandle=(map:PortraitMap3D)=>PortraitMap3D
function uniforms(u:Uniforms,s:PortraitSurface3D,handle:MapHandle){
  function put(name:string,value:unknown){
    if(u[name])u[name].value=value
    else u[name]={value}
  }
  function color(name:string,c?:number){
    if(!u[name])put(name,new Color())
    ;(u[name].value as Color).setHex(c??0xffffff)
  }
  put('pGloss',s.gloss??.55)
  if(s.coverageFilter)put('pCoverageFilter',s.coverageFilter)
  if(s.specularFilter)put('pSpecularFilter',s.specularFilter)
  put('pScattering',s.scattering??.75)
  put('pMoisture',s.moisture??.7)
  put('pDepth',s.irisDepth??.5)
  put('pThicknessScale',s.thickness??.6)
  put('pExpression',s.expression??0)
  put('pTransition',s.transition??.5)
  color('pRoot',s.rootColor)
  color('pTip',s.tipColor)
  color('pTintA',s.highlight)
  color('pTintB',s.secondaryHighlight)
  for(const [name,map] of Object.entries({pFlow:s.flow,pDetail:s.detail,pPores:s.poreNormal,pWrinkle:s.wrinkleNormal}))
    if(map)put(name,handle(map))
  s.layers?.forEach((l,i)=>{
    put('pWeight'+i,l.strength??1)
    put('pTinted'+i,l.color===undefined?0:1)
    put('pRough'+i,l.roughness??-1)
    color('pColor'+i,l.color)
    if(l.mask)put('pMask'+i,handle(l.mask))
    if(l.normal)put('pNormal'+i,handle(l.normal))
  })
}
function code(s:PortraitSurface3D,q:Portrait3D['quality'],toon:boolean){
  const fast=q==='performance',fine=q==='quality',hair=s.role==='hair'
  let color='vec4 pD='+ (s.detail?'texture2D(pDetail,pUv);':'vec4(1.,.5,1.,0.);')+
    'pThickness=pD.r*pThicknessScale;diffuseColor.rgb*=pD.b;\n'
  let normal='',rough=s.detail?'roughnessFactor*=.5+pD.g;':''
  if(hair){
    color+=/* glsl */ `vec4 pCard=texture2D(alphaMap,pUv);
      vec4 pF=texture2D(pFlow,pUv);
      pStrand=pCard.a;
      float pBlend=smoothstep(max(0.,pTransition-.24),min(1.,pTransition+.24),pCard.b);
      diffuseColor.rgb*=mix(pRoot,pTip,pBlend)*mix(vec3(1.),pTintA,pF.b)*mix(vec3(1.),pTintB,pF.a);
      diffuseColor.rgb*=(.72+.28*pCard.r)*(.94+.12*pStrand);
    `
    normal+='vec2 pDir=pF.rg*2.-1.;pTangent=pBasis*vec3(dot(pDir,pDir)<.0001?vec2(0,1):normalize(pDir),0.);'
    rough+='roughnessFactor=mix(.87,.42,pGloss);'
  }
  if(s.role==='skin'){
    rough+='roughnessFactor=max(.42,roughnessFactor);'
    if(!fast)color+='diffuseColor.rgb*=1.-.18*pExpression*pD.a;'
    if(s.poreNormal&&!fast)normal+='normal=normalize(normal+pBasis[0]*(texture2D(pPores,pUv).x-.5)+pBasis[1]*(texture2D(pPores,pUv).y-.5));'
    if(s.wrinkleNormal&&fine)normal+='normal=normalize(normal+pBasis*vec3(texture2D(pWrinkle,pUv).xy*2.-1.,0.)*pExpression*pD.a);'
  }
  if(['eye','lip','oral','tear'].includes(s.role))rough+='roughnessFactor=mix(roughnessFactor,.09,pMoisture);'
  s.layers?.forEach((l,i)=>{
    const w='pW'+i
    color+=/* glsl */ `float ${w}=pWeight${i}${l.mask?'*texture2D(pMask'+i+',pUv).r':''};
      diffuseColor.rgb=mix(diffuseColor.rgb,pColor${i},${w}*pTinted${i});`
    rough+=`if(pRough${i}>=0.)roughnessFactor=mix(roughnessFactor,pRough${i},${w});`
    if(l.normal)normal+=`normal=normalize(normal+pBasis*vec3(texture2D(pNormal${i},pUv).xy*2.-1.,0.)*${w});`
  })
  const eye=s.role==='eye'&&fine&&!toon?/* glsl */ `
    #ifdef USE_MAP
      #ifdef FLAT_SHADED
        vec3 pN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
      #else
        vec3 pN=normalize(vNormal);
      #endif
      mat3 pEyeBasis=portraitFrame(pN,-vViewPosition,vMapUv);
      vec3 incidentRay=isOrthographic?vec3(0.,0.,-1.):-normalize(vViewPosition);
      vec3 pRay=refract(incidentRay,pN,1./1.376);
      vec2 pOffset=vec2(dot(pRay,pEyeBasis[0]),dot(pRay,pEyeBasis[1]))*.035*pDepth;
      vec4 sampledDiffuseColor=texture2D(map,clamp(vMapUv+pOffset,0.,1.));
      diffuseColor*=sampledDiffuseColor;
    #endif
  `:'#include <map_fragment>'
  return {color,eye,rough,normal:normal?'mat3 pBasis=portraitFrame(normal,-vViewPosition,pUv);'+normal:''}
}
// At strand edges an MSAA pixel center can lie outside the triangle. Sampling
// RGB there can extrapolate valid vertex colors into negative light. Preserve
// the original interpolation for UV derivatives and authored RGBA coverage.
const strandRGB=(chunk:string)=>chunk.replace('varying vec3 vColor;','centroid varying vec3 vColor;')
const strandVertex=strandRGB(ShaderChunk.color_pars_vertex)
const strandFragment=strandRGB(ShaderChunk.color_pars_fragment)

export function portraitProgram(s:PortraitSurface3D,q:Portrait3D['quality'],handle:MapHandle=map=>map){
  const u:Uniforms={}
  uniforms(u,s,handle)
  const header=Object.entries(u).map(([k,{value}])=>'uniform '+(typeof value==='number'?'float':value instanceof Color?'vec3':'sampler2D')+' '+k+';').join('\n')
  const skin=s.role==='skin'&&q!=='performance'
  if(skin)u.pProfile={value:skinProfile()}
  const key=signature(s,q)
  const role=s.role
  return {
    update:(next:PortraitSurface3D)=>uniforms(u,next,handle),
    bind(m:Material,toon=false){
      const prior=m.onBeforeCompile,base=m.customProgramCacheKey()
      const {color,normal,rough,eye}=code(s,q,toon)
      const specular=!!s.specularFilter&&!toon&&q!=='performance'
      m.customProgramCacheKey=()=>base+'-portrait1-'+key
      m.onBeforeCompile=function(shader,renderer){
        prior.call(this,shader,renderer)
        if(role==='hair'&&m.vertexColors&&shader.vertexShader.includes('#include <color_pars_vertex>')&&
           shader.fragmentShader.includes('#include <color_pars_fragment>')){
          shader.vertexShader=shader.vertexShader.replace('#include <color_pars_vertex>',strandVertex)
          shader.fragmentShader=shader.fragmentShader.replace('#include <color_pars_fragment>',strandFragment)
        }
        Object.assign(shader.uniforms,u)
        shader.vertexShader='varying vec2 pUv;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\npUv=uv;')
        if(s.coverageFilter)shader.fragmentShader=shader.fragmentShader
          .replace('#include <alphatest_fragment>','')
          .replace('#include <alphamap_fragment>',filterCoverage)
        shader.fragmentShader=header+(skin?'\nuniform vec3 pProfile[32];':'')+'\nvarying vec2 pUv;float pThickness,pStrand;vec3 pTangent;\n'+portraitBasis+
          (specular?strandFunctions:'')+
          shader.fragmentShader.replace('#include <map_fragment>',eye)
            .replace('#include <color_fragment>','#include <color_fragment>\n'+color+'\n')
            .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough+'\n')
            .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normal+(specular?sampleStrands:'')+'\n')
            .replace('#include <lights_physical_pars_fragment>',ShaderChunk.lights_physical_pars_fragment.replace(
              'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',portraitLight(role,q,specular)))
      }
    }
  }
}
