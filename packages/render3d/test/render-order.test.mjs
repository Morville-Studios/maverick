import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshStandardMaterial,Scene,Matrix4,PlaneGeometry,Raycaster,Texture,Vector3} from 'three'
import {portraitBinding} from '../dist/portrait-binding.js'
import {createCelPass} from '../dist/cinematic/views.js'
import {pickScene3D} from '../dist/xr/pick.js'
import {actorOpaqueSort,bindActorMaterials,releasePool} from '../dist/actor-materials.js'
import {LivePreview} from '../dist/live.js'
import {ParticleEmitter3D} from '../dist/particles.js'
import {worlds} from '../dist/passes.js'

test('late private tints retain clone order while depth and ID replacements use their own order',()=>{
  const source=new MeshStandardMaterial()
  source.name='fabric'
  const pool=new Map(),a=new Mesh(undefined,source),b=new Mesh(undefined,source)
  const first=bindActorMaterials([a],false,pool),second=bindActorMaterials([b],false,pool)
  const draw=(object,material=object.material)=>({object,material,groupOrder:0,renderOrder:0,z:0,id:object.id})
  first.update({fabric:0})
  assert.ok(a.material.id>b.material.id)
  assert.ok(actorOpaqueSort(draw(a),draw(b))<0)
  assert.ok(actorOpaqueSort(draw(a,new MeshStandardMaterial()),draw(b,source))>0)
  first.update()
  assert.equal(a.material,b.material)
  assert.ok(actorOpaqueSort(draw(a),draw(b))<0)
  first.dispose();second.dispose();releasePool(pool)
})

test('pooled portrait retains order, coverage and picking across tint, cuts, disposal and reload',()=>{
  const pool=new Map(),scene=new Scene(),cel=createCelPass()
  const source=new MeshStandardMaterial({opacity:.65})
  source.name='face'
  const mask=new Texture(),geometry=new PlaneGeometry()
  const ray=new Raycaster(new Vector3(0,0,2),new Vector3(0,0,-1))
  const draw=object=>({object,material:object.material,groupOrder:0,renderOrder:0,z:0,id:object.id})
  let released=0,borrowed=0
  mask.addEventListener('dispose',()=>borrowed++)
  for(let reload=0;reload<2;reload++){
    const a=new Mesh(geometry,source),b=new Mesh(geometry,source)
    a.userData.actorId='first'
    b.position.x=2
    scene.add(a,b)
    const first=bindActorMaterials([a],false,pool),second=bindActorMaterials([b],false,pool)
    const portrait=portraitBinding([a])
    const original=b.material
    for(const quality of ['quality','balanced','quality']){
      portrait.reset()
      first.update(quality==='balanced'?{face:0x226699}:undefined)
      portrait.apply({version:1,quality,materials:{face:{role:'hair',coverage:mask,flow:mask}}})
      const variant=a.material
      variant.depthWrite=false
      assert.ok(actorOpaqueSort(draw(a),draw(b))<0)
      assert.equal(b.material,original)
      assert.throws(()=>cel.draw(scene,{},()=>{
        assert.equal(a.material.opacity,.65)
        assert.equal(a.material.depthWrite,false)
        assert.equal(a.material.alphaToCoverage,true)
        // The pass must keep the actor's handle. Only its pixels belong to the host.
        assert.equal(a.material.alphaMap,variant.alphaMap)
        assert.notEqual(a.material.alphaMap,mask)
        assert.equal(a.material.alphaMap.source,mask.source)
        assert.equal(a.material.alphaMap.channel,mask.channel)
        assert.deepEqual(a.material.alphaMap.matrix.elements,mask.matrix.elements)
        assert.equal(a.material.color.getHex(),quality==='balanced'?0x226699:0xffffff)
        assert.equal(pickScene3D(ray,scene).actor,'first')
        a.material.addEventListener('dispose',()=>released++)
        throw Error('interrupted cut')
      }),/interrupted cut/)
      assert.equal(a.material,variant)
      assert.equal(pickScene3D(ray,scene).actor,'first')
    }
    portrait.dispose()
    assert.equal(a.material,original)
    assert.equal(released,(reload+1)*3)
    assert.equal(borrowed,0)
    first.dispose();second.dispose();scene.remove(a,b)
  }
  releasePool(pool);cel.dispose();geometry.dispose();source.dispose();mask.dispose()
  assert.equal(released,6)
  assert.equal(borrowed,1)
})

test('live inspection updates visibility independently of vertex dirtiness and restores shadow state',()=>{
  const scene=new Scene(),preview=new LivePreview(scene,true)
  const part={positions:new Float32Array(9),normals:new Float32Array(9),uvs:new Float32Array(6),
    weights:new Float32Array(12),joints:new Uint16Array(12),indices:new Uint16Array([0,1,2]),surface:'hair',cutoff:.5}
  const input={palette:new Float32Array(new Matrix4().elements),parts:[part,part],changed:[]}
  preview.sync(input,256)
  const [selected,other]=scene.children[0].children
  const geometry=selected.geometry
  for(const a of [NaN,-.01,1.01,Infinity])assert.throws(()=>preview.sync({...input,partOpacity:[a]},256),RangeError)
  for(const alpha of [.25,0,1,undefined]){
    preview.sync({...input,partOpacity:[alpha]},256)
    assert.equal(selected.geometry,geometry)
    assert.equal(other.visible,true)
    assert.equal(other.material.transparent,false)
    assert.equal(selected.visible,alpha!==0)
    assert.equal(selected.castShadow,(alpha??1)===1)
    assert.equal(selected.material.depthWrite,(alpha??1)===1)
    assert.equal(selected.children[0].material.userData.liveAlpha.value,alpha??1)
  }
  preview.dispose()
  assert.equal(scene.children.length,0)
})

test('particle centres follow absolute seeks, retaining bounds storage and clearing on inactive ranges',()=>{
  const view={},scene=new Scene()
  worlds.set(view,{scene,leases:new Set()})
  const e=new ParticleEmitter3D({preset:'smoke',seed:12,count:8}).attach(view)
  const mesh=scene.children[0].children[0]
  const sphere=mesh.boundingSphere
  e.restart(.5)
  e.update(.499)
  assert.ok(sphere.isEmpty())
  e.update(2.525)
  const reference=sphere.clone()
  e.update(3,[0,0,5])
  assert.ok(sphere.center.z>3)
  e.update(2.525)
  assert.equal(sphere,mesh.boundingSphere)
  assert.deepEqual(sphere,reference)
  e.dispose()
  assert.equal(scene.children.length,0)
})

test('realistic portrait variants follow base surfaces within their own pooled actor',()=>{
  const pool=new Map()
  const make=name=>{
    const material=new MeshStandardMaterial()
    material.name=name
    return new Mesh(undefined,material)
  }
  const face=make('face'),fabric=make('fabric'),next=make('next')
  const meshes=[face,fabric,next],sources=meshes.map(m=>m.material)
  const first=bindActorMaterials([face,fabric],false,pool)
  const second=bindActorMaterials([next],false,pool)
  const portrait=portraitBinding([face,fabric])
  const order=()=>meshes.map(object=>({object,material:object.material,groupOrder:0,renderOrder:0,z:0,id:object.id}))
    .sort(actorOpaqueSort).map(d=>d.material.name)
  try{
    for(const quality of ['quality','balanced','quality']){
      first.update({fabric:0x123456})
      portrait.apply({version:1,quality,materials:{face:{role:'skin'}}})
      assert.deepEqual(order(),['fabric','face','next'])
      portrait.reset()
      assert.deepEqual(order(),['face','fabric','next'])
    }
  }finally{
    portrait.dispose()
    first.dispose();second.dispose();releasePool(pool)
    for(const mesh of meshes)mesh.geometry.dispose()
    for(const material of sources)material.dispose()
  }
})
