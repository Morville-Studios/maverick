import test from 'node:test'
import assert from 'node:assert/strict'
import {InstancedMesh,Mesh,MeshBasicMaterial,SkinnedMesh,IcosahedronGeometry} from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {StaticDetailCache3D} from '../dist/static-detail.js'

function prop(){
  const shape=new IcosahedronGeometry(1,2).deleteAttribute('uv').deleteAttribute('normal')
  return new Mesh(mergeVertices(shape),new MeshBasicMaterial())
}
test('static detail prefers authored assets and declines unsafe runtime inputs',async()=>{
  const cache=new StaticDetailCache3D(()=>assert.fail('unnecessary worker'))
  const mesh=prop(),authored=mesh.geometry.clone()
  assert.equal((await cache.prepare(new SkinnedMesh(),{authored})).geometry,authored)
  await assert.rejects(cache.prepare(new SkinnedMesh()),/skinned/)
  await assert.rejects(cache.prepare(new InstancedMesh(mesh.geometry,mesh.material,2)),/surface/)
  await assert.rejects(cache.prepare(mesh,{keep:.05}),/ratio/)
  mesh.geometry.morphAttributes.position=[]
  await assert.rejects(cache.prepare(mesh),/morphed/)
  mesh.geometry.morphAttributes={}
  mesh.geometry.computeVertexNormals()
  await assert.rejects(cache.prepare(mesh),/seams/)
  mesh.geometry.addGroup(0,3,0)
  await assert.rejects(cache.prepare(mesh),/surface/)
  assert.throws(()=>new StaticDetailCache3D(()=>{},-1),/limit/)
})

test('cancel terminates the active worker with no cache entry or geometry edits',async()=>{
  const mesh=prop(),original=mesh.geometry.attributes.position.array.slice()
  const stop=new AbortController()
  let terminated=0
  const cache=new StaticDetailCache3D(()=>({
    postMessage(){stop.abort()},
    terminate(){terminated++}
  }))
  await assert.rejects(cache.prepare(mesh,{signal:stop.signal}),/abort/i)
  assert.equal(terminated,1)
  assert.equal(cache.residentBytes,0)
  assert.deepEqual(mesh.geometry.attributes.position.array,original)
})

test('a result above the retention limit is usable without remaining resident',async()=>{
  let builds=0
  const cache=new StaticDetailCache3D(()=>({
    postMessage(data){builds++;this.onmessage({data:{...data,workerMs:1}})},
    terminate(){}
  }),16)
  const mesh=prop()
  for(let i=0;i<2;i++){
    const result=await cache.prepare(mesh)
    assert.ok(result.geometryBytes>16)
    assert.equal(cache.residentBytes,0)
    result.geometry.dispose()
  }
  assert.equal(builds,2)
})
