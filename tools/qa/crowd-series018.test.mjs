import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validateCrowdSeries} from './crowd-series018.mjs'

const crowds=[true,false].flatMap(single=>[200,100,50,12,2,1].map(count=>{
  const triangles=single?11355200:10794800
  const history=Array.from({length:300},(_,i)=>({
    status:'ready',revision:i+60,stale:false,triangles,draws:424,gpuMs:i?10:null
  }))
  return {single,count,triangles,draws:424,paced:{warmup:60,frames:300},
    raw:{history,cpu:Array(300).fill(5),intervals:Array(300).fill(16)}}
}))

test('accepts complete series in either order with unavailable GPU samples',()=>validateCrowdSeries(crowds))
for(const [name,modify] of Object.entries({
  duplicate:r=>r[1]=r[2],
  missing:r=>r.pop(),
  stale:r=>r[0].raw.history[77].stale=true,
  skipped:r=>r[0].raw.history[58].revision++,
  partial:r=>r[0].raw.history[101].triangles--,
  duration:r=>r[0].raw.intervals[299]=null,
  truncated:r=>r[0].raw.cpu.pop(),
  gpu:r=>r[0].raw.history[3].gpuMs=-1,
})){
  test('rejects invalid full-detail evidence for '+name,()=>{
    const rows=structuredClone(crowds)
    modify(rows)
    assert.throws(()=>validateCrowdSeries(rows),assert.AssertionError)
  })
}

test('G051 archive matches all reference images and pooled P16 frame budgets',async()=>{
  const {readFileSync}=await import('node:fs')
  const read=file=>readFileSync(new URL('../../docs/benchmarks/'+file,import.meta.url),'utf8')
  const data=JSON.parse(read('g051-shape-018.json'))
  const reference=read('expanded-017.csv').trim().split(/\r?\n/).map(r=>r.split(',')).filter(r=>r[0]==='0.17.0')
  assert.equal(reference.length,24)
  assert.deepEqual(data.failures,[])
  assert.equal(data.samples.length,6)
  assert.equal(data.rows.length,4)
  for(const mode of ['isolated','shared']){
    const runs=data.samples.filter(r=>r.mode===mode)
    assert.deepEqual(runs.map(r=>r.launch),[0,1,2])
    for(const run of runs){
      assert.equal(run.integrity,data.integrity)
      assert.equal(run.hashes.length,12)
      for(const [,materials,cast,n,...rest] of reference)if(materials===mode){
        assert.equal(run.hashes.find(([group,count])=>group===cast&&count===+n)?.[2],rest.at(-1))
      }
    }
    for(const cast of ['mixed','repeated']){
      const row=data.rows.find(r=>r.materials===mode&&r.group===cast)
      const frames=runs.flatMap(run=>{
        const sample=run.samples.find(s=>s.cast===cast)
        assert.equal(sample.draws,cast==='mixed'?106:53)
        assert.equal(sample.triangles,cast==='mixed'?10794800:11355200)
        assert.equal(sample.intervals.length,300)
        assert.ok(sample.intervals.every(t=>Number.isFinite(t)&&t>0))
        return sample.intervals
      }).sort((a,b)=>a-b)
      assert.equal(row.p95,frames[854])
      assert.equal(row.p99,frames[890])
      assert.equal(row.missed,frames.filter(t=>t>16.67).length)
      assert.ok(row.p95<=16.67&&row.p99<=25)
    }
  }
})
