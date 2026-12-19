import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validateFrame,createViewport,ViewportError} from '../dist/index.js'

const camera={kind:'perspective',position:[0,1,3],target:[0,0,0],fov:1}
const arm={id:'arm',shape:'box',parent:'body'}
const body={id:'body',shape:'group'}
test('nodes may precede parents and share an ancestor',()=>{
  validateFrame({camera,nodes:[arm,{...arm,id:'other'},body]})
})
test('reject duplicate, cyclic and missing parent links',()=>{
  for(const nodes of [[arm],[body,body],[arm,{...body,parent:'arm'}]])
    assert.throws(()=>validateFrame({camera,nodes}),RangeError)
})
test('projection and material inputs must be finite and in range',()=>{
  for(const patch of [{fov:0},{far:0},{near:Infinity},{target:camera.position},{kind:'orthographic',height:-1}])
    assert.throws(()=>validateFrame({camera:{...camera,...patch},nodes:[]}),RangeError)
  for(const patch of [{position:[0,NaN,0]},{roughness:2},{color:-1},{scale:[1,0,1]}])
    assert.throws(()=>validateFrame({camera,nodes:[{...body,...patch}]}),RangeError)
})
test('unavailable devices have a specific error, no browser globals needed for import',()=>{
  assert.throws(()=>createViewport({getContext:()=>null}),e=>e instanceof ViewportError&&e.code==='webgl2-unavailable')
})
