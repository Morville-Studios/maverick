import test from 'node:test'
import assert from 'node:assert/strict'
import {comparePairs} from './matched12.mjs'
import {passesLaunchOrder} from './launch-gate12.mjs'
import {readFileSync} from 'node:fs'

test('FIX12-02 rejects either warm regression and separates camera return from startup',()=>{
  const base={cold:100,warm:16,pooled:15,transition:50}
  const faster={...base,cold:95}
  assert(passesLaunchOrder(base,faster))
  for(const override of [{cold:95.1},{warm:16.1},{pooled:15.1},{warm:0},{pooled:NaN}])
    assert(!passesLaunchOrder(base,{...faster,...override}))
  assert(!passesLaunchOrder(base,faster,true))
  assert(passesLaunchOrder(base,{...base,transition:49},true))
  const read=file=>JSON.parse(readFileSync(new URL('../../docs/benchmarks/'+file,import.meta.url)))
  const startup=read('shadow-preparation12.json')
  const batches=read('accessory-trial12.json')
  const lifetime=read('lifetime12.json')
  const dual=read('dual12.json')
  const installed=read('packed-character12.json')
  for(const [file,arm] of [[lifetime,'lifetime-d'],[dual,'dual-d'],[dual,'uniform-d'],[dual,'looks-d'],[installed,'integrated-f']]){
    assert.deepEqual(file.hashes,startup.hashes)
    const series=file[arm]
    assert.deepEqual(series.summary.map(s=>s.reverse),[false,true])
    assert.equal(series.times.length,20)
    for(const row of series.times){
      const entry=Object.fromEntries(file.columns.map((key,i)=>[key,row[i]]))
      const trial=entry.name.endsWith('-'+series.plan.arms[1])
      assert(entry.durationMs>=60000)
      if(file===installed)assert.equal(entry.linksBeforeFirstDraw,trial?36:16)
      else assert.equal(entry.heldMaterials,trial?14:0)
      assert.equal(entry.resumeLinks,trial?0:14)
      assert.equal(entry.resumedPrograms,37)
      assert.equal(entry.hiddenDraws,355)
    }
    for(const {control,candidate,pass} of series.summary)
      assert.equal(pass,passesLaunchOrder(control,candidate)&&passesLaunchOrder(control,candidate,true))
    if(arm==='looks-d'||file===installed)assert(series.summary.every(s=>s.pass))
  }
  const combined=read('retained-parts12.json')['parts-lifetime']
  assert.deepEqual(combined.summary.map(s=>s.reverse),[false,true])
  for(const {control,candidate,reverse,pass} of combined.summary){
    assert.equal(pass,passesLaunchOrder(control,candidate)&&passesLaunchOrder(control,candidate,true))
    for(const trial of [false,true]){
      const arm=combined.runs.filter(r=>r.reverse===reverse&&r.trial===trial)
      assert.equal(arm.length,5)
      const result=trial?candidate:control
      assert.equal(result.cold,Math.max(...arm.map(r=>r.interactiveMs)))
      assert.equal(result.warm,Math.max(...arm.map(r=>r.warm95)))
      assert.equal(result.transition,Math.max(...arm.map(r=>r.transitionMs)))
      assert(arm.every(r=>r.durationMs>=60000&&r.resumeLinks===(trial?0:14)&&r.draws===(trial?275:355)))
    }
  }
  for(const series of [startup['shadow-only-d'],startup['matched-depth-d'],startup['matched-depth-quiet'],
    read('camera-return12.json'),batches['parts-isolate'],batches['parts-sequence']]){
    assert.deepEqual(series.summary.map(s=>s.reverse),[false,true])
    for(const s of series.summary){
      const pass=passesLaunchOrder(s.control,s.candidate,series.plan.arms?.[1]==='handoff')
      assert.equal(pass&&(!series.plan.combination||s.candidate.transition<=s.control.transition),s.pass)
    }
  }
})

test('regression controls, reversed order, fixture mismatch, quality drift and interrupted arms',()=>{
  const runs=[...'ABBAABBAAB'].map(arm=>({arm,archive:arm,fixture:'1',renderer:'GPU',backend:'webgl2',
    case:'starter',browser:'Edge',width:640,height:360,warmTicks:600,rawSha256:'fixture',durationMs:60000,
    probes:['a','b','c','d'],metrics:{frameMs:{p95:arm==='B'?20:16,p99:25}}}))
  const m=comparePairs(runs).results
  assert.equal(m.frameMs_p95.regressed,true)
  assert.equal(m.frameMs_p95.medianSavedPercent,-25)
  assert.equal(m.frameMs_p99.regressed,false)
  assert.equal(m.gpuMs_p95,null)
  for(const change of [{width:320},{fixture:'2'},{durationMs:59999},{probes:['a','b','x','d']},{arm:'A'},{archive:'other'}])
    assert.throws(()=>comparePairs([...runs.slice(0,-1),{...runs.at(-1),...change}]))
  assert.throws(()=>comparePairs(runs.slice(0,8)))
  const table=runs.map(r=>({...r,case:'table',width:1920,height:1080,metrics:{frameMs:{p95:16.67,p99:25}}}))
  assert.equal(comparePairs(table).profile,'table')
  for(const over of [{p95:16.68},{p99:25.01}]){
    const changed=structuredClone(table)
    Object.assign(changed[1].metrics.frameMs,over)
    assert.throws(()=>comparePairs(changed),/delivery missed/)
  }
})
