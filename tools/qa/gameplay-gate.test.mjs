import test from 'node:test'
import assert from 'node:assert/strict'
import {checkedFrames,checkIntervals} from './gameplay-gate.mjs'

test('P14 rejects independent failures with an unchanged control',()=>{
  const control={report:{integrity:'candidate',width:1920,height:1080,stats:{full:50,reduced:150},
    comparisons:[{}, {delta:{changed:0}}]},
    trace:{integrity:'candidate',profile:{device:'test',workload:'12 GLBs + 200 animated LOD actors'},
      dropped:0,retained:{bytes:0,live:[]},frames:Array.from({length:300},(_,tick)=>({tick,intervalMs:10,
        render:{revision:tick,status:'ready',draws:300,triangles:700000}}))}}
  function run({report,trace}){return checkIntervals(checkedFrames(report,trace,'candidate','test'),10)}
  assert.equal(run(control),10)
  for(const [inject,expected] of [
    [c=>delete c.trace,/Missing trace/],
    [c=>c.trace.integrity='previous',/archive/],
    [c=>c.trace.frames[8].render.triangles=1,/Missing detailed actors/],
    [c=>c.report.width=1280,/Quality downgrade/],
    [c=>c.trace.frames.forEach(f=>f.intervalMs=11.1),/regression/],
    [c=>c.trace.retained.bytes=4096,/Retained/],
    [c=>c.trace.frames.forEach(f=>f.intervalMs=17),/budget/],
    [c=>c.trace.profile.device='other',/device/],
    [c=>c.report.comparisons[1].delta.changed=1,/Image mismatch/]
  ]){
    const copy=structuredClone(control)
    inject(copy)
    assert.throws(()=>run(copy),expected)
  }
})
