import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Bone,Group,Skeleton,SkinnedMesh,Matrix4} from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {shareActorSkins} from '../dist/actors.js'

test('shared actor palettes preserve inverse binds, bone order and independent clones',()=>{
  const root=new Group(),a=new Bone(),b=new Bone()
  root.add(a,b)
  const skin=new Skeleton([a,b])
  const other=new Skeleton([a,b],[new Matrix4().makeTranslation(1,0,0),new Matrix4()])
  const reversed=new Skeleton([b,a],skin.boneInverses)
  for(const skeleton of [skin,skin,other,reversed]){
    const mesh=new SkinnedMesh()
    mesh.bind(skeleton,new Matrix4().makeTranslation(root.children.length,0,0))
    root.add(mesh)
  }
  function instance(){
    const group=clone(root),meshes=group.children.slice(2)
    const binds=meshes.map(m=>m.bindMatrix.clone())
    shareActorSkins(meshes)
    assert.equal(meshes[0].skeleton,meshes[1].skeleton)
    for(const mesh of meshes.slice(2))assert.notEqual(mesh.skeleton,meshes[0].skeleton)
    assert.deepEqual(meshes.map(m=>m.bindMatrix),binds)
    return meshes[0].skeleton
  }
  const first=instance(),second=instance()
  assert.notEqual(first,second)
  first.bones[0].position.x=3
  first.bones[0].updateMatrixWorld()
  first.update()
  second.update()
  assert.equal(first.boneMatrices[12],3)
  assert.equal(second.boneMatrices[12],0)
})
