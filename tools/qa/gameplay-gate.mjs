import assert from 'node:assert/strict'

/** Bind report and trace independently to the expected archive and device. */
export function checkedFrames(report,trace,integrity,device){
  assert.ok(trace?.frames?.length>=300,'Missing trace')
  assert.equal(report.integrity,integrity,'Wrong report archive')
  assert.equal(trace.integrity,integrity,'Wrong trace archive')
  assert.equal(trace.profile.device,device,'Wrong device')
  assert.equal(trace.profile.workload,'12 GLBs + 200 animated LOD actors')
  assert.equal(trace.dropped,0)
  assert.equal(trace.retained.bytes,0,'Retained allocation')
  assert.equal(trace.retained.live.length,0,'Retained leases')
  assert.deepEqual([report.width,report.height,report.stats.full,report.stats.reduced],[1920,1080,50,150],'Quality downgrade')
  assert.equal(report.comparisons[1].delta.changed,0,'Image mismatch')
  for(const [i,row] of trace.frames.entries()){
    assert.equal(row.tick,i)
    assert.equal(row.render.revision,i)
    assert.equal(row.render.status,'ready')
    assert.ok(row.render.draws>=300&&row.render.triangles>=700000,'Missing detailed actors')
    assert.ok(Number.isFinite(row.intervalMs)&&row.intervalMs>0)
  }
  return trace.frames
}
export function checkIntervals(samples,referenceP95){
  const sorted=samples.map(s=>s.intervalMs).sort((a,b)=>a-b)
  const p95=sorted[Math.ceil(sorted.length*.95)-1]
  assert.ok(p95<=16.67,'Gameplay frame budget exceeded')
  assert.ok(p95<=referenceP95*1.10,'Frame regression over 10%')
  return p95
}
