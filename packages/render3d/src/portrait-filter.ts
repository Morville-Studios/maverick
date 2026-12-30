// Rotated four-sample pattern inside the projected UV footprint. Re-evaluate
// from the current surface on every draw. No history or camera jitter.
function footprint(uv:string){
  return /* glsl */ `
    vec2 pDx=dFdx(${uv}),pDy=dFdy(${uv});
    vec2 pA=(3.*pDx+pDy)*.125,pB=(pDx-3.*pDy)*.125;
  `
}

// Estimate geometric coverage before alpha-to-coverage. Averaging the
// opacity first and thresholding once would erase subpixel cutouts.
export const filterCoverage=/* glsl */ `
  #if defined(USE_ALPHAMAP) && defined(USE_ALPHATEST) && defined(ALPHA_TO_COVERAGE)
  {
    ${footprint('vAlphaMapUv')}
    vec4 pSamples=vec4(texture2D(alphaMap,vAlphaMapUv+pA).g,texture2D(alphaMap,vAlphaMapUv-pA).g,
      texture2D(alphaMap,vAlphaMapUv+pB).g,texture2D(alphaMap,vAlphaMapUv-pB).g);
    float pArea=dot(step(vec4(alphaTest),pSamples*diffuseColor.a),vec4(.25));
    float pCenter=texture2D(alphaMap,vAlphaMapUv).g*diffuseColor.a;
    float pBase=smoothstep(alphaTest,alphaTest+max(fwidth(pCenter),1e-5),pCenter);
    diffuseColor.a=mix(pBase,pArea,pCoverageFilter);
    if(diffuseColor.a==0.)discard;
  }
  #else
    #include <alphamap_fragment>
    #include <alphatest_fragment>
  #endif
`

export const strandFunctions=/* glsl */ `
  vec3 pAxes[4];
  vec3 pDirection(mat3 basis,vec2 uv0){
    vec2 dir=texture2D(pFlow,uv0).rg*2.-1.;
    return basis*vec3(dot(dir,dir)<.0001?vec2(0,1):normalize(dir),0.);
  }
  vec2 pLobes(float arc,float power){
    vec2 a=vec2(arc,arc+.18);
    return pow(max(vec2(0.),1.-a*a),vec2(power,24.));
  }
`
export const sampleStrands=/* glsl */ `
  {
    ${footprint('pUv')}
    pAxes[0]=pDirection(pBasis,pUv+pA);
    pAxes[1]=pDirection(pBasis,pUv-pA);
    pAxes[2]=pDirection(pBasis,pUv+pB);
    pAxes[3]=pDirection(pBasis,pUv-pB);
  }
`

// Filtering directions before lighting creates spurious highlights where
// adjacent strands point in opposite directions. Average their responses.
export const filterSpecular=/* glsl */ `
  float pPower=mix(12.,92.,pGloss);
  vec2 pEnergy=vec2(0.);
  for(int i=0;i<4;i++)pEnergy+=.25*pLobes(dot(pAxes[i],pHalf),pPower);
  vec2 pFiltered=mix(pLobes(pArc,pPower),pEnergy,pSpecularFilter);
  float pPrimary=pFiltered.x;
`
