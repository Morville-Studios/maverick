import test from 'node:test'
import assert from 'node:assert/strict'
import {
  assessDeviceSample,compareDevice,deriveDeviceRatings,deviceGrades,deviceMemoryBytes,
  deviceResources,gradeDevice,validateDeviceRequirements
} from '../dist/device-score.js'

const pc={mode:'pc',backend:'webgl2',width:1920,height:1080,hz:60}
const vr={mode:'vr',backend:'webgl2',width:2160,height:2160,hz:72}
const series=(ms,n=30)=>Array(n).fill(ms)
const ratings=g=>({cpu:g,graphics:g,memory:g})
const requirements={version:1,profiles:[
  {profile:pc,minimum:ratings('D'),recommended:ratings('B')},
  {profile:vr,minimum:ratings('C')}
]}
const sample=(resource,grade='F',overrides={})=>({
  resource,grade,framesMs:series(13),
  ...resource==='cpu'&&{cpuMs:series(deviceGrades.indexOf(grade)+1)},
  ...resource==='graphics'&&{gpuMs:series((deviceGrades.indexOf(grade)+1)*2)},
  ...resource==='memory'&&{bytes:deviceMemoryBytes(grade)},
  ...overrides
})
const ladder=(grades=deviceGrades)=>deviceResources.flatMap(r=>grades.map(g=>sample(r,g)))

test('device ladder is ordered and distinguishes passing the minimum from the preferred preset',()=>{
  assert.deepEqual(deviceGrades,['F','E','D','C','B','A'])
  assert.deepEqual(deviceGrades.map(g=>deviceMemoryBytes(g)/2**20),[1,2,4,8,16,32])
  const all=gradeDevice(pc,ladder().reverse())
  assert.deepEqual(all.ratings,ratings('A'))
  assert.deepEqual(all.limits,ratings('complete'))
  assert.equal(compareDevice(all,requirements).status,'recommended')
  assert.equal(compareDevice(gradeDevice(pc,ladder(['F','E','D'])),requirements).status,'minimum')
  assert.equal(compareDevice(gradeDevice(vr,ladder()),requirements).status,'minimum')
})

test('weak CPU and memory remain separate bottlenecks even alongside top graphics',()=>{
  const samples=ladder()
  samples.find(s=>s.resource==='cpu'&&s.grade==='D').cpuMs=series(10)
  samples.find(s=>s.resource==='memory'&&s.grade==='E').framesMs=series(26)
  const score=gradeDevice(pc,samples)
  assert.deepEqual(score.ratings,{cpu:'E',graphics:'A',memory:'F'})
  assert.deepEqual(compareDevice(score,requirements).below,['cpu','memory'])
  assert.equal(compareDevice(score,requirements).status,'below')
  const failedF=gradeDevice(pc,[sample('graphics','F',{gpuMs:series(16)})])
  assert.equal(failedF.ratings.graphics,null)
  assert.deepEqual(compareDevice(failedF,requirements).below,['graphics'])
  assert.deepEqual(compareDevice(failedF,requirements).unverified,['cpu','memory'])
})

test('capped, missing and incomplete work limits certainty and never proves higher tiers',()=>{
  const score=gradeDevice(pc,ladder().filter(s=>s.resource!=='memory'||s.grade==='F'))
  assert.equal(score.ratings.memory,'F')
  assert.equal(score.limits.memory,'unverified')
  const result=compareDevice(score,requirements)
  assert.equal(result.status,'unverified')
  assert.deepEqual(result.unverified,['memory'])
  assert.deepEqual(result.below,[])
  const gap=gradeDevice(pc,ladder().filter(s=>s.grade!=='E'))
  assert.deepEqual(gap.ratings,ratings('F'))
  assert.deepEqual(gradeDevice(pc,[]).ratings,ratings(null))
  for(const patch of [{bytes:1},{bytes:undefined},{framesMs:series(30,29)},
    {framesMs:series(0)},{framesMs:series(-1)},{framesMs:Array(30)},{framesMs:series(NaN)}])
    assert.equal(assessDeviceSample(pc,sample('memory','F',patch)),'unverified')
  assert.equal(assessDeviceSample(pc,sample('cpu','F',{cpuMs:undefined})),'unverified')
  assert.equal(assessDeviceSample(pc,sample('graphics','F',{gpuMs:undefined})),'pass')
  assert.equal(assessDeviceSample(pc,sample('graphics','F',{gpuMs:series(Infinity)})),'unverified')
})

test('nearest-rank deadlines use the profile cadence and allow exact cutoffs',()=>{
  const hz=50,p={...pc,hz}
  const boundary=[...series(23,95),...series(30,4),100]
  const at=(framesMs,cpuMs=series(10))=>assessDeviceSample(p,sample('cpu','F',{framesMs,cpuMs}))
  assert.equal(at(boundary),'pass')
  assert.equal(at([...series(23,94),...series(24,6)]),'fail')
  assert.equal(at([...series(20,98),31,31]),'fail')
  assert.equal(at(boundary,series(10.01)),'fail')
  assert.equal(assessDeviceSample(p,sample('graphics','F',{gpuMs:series(18)})),'pass')
  assert.equal(assessDeviceSample(p,sample('graphics','F',{gpuMs:series(18.01)})),'fail')
  assert.equal(assessDeviceSample(pc,sample('graphics','F',{framesMs:series(17)})),'pass')
  assert.equal(assessDeviceSample(vr,sample('graphics','F',{framesMs:series(17)})),'fail')
})

test('a score never transfers between modes, backends, sizes or refresh rates',()=>{
  for(const change of [{mode:'vr'},{backend:'webgpu'},{hz:59.94},{width:1280},{height:720}]){
    const report=compareDevice(gradeDevice({...pc,...change},ladder()),requirements)
    assert.equal(report.status,'unverified')
    assert.deepEqual(report.unverified,deviceResources)
    assert.equal(report.minimum,undefined)
  }
})

test('invalid profiles, malformed game tags and duplicate observations fail validation',()=>{
  for(const change of [{mode:'console'},{mode:'vr',backend:'webgpu'},{width:0},{height:1.2},
    {backend:'cpu'},{hz:NaN},{hz:0},{hz:Infinity},{hz:'60'}])
    assert.throws(()=>gradeDevice({...pc,...change},[]),RangeError)
  const e=requirements.profiles[0]
  for(const profiles of [[],[e,e],[{...e,minimum:{}}],[{...e,recommended:ratings('E')}],
    [{...e,minimum:ratings('S')}],[{...e,profile:{...pc,width:-1}}],[null]])
    assert.throws(()=>validateDeviceRequirements({version:1,profiles}),RangeError)
  assert.throws(()=>validateDeviceRequirements({...requirements,version:2}),RangeError)
  assert.throws(()=>gradeDevice(pc,[sample('cpu'),sample('cpu')]),RangeError)
  assert.throws(()=>gradeDevice(pc,[sample('other')]),RangeError)
  assert.throws(()=>deviceMemoryBytes('S'),RangeError)
})

test('published JSON tags round trip and comparison checks evidence instead of trusting edited grades',()=>{
  const samples=ladder(['F'])
  const score=gradeDevice(pc,samples)
  samples[0].cpuMs[0]=1000
  assert.equal(score.samples[0].cpuMs[0],1)
  const copy=validateDeviceRequirements(JSON.parse(JSON.stringify(requirements)))
  assert.deepEqual(copy,requirements)
  assert.equal(compareDevice({...score,ratings:ratings('A')},copy).status,'unverified')
  assert.throws(()=>compareDevice({...score,version:0},copy),RangeError)
})

test('derive game requirements conservatively from measured workload and a matching calibration',()=>{
  const score=gradeDevice(pc,ladder())
  const demand={profile:pc,framesMs:series(16),cpuMs:series(2.1),gpuMs:series(4),bytes:8*2**20+1}
  assert.deepEqual(deriveDeviceRatings(score,demand),{cpu:'D',graphics:'E',memory:'B'})
  const noisy=ladder()
  noisy[0].cpuMs=series(5)
  assert.equal(deriveDeviceRatings(gradeDevice(pc,noisy),demand).cpu,'D')
  for(const patch of [{profile:vr},{framesMs:series(32)},{bytes:33*2**20},{bytes:0},
    {cpuMs:series(7)},{gpuMs:undefined},{gpuMs:series(3,29)}])
    assert.throws(()=>deriveDeviceRatings(score,{...demand,...patch}),RangeError)
  const noTimer=ladder().map(s=>({...s,gpuMs:undefined}))
  assert.throws(()=>deriveDeviceRatings(gradeDevice(pc,noTimer),demand),/graphics/)
})
