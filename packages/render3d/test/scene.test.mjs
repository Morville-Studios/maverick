import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validateFrame,createViewport,ViewportError} from '../dist/index.js'

const camera={kind:'perspective',position:[0,1,3],target:[0,0,0],fov:1}
const arm={id:'arm',shape:'box',parent:'body'}
const body={id:'body',shape:'group'}
test('nodes may precede parents and share an ancestor',()=>{
  validateFrame({camera,nodes:[arm,{...arm,id:'other'},body]})
})
test('empty stages still validate overlays, receiver nodes and actor transforms',()=>{
  const overlay={width:16,height:16,items:[]}
  validateFrame({camera,nodes:[],overlays:[overlay]},16)
  assert.throws(()=>validateFrame({camera,nodes:[],overlays:[overlay]},8),/screen dimensions/)
  assert.throws(()=>validateFrame({camera,nodes:[],screens:[{...overlay,node:'gone'}]}),/screen node/)
  assert.throws(()=>validateFrame({camera,nodes:[],actors:[{scale:0}]}),/actor scale/)
})
test('deep chains can share an ancestor but cannot enter an indirect cycle',()=>{
  const nodes=Array.from({length:4096},(_,i)=>({id:'n'+i,parent:'n'+(i+1),shape:'group'}))
  nodes.push({id:'n4096',shape:'group'},{id:'other',shape:'box',parent:'n321'})
  validateFrame({camera,nodes})
  nodes[3000].parent='n2980'
  assert.throws(()=>validateFrame({camera,nodes}),/parent cycle/)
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

test('shared scene probe validates finite placement, size budget, surface roles and refresh',()=>{
  const probe={position:[0,0,0]}
  const run=(patch)=>validateFrame({camera,nodes:[],reflectionProbe:{...probe,...patch}},128)
  run({size:128,surfaces:['eye','standard'],refresh:false})
  for(const patch of [{position:[0,0,NaN]},{size:0},{size:256},{intensity:-1},{intensity:Infinity},{refresh:1},{surfaces:['oops']}])
    assert.throws(()=>run(patch),RangeError)
})
