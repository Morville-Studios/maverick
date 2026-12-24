// Aggregate actual samples across three runs, without averaging percentiles.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
const dir=resolve(process.env.MAVERICK_MEASUREMENT_DIR??'.artifacts/m149/perf')
const read=file=>JSON.parse(readFileSync(resolve(dir,file+'.json'),'utf8').replace(/^\uFEFF/,''))
function metric(samples,p=.5){
  assert.ok(samples.length&&samples.every(Number.isFinite))
  return [...samples].sort((a,b)=>a-b)[Math.ceil(samples.length*p)-1].toFixed(2)
}
const images=new Map()
console.log('version,materials,assets,actors,frames,p50_ms,p95_ms,p99_ms,max_ms,above_60hz,submit_p50_ms,submit_p95_ms,readback_wait_p95_ms,draws,triangles,programs,geometry_bytes,texture_rgba8_bytes,gpu_n,gpu_p50_ms,gpu_p95_ms,palette_upload_bytes,sha256')
for(const prefix of ['ref-','']){
  const runs=Array.from({length:6},(_,i)=>read(prefix+'pacing-'+i))
  for(const sharing of [false,true]){
    const matching=runs.filter(r=>r.sharing===sharing)
    assert.equal(matching.length,3)
    const {version,integrity}=matching[0]
    for(const run of matching)assert.ok(run.integrity===integrity&&run.released&&run.crowds.length===12)
    const profiles=Array.from({length:3},(_,i)=>read(prefix+'timer-'+Number(sharing)+'-'+i))
    for(const run of profiles)assert.ok(run.integrity===integrity&&run.released&&run.sharing===sharing)
    for(const first of matching[0].crowds){
      const {count,single,draws,triangles,geometryBytes,textureBytesRGBA8,sha256}=first
      const select=run=>run.crowds.find(c=>c.count===count&&c.single===single)
      const cells=matching.map(select)
      const key=count+'-'+single
      if(!images.has(key))images.set(key,sha256)
      for(const c of cells)assert.ok(c.sha256===images.get(key)&&c.draws===draws&&c.triangles===triangles)
      const intervals=cells.flatMap(c=>c.raw.intervals)
      const cpu=cells.flatMap(c=>c.raw.cpu)
      const waits=cells.flatMap(c=>c.raw.waits)
      const rows=profiles.flatMap(r=>select(r)?.rows??[])
      if([1,12,50,200].includes(count))assert.equal(rows.length,30)
      for(const row of rows)assert.ok(row.draws===draws&&row.triangles===triangles)
      const gpu=rows.flatMap(r=>r.gpuMs===null?[]:[r.gpuMs])
      console.log([version,sharing?'shared':'isolated',single?'repeated':'mixed',count,
        intervals.length,...[.5,.95,.99,1].map(p=>metric(intervals,p)),intervals.filter(t=>t>1000/60).length,
        metric(cpu),metric(cpu,.95),metric(waits,.95),draws,triangles,first.raw.history.at(-1).programs,
        geometryBytes,textureBytesRGBA8,gpu.length,gpu.length?metric(gpu):'',gpu.length?metric(gpu,.95):'',
        rows.length?metric(rows.map(r=>r.bytes)):'',sha256].join(','))
    }
  }
}
