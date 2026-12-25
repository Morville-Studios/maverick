import assert from 'node:assert/strict'

// A pooled duration is meaningful only if each launch exercises both casts
// and each interval belongs to a fresh, complete full-detail frame.
export function validateCrowdSeries(crowds){
  const pending=new Set([false,true].flatMap(single=>[1,2,12,50,100,200].map(n=>single+'/'+n)))
  for(const {single,count,draws,triangles,raw,paced} of crowds){
    assert.equal(typeof single,'boolean')
    assert.ok(Number.isInteger(count)&&pending.delete(single+'/'+count),'Duplicate or unknown crowd')
    if(count!==200)continue
    assert.equal(paced.warmup,60)
    assert.equal(paced.frames,300)
    assert.ok(Number.isInteger(draws)&&draws>0)
    assert.equal(triangles,single?11355200:10794800)
    for(const series of [raw.intervals,raw.cpu,raw.history])assert.equal(series.length,300)
    for(let i=0;i<300;i++){
      const frame=raw.history[i]
      assert.ok(Number.isFinite(raw.intervals[i])&&raw.intervals[i]>0,'Invalid interval')
      assert.ok(Number.isFinite(raw.cpu[i])&&raw.cpu[i]>=0,'Invalid submission time')
      assert.ok(frame.gpuMs===null||Number.isFinite(frame.gpuMs)&&frame.gpuMs>=0,'Invalid GPU time')
      assert.equal(frame.status,'ready')
      assert.equal(frame.stale,false)
      assert.equal(frame.revision,i+60)
      assert.equal(frame.draws,draws)
      assert.equal(frame.triangles,triangles)
    }
  }
  assert.equal(pending.size,0,'Missing crowd')
}
