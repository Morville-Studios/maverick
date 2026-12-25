import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,Float32BufferAttribute,Scene,SkinnedMesh} from 'three'
import {SmallMorphs,drawSmallCast} from '../dist/small-morphs.js'

function fixture(){
  const scene=new Scene(),cast=new SmallMorphs(scene)
  const source=new BufferGeometry()
  source.setAttribute('position',new Float32BufferAttribute([1,2,3],3))
  source.morphTargetsRelative=true
  source.morphAttributes.position=[new Float32BufferAttribute([1,2,-1],3),new Float32BufferAttribute([1,0,1],3)]
  return {scene,cast,source,a:new SkinnedMesh(source),b:new SkinnedMesh(source)}
}

test('small casts blend positions before skinning without modifying the shared asset or other poses',()=>{
  const {scene,cast,source,a,b}=fixture()
  cast.sync([a,b])
  a.morphTargetInfluences.splice(0,2,.5,-.25)
  let view,released=0
  drawSmallCast(scene,()=>{
    view=a.geometry
    view.addEventListener('dispose',()=>released++)
    assert.deepEqual([...view.attributes.position.array],[1.25,3,2.25])
    assert.deepEqual([...b.geometry.attributes.position.array],[1,2,3])
    assert.equal(view.morphAttributes.position,undefined)
  })
  assert.equal(a.geometry,source)
  assert.equal(b.geometry,source)
  drawSmallCast(scene,()=>assert.equal(a.geometry.attributes.position.version,1))
  a.morphTargetInfluences.fill(0)
  assert.throws(()=>drawSmallCast(scene,()=>{
    assert.equal(a.geometry,view)
    assert.deepEqual([...view.attributes.position.array],[1,2,3])
    throw Error('cancel')
  }),/cancel/)
  assert.equal(a.geometry,source)
  cast.sync([b])
  cast.dispose()
  assert.equal(released,1)
})

test('absolute, normal, color and oversized shapes keep their complete native path',()=>{
  for(const kind of ['absolute','normal','color','large']){
    const {scene,cast,source,a}=fixture()
    if(kind==='absolute')source.morphTargetsRelative=false
    else if(kind==='large')source.attributes.position=new Float32BufferAttribute(131073*3,3)
    else source.morphAttributes[kind]=source.morphAttributes.position
    cast.sync([a])
    drawSmallCast(scene,()=>assert.equal(a.geometry,source))
    cast.dispose()
  }
})
