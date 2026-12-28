import test from 'node:test'
import assert from 'node:assert/strict'
import {gradeDevice,deviceGrades,deviceMemoryBytes,deviceResources} from '../dist/device-score.js'
import {checkGameDevice,PresetSession} from '../dist/compatibility.js'
import {deviceConfidence,sustainedDeviceRun,chooseGamePreset,validateGamePresets,calibrationErrors} from '../dist/analysis.js'

const profile={mode:'pc',width:1280,height:720,hz:60,backend:'webgl2'}
const series=ms=>Array(30).fill(ms)
function run(max=5,gpu=true){
  const score=gradeDevice(profile,deviceResources.flatMap(resource=>deviceGrades.slice(0,max+1).map(grade=>({
    resource,grade,framesMs:series(16),cpuMs:series(1),gpuMs:gpu?series(2):undefined,bytes:deviceMemoryBytes(grade)
  }))))
  return {score}
}
const five=Array.from({length:5},()=>run())
test('DS12-04 check only the requirements document before player measurement',async()=>{
  const ratings=g=>({cpu:g,graphics:g,memory:g})
  let tests=0
  const score=run().score
  const measure=async()=>{tests++;return score}
  for(const grade of deviceGrades){
    const fetcher=async url=>{
      assert.equal(url,'requirements.json')
      return Response.json({version:1,profiles:[{profile,minimum:ratings(grade),recommended:ratings('A')}]})
    }
    const result=await checkGameDevice('requirements.json',measure,{fetcher})
    assert.equal(result.status,'recommended')
    assert(result.playAnyway)
    const stop=new AbortController()
    const cancelled=await checkGameDevice('requirements.json',async()=>{stop.abort();return score},{fetcher,signal:stop.signal})
    assert.equal(cancelled.status,'unverified')
    assert(cancelled.playAnyway)
  }
  for(const response of [new Response('',{status:404}),new Response('invalid'),new Response(' '.repeat(65537))]){
    const result=await checkGameDevice('requirements.json',measure,{fetcher:async()=>response})
    assert.equal(result.status,'unverified')
    assert(result.playAnyway)
  }
  assert.equal(tests,6)
  const blocked=gradeDevice(profile,score.samples.map(s=>s.resource==='graphics'||s.grade==='F'?s:{...s,framesMs:series(50)}))
  const fetcher=async()=>Response.json({version:1,profiles:[{profile,minimum:ratings('D')}]})
  const below=await checkGameDevice('requirements.json',async()=>blocked,{fetcher})
  assert.equal(below.status,'below')
  assert.deepEqual(below.below,['cpu','memory'])
  const limited=await checkGameDevice('requirements.json',async()=>run(0).score,{fetcher})
  assert.equal(limited.status,'unverified')
  assert(limited.details.some(s=>s.includes('or higher')))
})
test('stable repeats, spread, hidden, missing timings and incompatible displays',()=>{
  assert.equal(deviceConfidence(profile,five).consistent,true)
  const values=five.slice(0,4)
  assert.equal(deviceConfidence(profile,values).consistent,false)
  for(const row of [run(3),run(5,false),{...run(),interruption:'hidden'}])
    assert.equal(deviceConfidence(profile,[...values,row]).consistent,false)
  const r=deviceConfidence(profile,[...values,run(3)])
  assert.deepEqual(r.resources.cpu,{low:'C',high:'A',samples:840,disagreement:true,incomplete:false})
  assert.throws(()=>deviceConfidence({...profile,mode:'vr'},five))
})
test('nine independent presets including equal resolutions, stale build and rejected partial results',()=>{
  const requirements={version:1,profiles:[{profile,minimum:{cpu:'D',graphics:'D',memory:'D'}}]}
  const presets=['quality','balanced','performance'].flatMap(quality=>['high','medium','low'].map(resolution=>({quality,resolution,requirements})))
  const doc=validateGamePresets(JSON.parse(JSON.stringify({version:1,build:'x',calibration:'1',presets})))
  const player=new PresetSession(doc,1,Date.now()+60000)
  for(const p of presets)for(const run of five)player.record(1,p.quality+'/'+p.resolution,run)
  assert.deepEqual(player.accept(1,'quality/high'),{quality:'quality',resolution:'high'})
  const trace={profile,minutes:Array(15).fill(Array(3750).fill(16)),interruptions:[]}
  assert(player.recordSustained(1,'quality/high',trace).pass)
  assert.throws(()=>player.recordSustained(1,'quality/high',{...trace,profile:{...profile,mode:'vr'}}))
  const saved=JSON.parse(JSON.stringify(player.snapshot(1)))
  const reopened=PresetSession.reopen(doc,1,saved)
  assert.deepEqual(reopened.review(1),player.review(1))
  assert.throws(()=>PresetSession.reopen({...doc,build:'changed'},1,saved))
  assert.throws(()=>PresetSession.reopen(doc,2,saved))
  assert.throws(()=>PresetSession.reopen(doc,1,{...saved,expiresAt:Date.now()-1}))
  trace.minutes[14]=Array(2400).fill(25)
  assert(!reopened.recordSustained(1,'quality/high',trace).pass)
  assert.equal(reopened.review(1).suggestion,'quality/medium')
  assert.equal(player.review(1).suggestion,'quality/high')
  reopened.retest(1,'quality/high')
  for(const run of five)reopened.record(1,'quality/high',run)
  assert.equal(reopened.review(1).suggestion,'quality/high')
  reopened.clear()
  assert.throws(()=>reopened.snapshot(1))
  player.retest(1,'quality/high')
  assert.throws(()=>player.accept(1,'quality/high'))
  assert.equal(player.review(1).suggestion,'quality/medium')
  assert.throws(()=>player.review(2),/Retest/)
  assert.throws(()=>player.review(1),/Retest/)
  assert.throws(()=>new PresetSession(doc,1,Date.now()-1))
  const runs=new Map(presets.map(p=>[p.quality+'/'+p.resolution,five]))
  const session={build:'x',calibration:'1',runs}
  assert.equal(chooseGamePreset(doc,session).suggestion,'quality/high')
  runs.set('quality/high',five.slice(0,2))
  assert.equal(chooseGamePreset(doc,session).suggestion,'quality/medium')
  assert.equal(chooseGamePreset(doc,session).results.length,9)
  assert.throws(()=>chooseGamePreset(doc,{...session,build:'y'}))
  assert.throws(()=>validateGamePresets({...doc,presets:[presets[0],presets[0]]}))
  runs.clear()
  assert.equal(chooseGamePreset(doc,session).suggestion,null)
})
test('incomplete recordings and invalid outcomes cannot qualify a device',()=>{
  const good=Array(3750).fill(16)
  const input={profile,minutes:Array(15).fill(good),interruptions:[]}
  delete input.minutes[7]
  assert.throws(()=>sustainedDeviceRun(input),/Invalid minute/)
  input.minutes[7]=[...good]
  delete input.minutes[7][100]
  input.minutes[7].push(16)
  assert.throws(()=>sustainedDeviceRun(input),/Invalid frame interval/)
  const sparse=[...five]
  delete sparse[2]
  assert.throws(()=>deviceConfidence(profile,sparse),/Missing calibration/)
  for(const value of ['false',0,1,{}]){
    assert.throws(()=>calibrationErrors([{profile,prediction:true,actual:value}]),/Invalid calibration/)
    assert.throws(()=>calibrationErrors([{profile,prediction:value,actual:false}]),/Invalid calibration/)
  }
})
test('simulated 15 minute traces retain transient and late misses and separate XR',()=>{
  const good=Array(3750).fill(16),bad=Array(2400).fill(25)
  const minutes=Array(15).fill(good)
  const input={profile,minutes,interruptions:[]}
  assert(sustainedDeviceRun(input).pass)
  assert(!sustainedDeviceRun({...input,interruptions:['hidden']}).complete)
  minutes[7]=bad
  assert(!sustainedDeviceRun(input).pass)
  minutes[14]=bad
  const r=sustainedDeviceRun(input)
  assert(r.first.pass&&!r.last.pass)
  const matrix=calibrationErrors([[true,true],[true,false],[false,true],[null,true],[false,false]].map(([prediction,actual],i)=>({
    prediction,actual,profile:i===4?{...profile,mode:'vr'}:profile
  })))
  assert.deepEqual(matrix[0],{profile,samples:4,falsePass:1,falseFail:1,unknown:1})
  assert.equal(matrix[1].samples,1)
})
