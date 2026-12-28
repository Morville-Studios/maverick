import test from 'node:test'
import assert from 'node:assert/strict'
import {measureDevice} from '../dist/device-benchmark.js'
import {DeviceWorkload3D} from '../dist/device-workload.js'
import {gradeDevice,describeDevice,testDevice3D} from '../dist/production.js'

const profile={mode:'pc',width:1280,height:720,hz:60,backend:'webgpu'}
const view={render:()=>({status:'ready',draws:12})}
test('DS12-08 allocation refusal and cancellation retain no live probe blocks',async t=>{
  const original=DeviceWorkload3D.prototype.prepare
  const instances=new Set()
  t.mock.method(DeviceWorkload3D.prototype,'prepare',function(resource,grade){
    instances.add(this)
    if(resource==='memory'&&grade==='C')throw RangeError('Injected allocation refusal')
    return original.call(this,resource,grade)
  })
  const result=await measureDevice(view,profile,clock(),{})
  assert.equal(result.ratings.memory,'D')
  assert.equal(result.limits.memory,'unverified')
  const stop=new AbortController()
  await assert.rejects(measureDevice(view,profile,clock(),{
    signal:stop.signal,progress:label=>{if(label==='Memory · E')stop.abort()}
  }),{name:'AbortError'})
  assert.equal(instances.size,2)
  for(const workload of instances){
    assert.equal(workload.blocks.length,0)
    assert.equal(workload.bodies.length,0)
    assert.throws(()=>workload.draw(),/not prepared/)
  }
})
function clock(interval=16){
  let time=0
  return {
    request(fn){queueMicrotask(()=>fn(time+=interval));return time},
    cancel(){},ready:()=>true
  }
}
test('runner measures complete frame intervals, stops after a miss and respects a memory cap',async()=>{
  const slow=await measureDevice(view,profile,clock(50),{})
  assert.deepEqual(slow.samples.map(s=>s.grade),['F','F','F'])
  assert.equal(slow.limits.memory,'unverified')
  const delayed=slow.samples.map(s=>({...s,cpuMs:Array(32).fill(1)}))
  assert.equal(gradeDevice(profile,delayed).limits.cpu,'unverified')
  delayed[0].cpuMs.fill(12)
  assert.equal(gradeDevice(profile,delayed).limits.cpu,'failed')
  assert.throws(()=>describeDevice({...slow,version:2}),RangeError)
  assert.ok(slow.samples.every(s=>s.framesMs.length===32&&s.framesMs.every(ms=>ms===50)))
  const capped=await measureDevice(view,profile,clock(),{memoryLimitBytes:2**21})
  assert.equal(capped.ratings.memory,'E')
  assert.equal(capped.limits.memory,'unverified')
  assert.ok(describeDevice(capped).details.includes('Memory · E or higher'))
  assert.deepEqual(capped.samples.filter(s=>s.resource==='memory').map(s=>s.bytes),[2**20,2**21])
})
test('a cancelled or interrupted test never returns an invented score',async()=>{
  const controller=new AbortController()
  await assert.rejects(measureDevice(view,profile,clock(),{
    signal:controller.signal,progress:()=>controller.abort()
  }),{name:'AbortError'})
  await assert.rejects(testDevice3D({signal:controller.signal}),{name:'AbortError'})
  let n=0
  await assert.rejects(measureDevice(view,profile,{...clock(),ready:()=>++n<15},{}),/interrupted/)
  await assert.rejects(measureDevice({render:()=>({draws:0})},profile,clock(),{}),/unavailable/)
  await assert.rejects(measureDevice(view,profile,clock(),{memoryLimitBytes:2**26}),RangeError)
})
test('a graphics surplus cannot disguise an E processor and F memory for a D game',()=>{
  const samples=[]
  for(const [resource,passed] of [['cpu',2],['graphics',6],['memory',1]]){
    for(const [i,grade] of [...'FEDCBA'].entries()){
      samples.push({resource,grade,framesMs:Array(32).fill(i<passed?16:40),cpuMs:Array(32).fill(1),bytes:2**(20+i)})
      if(i>=passed)break
    }
  }
  const req={version:1,profiles:[{profile,minimum:{cpu:'D',memory:'E',graphics:'D'}}]}
  const result=describeDevice(gradeDevice(profile,samples),req)
  assert.match(result.summary,/Below minimum/)
  assert.ok(result.details.includes('CPU · E · needs D · below minimum'))
  assert.ok(result.details.includes('Memory · F · needs E · below minimum'))
  assert.ok(result.details.includes('Graphics · A · needs D'))
})
