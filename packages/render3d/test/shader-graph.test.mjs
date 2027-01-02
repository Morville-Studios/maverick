import test from 'node:test'
import assert from 'node:assert/strict'
import {diagnoseShader3D} from '../dist/production.js'
import {shaderPlan} from '../dist/shader-graph.js'
import {validateViews} from '../dist/cinematic/views.js'

test('shader parameter changes share a layout and never interpolate names into GLSL',()=>{
  const graph={parameters:{'not code':.5},offset:[0,['sin',['+','x',{parameter:'not code'}]],0],
    rgb:[['saturate',['*','r',.8]],'g','v']}
  const p=shaderPlan(graph)
  graph.parameters['not code']=.7
  const q=shaderPlan(graph)
  assert.equal(p.key,q.key)
  assert.notDeepEqual(p.values,q.values)
  assert.ok(!p.key.includes('not code'))
  assert.deepEqual(diagnoseShader3D(graph),[])
  assert.ok(diagnoseShader3D(graph,'post').length)
})
test('view, mapped normal and directional light inputs are restricted to surface RGB',()=>{
  for(const scalar of ['facing','lightFacing','normal.x','view.y','light.z','light.r']){
    const graph={rgb:[scalar,0,0]}
    assert.equal(shaderPlan(graph).surface,true)
    assert.deepEqual(diagnoseShader3D(graph),[])
    assert.ok(diagnoseShader3D(graph,'post').length)
    assert.ok(diagnoseShader3D({offset:graph.rgb}).length)
  }
  for(const scalar of ['light.r;','normal.g','view.','light.x;discard;'])
    assert.ok(diagnoseShader3D({rgb:[0,scalar,0]}).length)
  assert.equal(shaderPlan({rgb:['r','g','b']}).surface,false)
})
test('invalid shader inputs fail safely with diagnostics',()=>{
  const cycle=['sin']
  cycle.push(cycle)
  for(const invalid of [Infinity,null,'x','rgb;discard;',cycle,['+','r'],{parameter:'absent'},{texture:'absent',channel:'b'}])
    assert.ok(diagnoseShader3D({rgb:[invalid,0,0]}).length)
  assert.ok(diagnoseShader3D({offset:['r',0,0]}).length)
  assert.ok(diagnoseShader3D({rgb:[,0,0]}).length)
  assert.deepEqual(diagnoseShader3D({rgb:['r','u','v']},'post'),[])
})
test('indirect light accepts bounded per-panel settings',()=>{
  const panel={id:'first',position:[0,0,2],target:[0,0,0],rect:[0,0,1,1],fov:1}
  const check=indirect=>validateViews([{...panel,settings:{indirect}}])
  check({radius:5,samples:64})
  check({denoise:true})
  for(const invalid of [null,[],{denoise:'yes'},{samples:4.5},{samples:129},{radius:0},{bias:-1},{strength:NaN}])
    assert.throws(()=>check(invalid),/indirect/)
})
