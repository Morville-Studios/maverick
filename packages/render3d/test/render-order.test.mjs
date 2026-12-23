import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshStandardMaterial,Scene,Matrix4} from 'three'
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
