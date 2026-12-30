import {Scene,CustomBlending,SrcAlphaFactor,OneMinusSrcAlphaFactor,ZeroFactor} from 'three'

// Draw existing instances once. Retain their original CPU or GPU simulation,
// geometry, timing and colors. The air target stores radiance and transmittance.
export function softSmokePass(){
  const scene=new Scene(),materials=new Map()
  scene.matrixWorldAutoUpdate=false
  const uniforms={sceneDepth:{value:null},airDimensions:{value:null},airClip:{value:null},fadeWidth:{value:0}}
  function variant(source){
    let entry=materials.get(source)
    if(entry)return entry.material
    const material=source.clone()
    Object.assign(material,{depthTest:false,blending:CustomBlending,blendSrc:SrcAlphaFactor,
      blendDst:OneMinusSrcAlphaFactor,blendSrcAlpha:ZeroFactor,blendDstAlpha:OneMinusSrcAlphaFactor})
    material.customProgramCacheKey=()=>'soft-smoke-'+source.customProgramCacheKey()
    material.onBeforeCompile=(shader,renderer)=>{
      source.onBeforeCompile(shader,renderer)
      Object.assign(shader.uniforms,uniforms)
      shader.vertexShader='varying vec3 airNormal;\n'+shader.vertexShader.replace(
        '#include <project_vertex>','#include <project_vertex>\n airNormal=normalMatrix*normal;')
      shader.fragmentShader=`
        varying vec3 airNormal;
        uniform sampler2D sceneDepth;
        uniform vec2 airDimensions,airClip;
        uniform float fadeWidth;
        float airDistance(float z){return airClip.x*airClip.y/(airClip.y-z*(airClip.y-airClip.x));}
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float distanceBehind=airDistance(textureLod(sceneDepth,gl_FragCoord.xy/airDimensions,0.).r)
          -airDistance(gl_FragCoord.z);
        if(distanceBehind<=0.)discard;
        float radial=max(0.,normalize(airNormal).z);
        diffuseColor.a*=radial*radial*smoothstep(0.,max(.00001,fadeWidth),distanceBehind);
        #include <opaque_fragment>
      `)
    }
    function release(){
      source.removeEventListener('dispose',release)
      materials.delete(source)
      material.dispose()
    }
    source.addEventListener('dispose',release)
    materials.set(source,{material,release})
    return material
  }
  function collect(world){
    const meshes=[]
    world.traverseVisible(o=>{if(o.isInstancedMesh&&o.userData.softSmoke&&o.count)meshes.push(o)})
    return meshes
  }
  function render(renderer,lens,meshes,draw,buffer,values,fade){
    uniforms.sceneDepth.value=values.depth
    uniforms.airDimensions.value=[buffer.width,buffer.height]
    uniforms.airClip.value=values.clip
    uniforms.fadeWidth.value=fade
    const originals=meshes.map(m=>m.material),auto=renderer.autoClear
    try{
      renderer.autoClear=false
      for(const m of meshes){
        m.material=variant(m.material)
        scene.children.push(m)
      }
      draw(lens,scene)
    }finally{
      scene.children.length=0
      renderer.autoClear=auto
      meshes.forEach((m,i)=>{m.material=originals[i]})
    }
  }
  return {collect,render,dispose(){for(const entry of materials.values())entry.release()}}
}
