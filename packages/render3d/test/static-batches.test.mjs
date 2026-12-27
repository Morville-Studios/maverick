import test from 'node:test'
import assert from 'node:assert/strict'
import {InstancedMesh,BoxGeometry,MeshStandardMaterial,Mesh,Group,Vector3,Raycaster} from 'three'
import {batchScenery3D} from '@maverick/renderer-internal/production'

test('existing instance groups retain all transforms when batching nearby scenery',()=>{
  const cell=new Group(),box=new BoxGeometry(),paint=new MeshStandardMaterial()
  const existing=new InstancedMesh(box,paint,8)
  cell.add(existing,new Mesh(box,paint))
  const groups=batchScenery3D(cell)
  assert.equal(groups.batches,0)
  assert.equal(existing.parent,cell)
  assert.equal(existing.count,8)
  groups.dispose()
})

test('scenery keeps local transforms, picking, shadows and ownership',()=>{
  const cell=new Group(),box=new BoxGeometry(),paint=new MeshStandardMaterial()
  cell.position.z=-3
  for(let i=0;i<6;i++){
    const mesh=new Mesh(box,paint)
    mesh.position.x=i*2
    mesh.castShadow=true
    mesh.scale.set(.5,1,2)
    mesh.rotation.x=.3
    cell.add(mesh)
  }
  const source=cell.children.slice()
  source[2].userData.action='button'
  source[3].scale.x=-1
  source[4].castShadow=false
  source[5].material=paint.clone()
  const pick=()=>{
    cell.updateMatrixWorld(true)
    return new Raycaster(new Vector3(2,0,0),new Vector3(0,0,-1)).intersectObject(cell)[0]
  }
  const hit=pick()
  const groups=batchScenery3D(cell)
  assert.equal(groups.instances,2)
  assert.equal(groups.batches,1)
  const next=pick()
  assert.equal(next.instanceId,1)
  assert.equal(next.object.castShadow,true)
  assert.ok(Math.abs(next.distance-hit.distance)<1e-6)
  assert.ok(source.slice(2).every(m=>m.parent===cell))
  let disposed=0
  next.object.addEventListener('dispose',()=>disposed++)
  groups.dispose()
  groups.dispose()
  assert.equal(disposed,1)
  assert.equal(pick().object,source[1])
  assert.equal(cell.children.length,6)
})
