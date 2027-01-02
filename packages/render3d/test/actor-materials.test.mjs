import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh, MeshStandardMaterial, MeshPhysicalMaterial, Scene} from 'three'
import {bindActorMaterials,releasePool} from '../dist/actor-materials.js'
import {Cast} from '../dist/actors.js'
import {studioFringe} from '../dist/studio.js'
import {encodeGLB,testGLB} from './glb-fixture.js'
import {readGLBContainer} from '../dist/preflight.js'

test('authored independent surface slots retain physical coating and thickness through instancing',async()=>{
  const src=testGLB(),{doc,bin}=readGLBContainer(src)
  doc.extensionsUsed=['KHR_materials_clearcoat','KHR_materials_iridescence']
  doc.materials=[
    {name:'plate',extensions:{
      KHR_materials_iridescence:{iridescenceFactor:.85,iridescenceIor:1.34,
        iridescenceThicknessMinimum:120,iridescenceThicknessMaximum:410},
      KHR_materials_clearcoat:{clearcoatFactor:.72,clearcoatRoughnessFactor:.12}
    }},
    {name:'back',pbrMetallicRoughness:{roughnessFactor:.78}},
    {name:'rim',pbrMetallicRoughness:{metallicFactor:.94}}
  ]
  doc.meshes=doc.materials.map((_,material)=>({primitives:[{attributes:{POSITION:0},material}]}))
  doc.nodes=[{mesh:0,translation:[0,0,.02]},{mesh:1,translation:[0,0,-.02]},
    {mesh:2,rotation:[0,Math.SQRT1_2,0,Math.SQRT1_2],scale:[.04,1,1]}]
  doc.scenes[0].nodes=[0,1,2]
  const scene=new Scene(),cast=new Cast(scene,false,true)
  try{
    const asset=await cast.load('prop',encodeGLB(doc,new Uint8Array(src,bin)))
    assert.deepEqual(asset.materials.slice().sort(),['back','plate','rim'])
    cast.sync([{id:'instance',asset:'prop'}])
    const surfaces=new Map()
    scene.traverse(mesh=>{if(mesh.isMesh)surfaces.set(mesh.material.name,mesh)})
    const {material}=surfaces.get('plate')
    assert.ok(material.isMeshPhysicalMaterial)
    assert.equal(material.clearcoat,.72)
    assert.equal(material.clearcoatRoughness,.12)
    assert.equal(material.iridescence,.85)
    assert.equal(material.iridescenceIOR,1.34)
    assert.deepEqual(material.iridescenceThicknessRange,[120,410])
    assert.equal(surfaces.get('back').material.roughness,.78)
    assert.equal(surfaces.get('rim').material.metalness,.94)
    assert.equal(surfaces.get('plate').position.z-surfaces.get('back').position.z,.04)
  }finally{cast.reset(true)}
})

test('actors share only matching source materials and release private tints independently',()=>{
  const pool=new Map()
  const source=new MeshStandardMaterial({color:0x102030})
  source.name='cloth'
  const mesh=()=>new Mesh(undefined,source)
  const a=mesh(), b=mesh(), c=mesh()
  c.material=source.clone()
  const first=bindActorMaterials([a],true,pool)
  const second=bindActorMaterials([b,c],true,pool)
  const shared=a.material
  assert.equal(shared,b.material)
  assert.notEqual(shared,c.material)
  assert.notEqual(shared,source)
  let baseDisposed=0,privateDisposed=0
  shared.addEventListener('dispose',()=>baseDisposed++)
  first.update({cloth:0xff0000})
  const tint=a.material
  tint.addEventListener('dispose',()=>privateDisposed++)
  assert.notEqual(tint,shared)
  assert.equal(tint.color.getHex(),0xff0000)
  assert.equal(shared.color.getHex(),0x102030)
  assert.equal(tint.customProgramCacheKey(),shared.customProgramCacheKey())
  first.update()
  assert.equal(a.material,shared)
  first.update({cloth:0})
  assert.equal(a.material,tint)
  assert.equal(a.material.color.getHex(),0)
  first.update({})
  assert.equal(a.material,shared)
  first.dispose()
  assert.equal(privateDisposed,1)
  second.dispose()
  assert.equal(baseDisposed,0)
  releasePool(pool)
  assert.equal(baseDisposed,1)
  assert.equal(pool.size,0)
})

test('transparent, physical, studio fringes and groups remain actor-local',()=>{
  const pool=new Map()
  const hair=new MeshStandardMaterial({alphaTest:.3})
  hair.userData.surface='hair'
  const materials=[hair,new MeshStandardMaterial({transparent:true}),new MeshPhysicalMaterial(),
    new MeshStandardMaterial({depthWrite:false}),[new MeshStandardMaterial()]]
  const meshes=materials.map(m=>new Mesh(undefined,m))
  const actor=bindActorMaterials(meshes,true,pool)
  assert.equal(pool.size,0)
  const tips=meshes[0].children[0].material
  assert.equal(tips.color,meshes[0].material.color)
  let disposed=false
  tips.addEventListener('dispose',()=>disposed=true)
  actor.dispose()
  assert.ok(disposed)
})

test('retained and replacement fringes match receivers before batch selection',async()=>{
  const scene=new Scene(),cast=new Cast(scene,true,false,false,true)
  const hair=()=>testGLB(1,undefined,{alphaMode:'MASK',extras:{surface:'hair'}})
  const list=[{id:'a',asset:'first'},{id:'b',asset:'second'}]
  try{
    await cast.load('first',hair())
    await cast.load('second',hair())
    cast.sync(list)
    scene.traverse(mesh=>studioFringe(mesh)?.onBeforeRender())
    list[1].asset='first'
    for(const receivers of [[true,true],[false,true],[false,false],[true,true]]){
      cast.sync(list.map((actor,i)=>({...actor,receiveShadow:receivers[i]})))
      const flags=[]
      scene.traverse(mesh=>{
        const fringe=studioFringe(mesh)
        if(!fringe)return
        assert.equal(fringe.castShadow,false)
        assert.equal(fringe.receiveShadow,mesh.receiveShadow)
        flags.push(fringe.receiveShadow)
      })
      assert.deepEqual(flags,receivers)
    }
  }finally{cast.reset(true)}
})

test('loaded actor sharing is opt-in, scoped to an asset and reset on context loss',async()=>{
  for(const enabled of [false,true]){
    const scene=new Scene(),cast=new Cast(scene,false,enabled)
    const list=['one','one','two'].map((asset,i)=>({asset,id:String(i)}))
    const materials=()=>{
      const result=[]
      scene.traverse(o=>{if(o.isMesh)result.push(o.material)})
      return result
    }
    await cast.load('one',testGLB(1))
    await cast.load('two',testGLB(1))
    cast.sync(list)
    const [a,b,c]=materials()
    assert.equal(a===b,enabled)
    assert.notEqual(a,c)
    let disposed=0
    b.addEventListener('dispose',()=>disposed++)
    cast.sync(list.slice(1))
    assert.equal(disposed,0)
    cast.reset(false)
    assert.equal(disposed,1)
    cast.sync(list)
    assert.notEqual(materials()[0],a)
    cast.unload('one')
    assert.equal(materials().length,1)
    cast.reset(true)
    assert.equal(materials().length,0)
  }
})

test('animated hair and its fringe both ignore rest-pose bounds',async()=>{
  for(const enabled of [false,true]){
    const scene=new Scene(),cast=new Cast(scene,true,enabled)
    await cast.load('hair',testGLB(1,undefined,{name:'bob1Mat',alphaMode:'MASK'}))
    cast.sync([{id:'actor',asset:'hair'}])
    const layers=[]
    scene.traverse(o=>{if(o.isSkinnedMesh)layers.push(o.frustumCulled)})
    assert.deepEqual(layers,[false,false])
    cast.reset(true)
  }
})
