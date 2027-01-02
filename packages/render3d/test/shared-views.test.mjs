import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {groupedDepth} from '../dist/cinematic/grouped-depth.js'
import {resolvedColor,isResolvedColor} from '../dist/cinematic/resolved-color.js'
import {morphOffsets} from '../dist/actor-cast-batch.js'
import {ActorBatches} from '../dist/actor-batches.js'
import {cacheSkinUpdates,withViewScope,registerPoseBranches,omitPoseBranches} from '../dist/skin-cache.js'
import {eligibleViews,sharedViews} from '../dist/cinematic/shared-views.js'
import {characterMaterial,materialVariants} from '../dist/character-passes.js'

test('bone-only traversal preserves transforms and never hides an attached prop',()=>{
  const scene=new T.Scene(),root=new T.Group(),a=new T.Bone(),b=new T.Bone(),c=new T.Bone()
  scene.add(root);root.add(a,c);a.add(b);c.add(new T.Mesh())
  registerPoseBranches(root,[a,b,c])
  const restore=omitPoseBranches(scene)
  assert.equal(a.visible,false)
  assert.equal(c.visible,true)
  a.position.x=3
  scene.updateMatrixWorld()
  assert.equal(b.matrixWorld.elements[12],3)
  restore()
  assert.equal(a.visible,true)
  b.add(new T.Mesh())
  omitPoseBranches(scene)()
  const release=omitPoseBranches(scene)
  assert.equal(a.visible,true)
  release()
})

test('feed variants follow surface changes without a shader rebuild and leave foreign materials alone',()=>{
  const source=new T.MeshStandardMaterial(),variants=materialVariants(true)
  assert.equal(variants.variant(source),source)
  characterMaterial(source)
  source.defines.EXTRA=1
  const copy=variants.variant(source)
  assert.notEqual(copy,source)
  source.roughness=.45
  source.normalScale.set(.2,.8)
  assert.equal(variants.variant(source),copy)
  assert.equal(copy.roughness,.45)
  assert.deepEqual(copy.normalScale.toArray(),[.2,.8])
  assert.equal(copy.defines.EXTRA,1)
  variants.reset()
  source.dispose()
})

test('morph layout retains every channel exactly once with no row padding',()=>{
  for(const lengths of [[0,1,9,6,13,13,3,3,3,3,0],[5,0,2,3],[1,1,1],[0]]){
    const parts=lengths.map(n=>({morphTargetInfluences:Array(n)}))
    for(const align of [false,true]){
      const offsets=morphOffsets(parts,60,align)
      const indices=lengths.flatMap((n,i)=>Array.from({length:n},(_,j)=>offsets[i]+j))
      if(align)indices.sort((a,b)=>a-b)
      assert.deepEqual(indices,indices.map((_,i)=>60+i))
    }
  }
})

test('pose cache is scoped to a single immutable presentation even after a throw',()=>{
  const scene=new T.Scene(),bone=new T.Bone(),skin=new T.Skeleton([bone])
  let updates=0
  const update=skin.update.bind(skin)
  skin.update=()=>{updates++;update()}
  cacheSkinUpdates(skin,scene)
  const token={}
  withViewScope(scene,token,()=>skin.update())
  withViewScope(scene,token,()=>skin.update())
  assert.equal(updates,1)
  bone.matrixWorld.makeTranslation(3,0,0)
  assert.throws(()=>withViewScope(scene,{},()=>{skin.update();throw Error('stop')}),/stop/)
  assert.equal(skin.boneMatrices[12],3)
  bone.matrixWorld.makeTranslation(5,0,0)
  skin.update()
  assert.equal(skin.boneMatrices[12],5)
})

test('shared view fallback and exception cleanup preserve the original renderer',()=>{
  const scene=new T.Scene(),renderer={xr:{},shadowMap:{render(){}},render(){},renderBufferDirect(){},getRenderTarget:()=>null}
  const panels=[{}],feeds=[{panel:{settings:{}}},{panel:{settings:{}}}]
  const eligible=()=>eligibleViews(renderer,scene,panels,feeds)
  assert.equal(eligible(),false)
  const unshared=new ActorBatches(scene)
  assert.equal(eligible(),false)
  unshared.dispose()
  const actors=new ActorBatches(scene,true)
  assert.equal(eligible(),true)
  const mirror=new T.Mesh()
  scene.add(mirror)
  mirror.onBeforeRender=()=>{}
  assert.equal(eligible(),false)
  delete mirror.onBeforeRender
  mirror.isReflector=true
  assert.equal(eligible(),false)
  mirror.removeFromParent()
  for(const patch of [{lights:[]},{surfaces:{}},{settings:{detail:1}},{jitter:[1,1]},{look:'anime'},{transparent:true}]){
    assert.equal(eligibleViews(renderer,scene,panels,[feeds[0],{panel:{settings:{},...patch}}]),false)
  }
  assert.equal(eligibleViews(renderer,scene,panels,[feeds[0],{...feeds[1],exclude:['hidden']}]),false)
  renderer.xr.isPresenting=true
  assert.equal(eligible(),false)
  renderer.xr.isPresenting=false
  const group=sharedViews(renderer),original=renderer.shadowMap.render,{render,renderBufferDirect}=renderer
  const current=group.begin(scene,{x:50,y:50})
  assert.throws(()=>current.paint(true,()=>{throw Error('stop')}),/stop/)
  assert.equal(renderer.shadowMap.render,original)
  assert.equal(renderer.render,render)
  assert.equal(renderer.renderBufferDirect,renderBufferDirect)
  group.dispose()
  actors.dispose()
})

test('shared directional depth keeps per-instance transforms and restores original geometry on failure',()=>{
  const renderer={shadowMap:{enabled:true,type:T.PCFSoftShadowMap,autoUpdate:true}}
  const {render,dispose}=groupedDepth(renderer)
  const camera=new T.PerspectiveCamera(),scene=new T.Scene(),light=new T.DirectionalLight(),g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3))
  g.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array(12),4))
  g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(12),4))
  g.morphAttributes.position=[new T.BufferAttribute(new Float32Array(9),3)]
  const a=new T.MeshStandardMaterial()
  const parts=Array.from({length:8},(_,i)=>{
   const mesh=new T.SkinnedMesh(g,a.clone())
   mesh.bind(new T.Skeleton([new T.Bone()]))
   mesh.frustumCulled=false
   mesh.castShadow=true
   mesh.position.x=i
   mesh.updateMatrixWorld()
   return mesh
  })
  function check(n){
   let calls=0
   render((lights,group,cam)=>{
    calls++
    if(n===0)return assert.equal(group,scene)
    assert.equal(group.children.length,1)
    const mesh=group.children[0]
    assert.equal(mesh.geometry,g)
    assert.equal(g.instanceCount,n)
    mesh.onBeforeShadow(renderer,mesh,cam,lights[0].shadow.camera)
    const shader={uniforms:{},vertexShader:T.ShaderLib.depth.vertexShader}
    mesh.customDepthMaterial.onBeforeCompile(shader)
    assert.equal(shader.uniforms.palettes.value.image.height,n)
    assert.equal(shader.uniforms.views.value.length,n)
    for(let i=0;i<n;i++){
     assert.ok(shader.uniforms.views.value[i].equals(parts[i].matrixWorld))
     assert.ok(shader.uniforms.inverses.value[i].equals(parts[i].bindMatrixInverse))
    }
    assert(shader.vertexShader.includes('gl_InstanceID'))
    assert(!shader.vertexShader.includes('texelFetch( boneTexture'))
   },[light],scene,camera)
   assert.equal(calls,1)
   assert(!('instanceCount' in g))
   assert(!('isInstancedBufferGeometry' in g))
  }
  scene.add(...parts.slice(0,2));check(2)
  parts[1].material.alphaTest=.5;check(0)
  parts[1].material.alphaTest=0;parts[0].material.alphaMap=new T.Texture();check(0)
  parts[0].material.alphaMap=null;parts[1].layers.disableAll();check(0)
  parts[1].layers.enable(0);parts[0].morphTargetInfluences[0]=.2;check(0)
  parts[1].morphTargetInfluences[0]=.2;check(2)
  parts[1].onBeforeShadow=()=>{};check(0)
  delete parts[1].onBeforeShadow;parts[1].customDepthMaterial=new T.MeshDepthMaterial();check(0)
  delete parts[1].customDepthMaterial;check(2)
  parts[0].morphTargetInfluences[0]=parts[1].morphTargetInfluences[0]=0
  scene.add(...parts.slice(2))
  check(8)
  renderer.shadowMap.type=T.VSMShadowMap;check(0);renderer.shadowMap.type=T.PCFShadowMap
  assert.throws(()=>render((l,s)=>{assert.equal(s.children[0].geometry.instanceCount,8);throw Error('stop')},[light],scene,camera),/stop/)
  assert(!('instanceCount' in g))
  assert(!('isInstancedBufferGeometry' in g))
  dispose();dispose();check(8);dispose()
})

test('shared shadows retain only unchanged casters and the same light projection',()=>{
  const sun=new T.DirectionalLight(),scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const actor=new T.Mesh(),display=new T.Mesh(),target=new T.WebGLRenderTarget(512,512)
  actor.castShadow=display.castShadow=true
  display.userData.frameNodeId='monitor'
  scene.add(actor,display)
  sun.shadow.map=target
  sun.updateMatrixWorld()
  let current=null,clears=0
  const draws=[]
  const renderer={getRenderTarget:()=>current,xr:{},clear(){clears++},shadowMap:{
    type:T.PCFSoftShadowMap,enabled:true,autoUpdate:true,
    render([light],content){
      if(!light.shadow.autoUpdate)return
      try{
        current=target
        renderer.clear()
        light.shadow.updateMatrices(light)
        const submitted=[]
        content.traverseVisible(o=>{if(o.castShadow)submitted.push(o)})
        draws.push(submitted)
      }finally{current=null}
    }
  }}
  const cache=sharedViews(renderer),size={x:16,y:16},clear=renderer.clear
  const frame=cache.begin(scene,size)
  const draw=()=>renderer.shadowMap.render([sun],scene,camera)
  display.visible=false
  frame.paint(true,draw)
  frame.paint(true,draw)
  display.visible=true
  frame.paint(false,draw)
  assert.deepEqual(draws,[[actor],[display]])
  assert.equal(clears,1)
  assert.equal(renderer.clear,clear)
  const next=cache.begin(scene,size)
  next.paint(true,draw)
  sun.position.x=2
  sun.updateMatrixWorld()
  next.paint(true,draw)
  actor.visible=false
  next.paint(false,draw)
  assert.equal(clears,4)
  assert.deepEqual(draws.slice(-3),[[actor,display],[actor,display],[display]])
  cache.dispose()
  target.dispose()
})

test('opaque resolve is per view, refreshes physical values and restores GL and materials on failure',()=>{
  const source=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(16,16)})
  const scene=new T.Scene()
  scene.background=new T.Color(0)
  const m=new T.MeshPhysicalMaterial({transmission:1,transparent:true,ior:1.376,thickness:0.00357,roughness:.045,opacity:.32})
  const o=new T.Mesh(new T.BoxGeometry(),m)
  const p=new T.Mesh(o.geometry,m)
  scene.add(o,p)
  let current=source,blit=0,clipped=true,binding=null,fail=false,disposed=0
  const gl={getParameter:()=>null,isEnabled:()=>clipped,enable:()=>{clipped=true},disable:()=>{clipped=false},bindFramebuffer(){},getFramebufferAttachmentParameter(){return {}},blitFramebuffer(){blit++},bindTexture(t,texture){binding=texture},generateMipmap(){if(fail)throw Error('mip')}}
  const renderer={getContext:()=>gl,getRenderTarget:()=>current,setRenderTarget:t=>{current=t},transmissionResolutionScale:1,sortObjects:true,autoClear:true,xr:{},extensions:{has:()=>false}}
  const helper=resolvedColor(renderer)
  assert.equal(helper.draw(scene,()=>{
    assert.equal(o.renderOrder,-1)
    assert.ok(isResolvedColor(o.material))
    assert.equal(o.material,p.material)
    assert.equal(o.material.transmission,0)
    const u=T.UniformsUtils.clone(T.ShaderLib.physical.uniforms)
    o.material.onBeforeCompile({uniforms:u},renderer)
    assert.equal(u.transmission.value,1)
    assert.equal(u.transmissionSamplerSize.value.x,16)
    m.transmission=.68
    assert.equal(u.transmission.value,.68)
    o.material.addEventListener('dispose',()=>disposed++)
    o.onBeforeRender()
    p.onBeforeRender()
    return true
  }),true)
  assert.equal(blit,1)
  assert.equal(o.material,m)
  assert.equal(p.material,m)
  assert.equal(o.renderOrder,0)
  assert.equal(current,source)
  assert.equal(clipped,true)
  const before=o.onBeforeRender
  fail=true
  assert.throws(()=>helper.draw(scene,()=>o.onBeforeRender()),/mip/)
  assert.equal(o.onBeforeRender,before)
  assert.equal(o.material,m)
  assert.equal(binding,null)
  assert.equal(current,source)
  assert.equal(clipped,true)
  source.setSize(8,8)
  assert.equal(disposed,1)
  for (const patch of [{transmissionMap:new T.Texture()},{transparent:false},{side:T.DoubleSide},{onBeforeRender(){}}]){
   const clean=m.clone()
   Object.assign(m,patch)
   helper.draw(scene,()=>assert.equal(o.material,m))
   m.copy(clean)
   delete m.onBeforeRender
  }
  o.renderOrder=2
  helper.draw(scene,()=>assert.equal(o.material,m))
  o.renderOrder=0
  helper.draw(scene,()=>o.material.addEventListener('dispose',()=>disposed++))
  m.dispose()
  assert.equal(disposed,2)
  helper.draw(scene,()=>o.material.addEventListener('dispose',()=>disposed++))
  helper.dispose()
  helper.dispose()
  assert.equal(disposed,3)
})
