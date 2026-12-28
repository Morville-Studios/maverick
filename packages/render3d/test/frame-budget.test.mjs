import test from 'node:test'
import assert from 'node:assert/strict'
import {inspectFrame} from '../dist/analysis.js'
import {PreviewQuality3D} from '../dist/quality.js'

test('600 frame budgets at each cadence, nested and overlapping work',()=>{
  for(const hz of [60,72]){
    const limit=hz===60?16.67:13.89
    for(let i=0;i<600;i++){
      const over=i%7===0
      const f=inspectFrame({hz,intervalMs:limit+(over?.01:0),gpuMs:11,
        spans:[['simulation',0,9],['animation',3,7],['ai',4,5],['background',8,10],['submission',10,11]]
          .map(([stage,start,end])=>({stage,start,end}))})
      assert.equal(f.budgetMs,limit)
      assert.equal(f.overrun,over)
      assert.deepEqual(f.cpu,{simulation:4,animation:3,ai:1,submission:1,background:2})
      assert.equal(f.cpuMs,11)
      assert.equal(f.gpuMs,11)
      assert.equal(f.cause,'unknown')
    }
  }
})
test('diagnosis cites measured evidence and does not infer GPU work',()=>{
  const base={hz:60,intervalMs:22}
  const causes={cpu:{spans:[{stage:'ai',start:5,end:24}]},gpu:{gpuMs:19},
    asset:{assetWaitMs:19},synchronization:{synchronizationMs:19},memory:{residentBytes:19,budgetBytes:18}}
  for(const [cause,values] of Object.entries(causes)){
    const f=inspectFrame({...base,...values})
    assert.equal(f.cause,cause)
    assert.equal(f.evidence[0].measured,19)
  }
  assert.equal(inspectFrame(base).gpuMs,null)
  assert.equal(inspectFrame({...base,...causes.cpu,...causes.gpu}).cause,'mixed')
  assert.throws(()=>inspectFrame({...base,gpuMs:-1}))
})
test('three pressure and recovery cycles retain the explicit floor and manual settings',()=>{
  const auto=new PreviewQuality3D({mode:'auto',minimum:'balanced',overrides:{scale:1}})
  const manual=new PreviewQuality3D({mode:'quality'})
  const initial=manual.settings
  let ticks=0
  function feed(count,ms){
    const changes=[]
    for(let i=1;i<=count;i++){
      ticks++
      if(auto.observe(ms))changes.push(i)
      assert.equal(auto.settings.scale,1)
      assert.equal(manual.observe(ms),false)
    }
    return changes
  }
  for(let cycle=0;cycle<3;cycle++){
    assert.deepEqual(feed(150,16),[])
    assert.deepEqual(feed(120,20),[12])
    assert.equal(auto.settings.reason,'floor-miss')
    assert.equal(auto.settings.level,'balanced')
    assert.deepEqual(feed(100,14),[90])
    assert.equal(auto.settings.level,'quality')
  }
  assert.equal(ticks,1110)
  assert.deepEqual(manual.settings,initial)
})
