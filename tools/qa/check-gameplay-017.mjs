// Evaluate raw device traces, never averages of independent percentiles.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=file=>JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))
const args=process.argv.slice(2)
assert.ok(args.length>=3,'Pass at least three --gameplay JSON outputs')
const {integrity}=read('.artifacts/npm/release.json').packages[0]
const reports=args.map(read)
const first=reports[0]
const samples=[]
for(const report of reports){
  assert.equal(report.integrity,integrity)
  for(const key of ['cpu','renderer','uncapped','fixtures'])assert.deepEqual(report[key],first[key],key)
  assert.equal(report.software,false)
  assert.deepEqual([report.width,report.height,report.stats.full,report.stats.reduced],[1920,1080,50,150])
  const [cpu,gpu]=report.comparisons
  assert.equal(gpu.tag,'crowd200')
  assert.equal(gpu.delta.changed,0,'CPU and GPU poses differ')
  assert.ok(gpu.uploadBytes<cpu.uploadBytes)
  const {frames}=read(report.trace.location)
  assert.ok(frames.length>=300)
  for(const [i,row] of frames.entries()){
    assert.equal(row.tick,i)
    assert.equal(row.render.revision,i)
    assert.equal(row.render.status,'ready')
    assert.ok(row.render.draws>=300&&row.render.triangles>=700000,'Missing detailed actors')
    assert.ok(Number.isFinite(row.intervalMs)&&row.intervalMs>0)
    samples.push(row)
  }
}
const stats=values=>{
  values.sort((a,b)=>a-b)
  return [.5,.95,.99,1].map(p=>values[Math.ceil(p*values.length)-1]??null)
}
const frames=stats(samples.map(s=>s.intervalMs))
const gpu=samples.flatMap(s=>s.render.gpuMs===null?[]:[s.render.gpuMs])
console.log(JSON.stringify({renderer:first.renderer,uncapped:first.uncapped,frames:samples.length,
  intervals:frames,cpu:stats(samples.map(s=>s.render.submitMs)),gpu:stats(gpu),gpuCoverage:gpu.length,
  missed:samples.filter(s=>s.intervalMs>16.67).length}))
assert.ok(frames[1]<=16.67,'Gameplay frame budget exceeded')
