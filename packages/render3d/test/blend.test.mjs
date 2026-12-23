import test from 'node:test'
import assert from 'node:assert/strict'
import {bindPoseBlend3D,bindPose3D} from '../dist/pose-binding.js'

const joints=['pivot','tip']
function sample(sign=1, loop=true) {
  return bindPose3D({duration:1,loop,linear:true,root:'pivot',tracks:{
    tip:[{time:0},{time:1,pos:[2,0,0],rot:[0,0,sign*Math.SQRT1_2,sign*Math.SQRT1_2]}],
    pivot:[{time:0},{time:1,pos:[4,0,0]}]
  }},{joints:Object.fromEntries((sign===1?joints:joints.slice().reverse()).map(target=>[target,{target}]))})
}
test('local blend uses the shortest arc, independent times and one travel writer',()=>{
  for(const sign of [-1,1]){
    const base=sample(), layer=sample(sign,false), a=base.sampleInto(1), b=layer.sampleInto(1)
    const before=structuredClone([a,b])
    const blend=bindPoseBlend3D(joints,a.joints,b.joints)
    const out=blend.blendInto(a,b,0)
    assert.deepEqual(out,a)
    for(const w of [0,.5,1,...Array.from({length:12},(_,i)=>Math.min(1,i/60/.18)).reverse()]){
      assert.equal(out,blend.blendInto(a,b,w,out))
      assert.ok(Math.abs(out.translations[3]-2*w)<1e-6)
      assert.ok(Math.abs(Math.abs(out.rotations[6])-Math.sin(w*Math.PI/4))<1e-6)
      assert.equal(out.translations[0],0)
    }
    assert.deepEqual([a,b],before)
    assert.equal(layer.cursor().advance(1).delta[0],4)
    assert.throws(()=>blend.blendInto(a,b,1,a))
    assert.throws(()=>blend.blendInto(a,b,NaN))
    assert.throws(()=>blend.blendInto(a,{...b,rotations:new Float32Array(8)},1))
    assert.deepEqual(bindPoseBlend3D(joints,a.joints,b.joints,{pivot:1}).blendInto(a,b,1),a)
  }
})
test('neutral missing joints, invalid layouts and exact repeated samples',()=>{
  const a=sample(), b=sample(), empty={joints:[],translations:new Float32Array(),rotations:new Float32Array()}
  const blend=bindPoseBlend3D(joints,joints,[])
  assert.deepEqual(blend.blendInto(a.sampleInto(.7),empty,1),a.sampleInto(0))
  assert.throws(()=>bindPoseBlend3D(joints,['unknown'],[]))
  assert.throws(()=>bindPoseBlend3D(joints,joints,[],{tip:-1}))
  const out=b.sampleInto(0)
  for(let i=1464;i>=0;i--) assert.deepEqual(a.sampleInto(i/60),b.sampleInto(i/60,out))
})
