import {MeshDepthMaterial,RGBADepthPacking,FrontSide,BackSide,DoubleSide,WebGLRenderTarget,Group} from 'three'

// Isolated WebGL2 test only. The fixed wardrobe has no mutable textures,
// custom capture shaders or material animations. Keep original sorting IDs.
export function trialTransmission(renderer){
  const draw=renderer.renderBufferDirect
  const copies=new Map()
  let hits=0,created=0
  function remove({target}){
    target.removeEventListener('dispose',remove)
    copies.get(target).dispose()
    copies.delete(target)
  }
  renderer.renderBufferDirect=function(camera,scene,geometry,source,object,group){
    let material=source
    if(object.isSkinnedMesh&&source.isMeshStandardMaterial&&!source.transparent&&!source.transmission&&
      renderer.getRenderTarget()?.texture.generateMipmaps&&renderer.toneMapping===0){
      material=copies.get(source)
      if(!material){
        material=source.clone()
        material.onBeforeCompile=source.onBeforeCompile
        material.customProgramCacheKey=source.customProgramCacheKey
        copies.set(source,material)
        source.addEventListener('dispose',remove)
        created++
      }else hits++
      material.color.copy(source.color)
      material.opacity=source.opacity
    }
    return draw.call(this,camera,scene,geometry,material,object,group)
  }
  return {
    stats:()=>({created,hits,live:copies.size}),
    dispose(){
      renderer.renderBufferDirect=draw
      for(const target of copies.keys())remove({target})
    }
  }
}

// Isolated trial on the pinned WebGL2 PCF fixture. Keep materials alive through
// the first real draw, then release them. Never replace the drawn materials.
export function trialDepth(renderer,shadowOnly=false,matched=false){
  const original=renderer.compile
  const owned=[]
  const side=[BackSide,FrontSide,DoubleSide]
  renderer.compile=function(scene,camera){
    const prepared=original.call(this,scene,camera)
    const batch=new Group()
    const variants=new Set()
    const previous=renderer.getRenderTarget()
    const linear=new WebGLRenderTarget(1,1,{depthBuffer:false})
    try{
      renderer.setRenderTarget(linear)
      scene.traverseVisible(mesh=>{
        if(!mesh.isMesh||Array.isArray(mesh.material))return
        const m=mesh.material
        if(!shadowOnly&&!m.transparent&&!m.transmission)batch.add(mesh.clone(false))
        if(!mesh.castShadow||mesh.customDepthMaterial)return
        if(shadowOnly||matched){
          if(!mesh.isSkinnedMesh||!m.visible||m.transparent||!mesh.layers.test(camera.layers))return
          // Three reuses one depth material for ordinary casters. On this
          // fixture changing only the color map on a morphing mesh does not
          // switch its program. Rigid accessories also use a mapless variant.
          const morph=mesh.geometry.morphAttributes
          const key=[m.shadowSide??side[m.side],m.alphaTest>0,morph.position?.length,
            !!morph.normal,!!morph.color,!!m.displacementMap,!morph.position&&!!m.map].join('/')
          if(variants.has(key))return
          variants.add(key)
        }
        const depth=new MeshDepthMaterial({depthPacking:RGBADepthPacking,
          side:m.shadowSide??side[m.side],map:m.map??null,alphaMap:m.alphaMap??null,
          alphaTest:m.alphaToCoverage ? .5 : m.alphaTest,displacementMap:m.displacementMap??null})
        owned.push(depth)
        const caster=mesh.clone(false)
        caster.material=depth
        batch.add(caster)
      })
      original.call(this,batch,camera,scene)
      renderer.earlyKeys=renderer.info.programs.map(p=>p.cacheKey)
      return prepared
    }finally{
      renderer.setRenderTarget(previous)
      linear.dispose()
    }
  }
  return ()=>{
    renderer.compile=original
    for(const m of owned)m.dispose()
  }
}
