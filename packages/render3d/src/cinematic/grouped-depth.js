import {DataTexture,FloatType,Group,Matrix4,MeshDepthMaterial,Object3D,PCFShadowMap,PCFSoftShadowMap,
  RGBADepthPacking,RGBAFormat,ShaderChunk,SkinnedMesh} from 'three'

// Keep the stock morph and depth shaders. Only select the originating actor's
// skin, inverse bind and model-view transforms for each instance.
const skin=ShaderChunk.skinning_pars_vertex
const projection=ShaderChunk.project_vertex
const supportsRows=skin.includes('int y = j / size;')&&skin.includes('texelFetch( boneTexture')&&
  skin.includes('textureSize( boneTexture')&&ShaderChunk.skinning_vertex.includes('bindMatrixInverse')&&
  projection.includes('modelViewMatrix')

function matching(a,b){
  const m=b.material,n=a.material,g=b.geometry
  const weights=b.morphTargetInfluences,w=a.morphTargetInfluences
  return b.isSkinnedMesh&&!b.frustumCulled&&m?.isMeshStandardMaterial&&m.visible&&
    !m.wireframe&&!m.alphaToCoverage&&!m.displacementMap&&!m.clippingPlanes&&
    !b.customDepthMaterial&&b.layers.mask===a.layers.mask&&b.matrixWorld.determinant()>0&&
    m.side===n.side&&m.shadowSide===n.shadowSide&&m.alphaTest===n.alphaTest&&
    m.map===n.map&&m.alphaMap===n.alphaMap&&b.bindMatrix.equals(a.bindMatrix)&&
    b.skeleton?.bones.length===a.skeleton.bones.length&&g.attributes.skinIndex&&g.attributes.skinWeight&&
    weights?.length===w?.length&&(!weights||weights.every((v,i)=>v===w[i]))
}

function depthMesh(source,count,palette){
  const mesh=new SkinnedMesh(source.geometry,source.material)
  const depth=mesh.customDepthMaterial=new MeshDepthMaterial({depthPacking:RGBADepthPacking})
  const views=Array.from({length:count},()=>new Matrix4())
  const inverses=Array.from({length:count},()=>new Matrix4())
  mesh.castShadow=true
  mesh.frustumCulled=false
  depth.customProgramCacheKey=()=>'grouped-depth-v1-'+count
  depth.onBeforeCompile=s=>{
    s.uniforms.palettes={value:palette}
    s.uniforms.views={value:views}
    s.uniforms.inverses={value:inverses}
    s.vertexShader='uniform highp sampler2D palettes; uniform mat4 views['+count+'], inverses['+count+'];\n'+s.vertexShader
      .replace('#include <skinning_pars_vertex>',skin.replace('int y = j / size;', 'int y = gl_InstanceID;')
        .replaceAll('texelFetch( boneTexture','texelFetch( palettes').replace('textureSize( boneTexture','textureSize( palettes'))
      .replace('#include <skinning_vertex>',ShaderChunk.skinning_vertex.replace('bindMatrixInverse','inverses[gl_InstanceID]'))
      .replace('#include <project_vertex>',projection.replace('modelViewMatrix','views[gl_InstanceID]'))
  }
  mesh.onBeforeShadow=(_renderer,_object,_camera,shadowCamera)=>{
    mesh.items.forEach((part,i)=>{
      views[i].multiplyMatrices(shadowCamera.matrixWorldInverse,part.matrixWorld)
      inverses[i].copy(part.bindMatrixInverse)
    })
  }
  return mesh
}

// One palette per bank, bounded to a single compatible cast. All other
// objects retain their original depth draw and Three's normal shadow clear.
export function groupedDepth(renderer){
  const cache=new Map(),root=new Group()
  let palette
  function dispose(){
    for(const mesh of cache.values())mesh.customDepthMaterial.dispose()
    cache.clear()
    palette?.dispose()
    palette=undefined
  }
  function render(prior,lights,scene,camera){
    const direct=()=>prior(lights,scene,camera)
    const sun=lights[0],map=renderer.shadowMap
    if(!supportsRows||!map.enabled||!map.autoUpdate||renderer.xr?.isPresenting||
       ![PCFShadowMap,PCFSoftShadowMap].includes(map.type)||renderer.clippingPlanes?.length||
       lights.length!==1||!sun.isDirectionalLight||!sun.shadow?.autoUpdate||
       !scene.traverseVisible||scene.overrideMaterial)return direct()
    const casters=[],groups=new Map(),seen=new Set()
    let safe=true
    scene.traverseVisible(o=>{
      if(!o.castShadow||!(o.isMesh||o.isLine||o.isPoints)||!o.layers.test(camera.layers))return
      if(o.onBeforeShadow!==Object3D.prototype.onBeforeShadow||o.onAfterShadow!==Object3D.prototype.onAfterShadow||
         o.customDepthMaterial||o.customDistanceMaterial)safe=false
      for(let p=o.parent;p;p=p.parent)if(seen.has(p))safe=false
      seen.add(o)
      casters.push(o)
      const list=groups.get(o.geometry)??[]
      list.push(o)
      groups.set(o.geometry,list)
    })
    if(!safe)return direct()
    const active=new Map()
    let rig
    try{
      for(const [g,parts] of groups){
        const first=parts[0],count=parts.length,bones=first.skeleton?.bones.length
        if(!bones||bones>256||count<2||count>8||active.size>=64||
           'instanceCount' in g||'isInstancedBufferGeometry' in g||'_maxInstanceCount' in g||
           !Object.isExtensible(g)||!parts.every(p=>matching(first,p)))continue
        if(!rig){
          rig=parts.map(p=>p.skeleton)
          if(palette&&(palette.image.width!==4*bones||palette.image.height!==count))dispose()
          palette??=new DataTexture(new Float32Array(16*bones*count),4*bones,count,RGBAFormat,FloatType)
          rig.forEach((s,i)=>{
            s.update()
            palette.image.data.set(s.boneMatrices.subarray(0,16*bones),16*bones*i)
          })
          palette.needsUpdate=true
        }
        if(count!==rig.length||parts.some((p,i)=>p.skeleton!==rig[i]))continue
        let mesh=cache.get(g)
        if(!mesh){
          mesh=depthMesh(first,count,palette)
          cache.set(g,mesh)
        }
        mesh.items=parts
        mesh.bind(first.skeleton,first.bindMatrix)
        mesh.layers.mask=first.layers.mask
        mesh.material=first.material
        mesh.morphTargetInfluences=first.morphTargetInfluences
        // Three keys morph textures by geometry. Reuse the original identity
        // during this synchronous depth pass and restore even if drawing throws.
        active.set(g,mesh)
        g.isInstancedBufferGeometry=true
        g.instanceCount=count
      }
      for(const [g,mesh] of cache)if(!active.has(g)){
        mesh.customDepthMaterial.dispose()
        cache.delete(g)
      }
      if(!active.size)return direct()
      for(const o of casters){
        const mesh=active.get(o.geometry)
        if(!mesh)root.children.push(o)
        else if(mesh.items[0]===o)root.children.push(mesh)
      }
      return prior(lights,root,camera)
    }finally{
      root.children.length=0
      for(const [g,mesh] of active){
        delete g.instanceCount
        delete g.isInstancedBufferGeometry
        mesh.items=null
      }
    }
  }
  return {render,dispose}
}
