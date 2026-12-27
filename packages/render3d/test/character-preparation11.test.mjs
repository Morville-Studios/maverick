import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Cast} from '../dist/actors.js'
import {testGLB} from './glb-fixture.js'
import {initializers} from '../dist/shader-ready.js'
import {CharacterPreparation3D} from '../dist/character-preparation.js'

test('non-WebGL initializer only submits the required snapshot and reports optional work as deferred',async()=>{
  const view={status:'ready'},calls=[]
  const queue=new CharacterPreparation3D(view)
  initializers.set(view,async(frame,signal,panels,trace)=>{
    assert.equal(signal.aborted,false)
    assert.equal(panels,undefined)
    assert.equal(trace,undefined)
    calls.push(frame)
    return {status:'ready',draws:1}
  })
  try{
    assert.equal((await queue.first('initial')).mode,'webgpu-first')
    const later=await queue.variants([{id:'coat',frame:'optional'}])
    assert.equal(later[0].mode,'webgpu-deferred')
    assert.equal(later[0].stats,undefined)
    assert.deepEqual(calls,['initial'])
  }finally{
    queue.dispose()
    initializers.delete(view)
  }
})

test('a WebGL actor handoff holds only one generation of materials, even across abort and unload',async()=>{
  const scene=new Scene(),cast=new Cast(scene,false,false,false,false,true)
  const frame=id=>[{id,asset:'triangle'}]
  const retired=[]
  function observe(id){
    const meshes=[]
    scene.traverse(o=>{if(o.isMesh)meshes.push(o)})
    assert.equal(meshes.length,1)
    meshes[0].material.addEventListener('dispose',()=>retired.push(id))
  }
  await cast.load('triangle',testGLB())
  cast.sync(frame('a'))
  observe('a')
  cast.sync(frame('b'))
  observe('b')
  assert.deepEqual(retired,[])
  assert.throws(()=>cast.current('a'),/Unknown actor/)
  cast.sync(frame('c'))
  observe('c')
  assert.deepEqual(retired,['a'])
  cast.releaseRetired()
  cast.releaseRetired()
  assert.deepEqual(retired,['a','b'])
  cast.sync(frame('d'))
  observe('d')
  cast.unload('triangle')
  assert.deepEqual(retired,['a','b','c','d'])
  await cast.load('triangle',testGLB())
  cast.sync(frame('e'))
  observe('e')
  cast.sync(frame('f'))
  observe('f')
  cast.reset(true)
  assert.deepEqual(retired,['a','b','c','d','e','f'])
  assert.equal(scene.children.length,0)
})
