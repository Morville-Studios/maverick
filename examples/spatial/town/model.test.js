import assert from 'node:assert/strict'
import test from 'node:test'
import {actor,createTown,select,advance,release,timing,home} from './model.js'
import {townSession} from './report.js'
test('session reports separate presets and exclude intervals crossing a switch',()=>{
  const session=townSession('1.25')
  session.change('1.25',{scale:1.25,antialias:'fxaa'})
  session.sample('head',0,90)
  session.sample('head',12,90)
  session.change('.8',{scale:.8,antialias:'none'})
  session.sample('head',110,90)
  session.sample('head',10,90)
  session.sample('walk',14,0)
  const report=session.report()
  assert.equal(report.drawn,5)
  assert.equal(report.frames['head@90'].spikes,1)
  const [sharp,balanced]=report.changes
  assert.deepEqual(sharp.frames['head@90'],{frames:1,overBudget:1,spikes:0,maxMs:12})
  assert.equal(balanced.frame,2)
  assert.equal(balanced.drawn,3)
  assert.equal(balanced.frames['head@90'].maxMs,10)
  assert.equal(balanced.frames['walk@0'].overBudget,null)
})
test('headset setup and first tracked draw have independent diagnostics',()=>{
  const session=townSession('.8')
  session.error='test failure'
  assert.equal(session.report().failedPhase,'request')
  session.phase='setup'
  assert.equal(session.report().failedPhase,'setup')
  session.change('.8',{scale:.8})
  assert.equal(session.report().failedPhase,'first-frame')
  assert.equal(session.report().firstDrawMs,undefined)
  session.sample('head',0,90)
  const first=session.report()
  assert.ok(first.firstDrawMs>=first.readyMs)
  session.change('1',{scale:1})
  session.sample('walk',11,90)
  const later=session.report()
  assert.equal(later.failedPhase,'drawing')
  assert.equal(later.failedPreset,'1')
  assert.equal(later.readyMs,first.readyMs)
  assert.equal(later.firstDrawMs,first.firstDrawMs)
})

test('three walkers, one timed wave and an independent destination',()=>{
  const s=createTown()
  assert.equal(actor(s,0).asset,'celia')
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
  advance(s,.12,[1,1,1])
  release(s,'left',[0,0,0])
  advance(s,.08)
  assert(s.sphere.position[1]>.19)
  s.sphere.reset([12,3,3]);advance(s,.01)
  assert.deepEqual(s.sphere.position,home)
})
test('frame spikes use the reported refresh budget',()=>{
  const m=timing()
  m.add('head',13,90);m.add('head',13,72)
  assert.equal(m.report()['head@90'].spikes,1)
  assert.equal(m.report()['head@72'].spikes,0)
})

test('one score on a downward basket crossing, none for a miss or held ball',()=>{
  const s=createTown()
  s.sphere.reset([2.55,2.4,.55])
  advance(s,.6)
  assert.equal(s.score,1)
  s.sphere.reset([3.6,2.4,.55])
  advance(s,.5)
  select(s,'ball','hand')
  advance(s,.35,[2.55,3,.55])
  advance(s,.35,[2.55,1,.55])
  assert.equal(s.score,1)
})

test('a hand swing scores once, a wide throw misses and stopping before release drops the ball',()=>{
  for(const hz of [30,60,72,90,120]){
    for(const [x,stop,expected] of [[2.55,false,1],[3.8,false,0],[2.55,true,0]]){
      const world=createTown()
      const hand=t=>[x,1.95+4.65*t,2.95-3*t]
      const tick=1/hz
      assert.ok(select(world,'ball','left',hand(-1/6)))
      advance(world,.5,hand(-1/6))
      for(let i=1;i<=hz/6;i++)advance(world,tick,hand(i*tick-1/6))
      if(stop)for(let i=0;i<hz/2;i++)advance(world,tick,hand(0))
      assert.ok(release(world,'left'))
      if(stop)assert.ok(Math.hypot(...world.sphere.velocity)<.001)
      else assert.ok(world.sphere.velocity[1]>4)
      for(let i=0;i<3*hz;i++)advance(world,tick)
      assert.equal(world.score,expected,JSON.stringify({hz,x,stop}))
    }
  }
})

test('session retains delayed GPU samples and distinguishes absent refresh and timers',()=>{
  const session=townSession('1')
  session.change('1',{scale:1})
  session.sample('walk',0,72,{settings:{eyes:[{width:1920}]}})
  const profile={draws:31,triangles:512,gpuMs:null}
  session.sample('walk',2000/72,72,{cpuMs:4,profile})
  session.sample('head',12,0,{cpuMs:3})
  const read=()=>session.report().changes[0]
  assert.equal(read().metrics.gpuMs.count,0)
  profile.gpuMs=3
  const {metrics,eyes}=read()
  assert.equal(metrics.gpuMs.p95,3)
  assert.equal(metrics.cpuMs.p95,4)
  assert.equal(metrics.estimatedMissed,1)
  assert.equal(metrics.estimatedMissRate,.5)
  assert.equal(metrics.unknownRate,1)
  assert.equal(eyes[0].width,1920)
})
