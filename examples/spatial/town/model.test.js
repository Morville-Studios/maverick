import assert from 'node:assert/strict'
import test from 'node:test'
import {actor,createTown,select,advance,release,timing,home} from './model.js'
test('three walkers, one timed wave and an independent destination',()=>{
  const s=createTown()
  const positions=[0,1,2].map(i=>actor(s,i).position)
  assert.ok(select(s,0,'left'))
  const initial=actor(s,0).jointOffsets.forearm_r
  advance(s,1)
  assert.notDeepEqual(actor(s,0).jointOffsets.forearm_r,initial)
  assert.equal(actor(s,1).jointOffsets,undefined)
  assert.deepEqual(actor(s,0).position,positions[0])
  for(const i of [1,2])assert.notDeepEqual(actor(s,i).position,positions[i])
  assert.ok(select(s,'pad2','right'))
  assert.equal(s.pad,2)
  advance(s,2)
  assert.equal(actor(s,0).jointOffsets,undefined)
  assert.equal(actor(s,0).motion.clip,'walk')
  assert.notDeepEqual(actor(s,0).position,positions[0])
})
test('exclusive pickup, owner release and unreachable ball recovery',()=>{
  const s=createTown()
  assert.ok(select(s,'ball','left'))
  assert.ok(!select(s,'ball','right'))
  assert.ok(!release(s,'right'))
  s.ball=[1,1,1];release(s,'left')
  assert.deepEqual(s.ball,[1,.19,1])
  select(s,'ball','right');s.ball=[12,3,3];release(s,'right')
  assert.deepEqual(s.ball,home)
})
test('frame spikes use the reported refresh budget',()=>{
  const m=timing()
  m.add('head',13,90);m.add('head',13,72)
  assert.equal(m.report()['head@90'].spikes,1)
  assert.equal(m.report()['head@72'].spikes,0)
})
