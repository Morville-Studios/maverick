// Run in isolation on the reference GPU after installing the candidate archive.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {validateCrowdSeries} from './crowd-series018.mjs'
const dir=process.env.MAVERICK_MEASUREMENT_DIR??'.artifacts/single-pass018'
mkdirSync(dir,{recursive:true})
const baseline=readFileSync('docs/benchmarks/expanded-017.csv','utf8').trim().split(/\r?\n/).slice(1)
  .map(row=>row.split(',')).filter(row=>row[0]==='0.17.0')
assert.equal(baseline.length,24)
const {integrity}=JSON.parse(readFileSync('.artifacts/npm/release.json')).packages[0]
const rows=[]
const failures=[]
for(const shared of [false,true]){
  const materials=shared?'shared':'isolated'
  const samples=new Map()
  for(let trial=0;trial<3;trial++){
    const output=execFileSync(process.execPath,['tools/qa/browser-production-scale.mjs','--pacing-only',
      '--include-repeated','--batch-skins',...shared?['--shared-materials']:[]],
      {encoding:'utf8',maxBuffer:32*1024*1024,windowsHide:true})
    writeFileSync(join(dir,materials+trial+'.json'),output)
    const report=JSON.parse(output)
    assert.equal(report.integrity,integrity)
    assert.equal(report.detail,'full')
    assert.deepEqual([report.width,report.height],[1920,1080])
    assert.match(report.cpu,/AMD Ryzen 7 5700G/)
    // The reference PC also has a discrete GPU. A CPU match alone is insufficient.
    assert.match(report.renderer,/AMD Radeon.*0x0*1638\b/i,'P16 requires the integrated Radeon')
    assert.equal(report.idle.length,60)
    assert.ok(report.released&&!report.software&&report.sharing===shared&&report.batchActorSkins)
    validateCrowdSeries(report.crowds)
    for(const row of report.crowds){
      const group=row.single?'repeated':'mixed'
      const expected=baseline.find(b=>b[1]===materials&&b[2]===group&&Number(b[3])===row.count)
      assert.ok(expected)
      if(row.sha256!==expected.at(-1))failures.push([materials,trial,group,row.count,'image'])
      assert.equal(row.triangles,Number(expected[14]))
      if(row.count!==200)continue
      if(!samples.has(group))samples.set(group,{frames:[],cpu:[],gpu:[],draws:row.draws})
      samples.get(group).gpu.push(...row.raw.history.flatMap(s=>s.gpuMs===null?[]:[s.gpuMs]))
      samples.get(group).frames.push(...row.raw.intervals)
      samples.get(group).cpu.push(...row.raw.cpu)
      console.log(materials,trial,group,row.paced.callbackMs.p95,row.paced.submitMs.p95,row.draws)
    }
  }
  const percentile=(arr,p)=>arr.sort((a,b)=>a-b)[Math.ceil(arr.length*p)-1]
  for(const [group,{frames,cpu,gpu,draws}] of samples){
    assert.equal(frames.length,900)
    const p95=percentile(frames,.95),p99=percentile(frames,.99)
    rows.push({materials,group,draws,p50:percentile(frames,.5),p95,p99,max:Math.max(...frames),
      missed:frames.filter(t=>t>16.67).length,cpu95:percentile(cpu,.95),
      gpuSamples:gpu.length,gpu95:gpu.length>=.95*frames.length?percentile(gpu,.95):null})
    if(p95>16.67||p99>25)failures.push([materials,group,'time'])
  }
}
assert.equal(rows.length,4)
writeFileSync(join(dir,'report.json'),JSON.stringify({integrity,rows,failures},null,2))
console.table(rows)
assert.deepEqual(failures,[])
