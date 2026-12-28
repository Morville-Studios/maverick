import {BackSide,DoubleSide,FrontSide,Group,Mesh,MeshDepthMaterial,MeshStandardMaterial,
  RGBADepthPacking,SkinnedMesh,WebGLRenderTarget,type Camera,type Scene,type WebGLRenderer} from 'three'

// Compile only. Borrow geometry and color materials and never bind the
// temporary meshes to a live skeleton or add them to the game scene.
export function prepareCharacterPrograms(renderer:WebGLRenderer,scene:Scene,camera:Camera){
  const depths=new Map<string,MeshDepthMaterial>()
  const variants=new Group()
  const side=[BackSide,FrontSide,DoubleSide] as const
  let transmission=false
  scene.traverseVisible(mesh=>{
    if(!(mesh instanceof Mesh)||!mesh.layers.test(camera.layers))return
    const m=mesh.material
    if(!(m instanceof MeshStandardMaterial)||!m.visible)return
    if('transmission' in m&&m.transmission){transmission=true;return}
    if(m.transparent)return
    if(mesh instanceof SkinnedMesh){
      variants.add(new SkinnedMesh(mesh.geometry,m))
      if(!mesh.castShadow||mesh.customDepthMaterial||!renderer.shadowMap.enabled)return
      const morph=mesh.geometry.morphAttributes
      const shadowSide=m.shadowSide??side[m.side]
      const key=[shadowSide,m.alphaTest>0,morph.position?.length,!!morph.normal,
        !!morph.color,!!m.displacementMap,!morph.position&&!!m.map].join('/')
      if(depths.has(key))return
      const depth=new MeshDepthMaterial({depthPacking:RGBADepthPacking,side:shadowSide,
        map:m.map,alphaMap:m.alphaMap,alphaTest:m.alphaToCoverage ? .5 : m.alphaTest,
        displacementMap:m.displacementMap})
      depths.set(key,depth)
      variants.add(new SkinnedMesh(mesh.geometry,depth))
    }else if(mesh.type==='Mesh')variants.add(new Mesh(mesh.geometry,m))
  })
  const release=()=>{for(const depth of depths.values())depth.dispose()}
  if(!transmission){release();return}
  const previous=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
  const linear=new WebGLRenderTarget(1,1,{depthBuffer:false})
  try{
    renderer.setRenderTarget(linear)
    renderer.compile(variants,camera,scene)
    return release
  }catch(error){
    release()
    throw error
  }finally{
    renderer.setRenderTarget(previous,face,level)
    linear.dispose()
  }
}
