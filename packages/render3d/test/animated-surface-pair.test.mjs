import test from 'node:test'
import assert from 'node:assert/strict'
import {sweepAnimatedContact3D} from '../dist/animated-contact.js'
import {sweepAnimatedSurfaces3D as sweep} from '../dist/animated-surface-pair.js'

const patch=x=>[x,0,0,x,.01,0,x,0,.01]
const wall={id:'thin sheet',maxSpeed:.05,sample:t=>({positions:patch(.05*t)})}
const skin={maxSpeed:8,sample:t=>({positions:patch(1-8*t*(1-t))})}

test('R13-07 reject a false stationary claim and bracket all four analytic crossings',()=>{
  const fixed={maxSpeed:0,sample:()=>({positions:patch(0)})}
  const moving={maxSpeed:4*Math.PI,sample:t=>({positions:patch(Math.cos(t*4*Math.PI))})}
  const falseZero={...moving,maxSpeed:0}
  for(const [a,b] of [[fixed,falseZero],[falseZero,fixed]]){
    assert.throws(()=>sweep(a,b,0,1),/speed bound/)
    const limited=sweep(a,b,0,1,{maxSamples:3})
    assert.deepEqual(limited,{status:'possible',samples:3,intervals:[{start:0,end:1,reason:'budget'}]})
  }
  const result=sweep(fixed,moving,0,1)
  assert.deepEqual(sweep(fixed,moving,1,0),result)
  assert.equal(result.status,'possible')
  assert.equal(result.intervals.length,4)
  for(const [i,t] of [.125,.375,.625,.875].entries()){
    const {start,end}=result.intervals[i]
    assert(start<=t&&t<=end&&end-start<3e-5)
  }
  const miss={...moving,sample:t=>({positions:patch(.001+Math.abs(t-.5))}),maxSpeed:1}
  assert.equal(sweep(fixed,miss,0,1).status,'separated')
  const linear={maxSpeed:1,sample:t=>({positions:patch(.5-t)})}
  assert(sweep(fixed,linear,0,1).intervals.some(i=>i.start<=.5&&i.end>=.5))
  assert.equal(sweep(fixed,falseZero,1,0,{cuts:[.5]}).samples,0)
})

test('R13-07 estimates stay unverified even when every sampled pose agrees',()=>{
  const fixed={maxSpeed:0,sample:()=>({positions:patch(0)})}
  for(const speedSource of ['estimated','unknown',null]){
    const estimate={maxSpeed:0,speedSource,sample:()=>assert.fail('untrusted sampler')}
    assert.throws(()=>sweep(estimate,fixed,0,1),/speed bound/)
    assert.throws(()=>sweep(fixed,estimate,0,1),/speed bound/)
  }
  const clear={speedSource:'guaranteed',maxSpeed:0,sample:()=>({positions:patch(1)})}
  assert.deepEqual(sweep(fixed,clear,0,1),{status:'separated',samples:4,intervals:[]})
  const mutable={maxSpeed:0,sample(t){
    mutable.maxSpeed=100
    return {positions:patch(1+t)}
  }}
  assert.throws(()=>sweep(fixed,mutable,0,1),/speed bound/)
})

test('R01 curved surface against a moving sheet with coincident endpoint poses',()=>{
  const sample=skin.sample(0)
  assert.deepEqual(skin.sample(1),sample)
  // A straight sweep of the endpoints misses the crossing.
  assert.equal(sweepAnimatedContact3D([wall],[1,0,0],[1,0,0],0,1),undefined)
  const hit=sweep(skin,wall,0,1)
  assert.equal(hit.status,'possible')
  assert.equal(hit.intervals.length,2)
  for(const [i,sign] of [-1,1].entries()){
    const crossing=(8.05+sign*Math.sqrt(8.05**2-32))/16
    const {start,end}=hit.intervals[i]
    assert.ok(start<=crossing&&end>=crossing)
    assert.ok(end-start<3e-5)
  }
  assert.deepEqual(sweep(skin,wall,1,0),hit)
  assert.deepEqual(skin.sample(0),sample)
  assert.equal(sweep(skin,{...wall,sample:t=>({positions:patch(-1.25+.05*t)})},0,1).status,'separated')
  assert.equal(sweep(skin,wall,0,1,{maxSamples:3}).intervals[0].reason,'budget')
})
test('R01 cut, bounds, topology, shared arrays, edge touches and coplanar separation',()=>{
  assert.equal(sweep({...skin,sample:()=>assert.fail()},wall,1,0,{cuts:[.5]}).status,'cut')
  for(const maxSpeed of [-1,.1,NaN,Infinity,null])
    assert.throws(()=>sweep({...skin,maxSpeed},wall,0,1),/bound/)
  assert.throws(()=>sweep({...skin,sample:t=>({positions:patch(1),indices:t===.5?[0,2,1]:[0,1,2]})},wall,0,1),/topology/)
  const scratch=new Float64Array(9)
  function still(x,y=0,z=0){
    return {maxSpeed:0,sample(){
      scratch.set(patch(x).map((v,i)=>v+[0,y,z][i%3]))
      return {positions:scratch}
    }}
  }
  assert.equal(sweep(still(0),still(1),0,1).status,'separated')
  assert.equal(sweep(still(0),still(0,.01),0,1).status,'possible')
  assert.equal(sweep(still(0),still(0,.006,.006),0,1).status,'separated')
  assert.throws(()=>sweep(skin,wall,0,1,{signal:AbortSignal.abort()}),/abort/i)
})
test('R01 deformation and a rotating rigid patch are both sampled between poses',()=>{
  const original=Object.freeze(patch(1))
  // A single moving vertex crosses a thin sheet. A nearby rigid body swings
  // through the same sheet and returns, rotating about the Y axis.
  const angle=t=>Math.PI*4*t*(1-t)
  const morph={maxSpeed:8,sample:t=>({positions:original.map((v,i)=>i===0?v-8*t*(1-t):v)})}
  const prop={maxSpeed:13,sample(t){
    const c=Math.cos(angle(t)),s=Math.sin(angle(t))
    return {positions:[c,0,-s,c,.01,-s,c+.01*s,0,-s+.01*c]}
  }}
  const sheet={maxSpeed:0,sample:()=>({positions:[0,-2,-2,0,2,-2,0,0,2]})}
  for(const target of [morph,prop]){
    const result=sweep(target,sheet,0,1)
    assert.equal(result.status,'possible')
    assert.deepEqual(sweep(target,sheet,1,0),result)
    assert.equal(sweep(target,{maxSpeed:0,sample:()=>({positions:patch(3)})},0,1).status,'separated')
  }
  assert.deepEqual(original,patch(1))
})
