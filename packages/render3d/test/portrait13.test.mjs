import test from 'node:test'
import assert from 'node:assert/strict'
import {Texture} from 'three'
import {resolvePortrait3D,validatePortrait3D} from '../dist/portrait.js'
import {signature} from '../dist/portrait-shader.js'
import {validateFrame} from '../dist/scene.js'

test('strand filtering opts in per material and rejects invalid strengths',()=>{
  const surface={role:'hair',coverage:'c',flow:'f'}
  const maps={c:new Texture(),f:new Texture()}
  const document={version:1,materials:{card:surface}}
  const bind=fields=>resolvePortrait3D({...document,materials:{card:{...surface,...fields}}},maps)
  for(const name of ['specularFilter','coverageFilter']){
    for(const value of [NaN,Infinity,1.01,-.01,true,'1'])assert.throws(()=>bind({[name]:value}),RangeError)
    assert.throws(()=>bind({role:'skin',[name]:1}),RangeError)
    const key=v=>signature(bind(v).materials.card,'quality')
    assert.equal(key({}),key({[name]:0}))
    assert.notEqual(key({}),key({[name]:.3}))
    assert.equal(key({[name]:.3}),key({[name]:1}))
    assert.equal(bind({[name]:1}).materials.card.coverage,maps.c)
    assert.equal(validatePortrait3D({version:1,materials:{card:{role:'hair',[name]:1}}}).length,1)
  }
  assert.deepEqual(surface,{role:'hair',coverage:'c',flow:'f'})
})

test('shadow caster reach is a finite nonnegative number of metres',()=>{
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:.5}
  const frame=casterReach=>({camera,nodes:[],sun:{position:[1,2,3],intensity:1,
    shadowFocus:{center:[0,0,0],size:.5,casterReach}}})
  for(const bad of [-.1,Infinity,NaN,'1'])assert.throws(()=>validateFrame(frame(bad)),/shadow focus/)
  for(const reach of [undefined,0,.25,3])validateFrame(frame(reach))
})
