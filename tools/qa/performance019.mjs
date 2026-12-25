// Sequential fresh browser profiles. Supply two installed package directories.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const candidate=JSON.parse(readFileSync(new URL('../../package.json',import.meta.url),'utf8')).version
const packages=process.argv.slice(2)
assert.equal(packages.length,2,'Expected 0.18.1 and candidate installed package paths')
for(const [i,path] of packages.entries()){
  const pkg=JSON.parse(readFileSync(resolve(path,'package.json'),'utf8'))
  assert.equal(pkg.name,'@morvillestudios/maverick')
  assert.equal(pkg.version,['0.18.1',candidate][i])
}
function run(index,suite,...flags){
  const env={...process.env,MAVERICK_TEST_GPU:'hardware',
    MAVERICK_RENDERER_DIST:resolve(packages[index],'dist/render3d')}
  const output=execFileSync(process.execPath,['packages/render3d/test/browser.mjs',
    '--render-suite='+suite,...flags],{env,encoding:'utf8',windowsHide:true})
  return JSON.parse(output.trim().split('\n').at(-1))
}

const report={startup:[],orders:[0,1,1,0,0,1],failures:[]}
const requireResult=(pass,description)=>{if(!pass)report.failures.push(description)}
for(const shadows of [true,false]){
  const samples=[[],[]]
  for(const index of report.orders){
    const sample=run(index,'independent19',...index?[]:['--baseline018'],...shadows?['--shadows']:[])
    assert.equal(sample.baseline,!index)
    assert.equal(sample.shadows,shadows)
    samples[index].push(sample)
    requireResult(sample.hash===samples[0][0].hash&&sample.max===0,'actor image mismatch')
  }
  const summary=samples.map(group=>Object.fromEntries(['cold','warm'].map(stage=>{
    const times=group.map(s=>s.isolated[stage].totalMs).sort((a,b)=>a-b)
    return [stage,{median:times[1],p95:times[2]}]
  })))
  for(const stage of ['cold','warm'])for(const metric of ['median','p95'])
    requireResult(summary[1][stage][metric]<summary[0][stage][metric],
      [shadows?'shadowed':'unshadowed',stage,metric].join(' '))
  report.startup.push({shadows,summary,samples})
}
report.batch=run(1,'batch-order19')
assert.deepEqual(report.batch.orders.map(pair=>pair.order),[[0,1],[1,0]])
for(const {order,isolated,batched} of report.batch.orders){
  requireResult(isolated.queries>0&&batched.queries>0&&batched.batches.submissions>0,'missing batch observations')
  for(const metric of ['cpu','gpu'])
    requireResult(batched[metric]>0&&batched[metric]<isolated[metric],metric+' order '+order)
}
report.table=run(1,'table-bounce')
const {intervals,timingPassed}=report.table
requireResult(timingPassed&&intervals.n===120&&intervals.p95<=16.67&&intervals.p99<=25,'1080p frame intervals')
// Exact replay on the reference workstation. For another GPU keep the
// cross-backend pixel tolerances and review any driver-specific differences.
const recorded=JSON.parse(readFileSync('docs/benchmarks/candidate-019.json','utf8'))
report.transitions=run(1,'transition19')
requireResult(report.transitions.length===recorded.transitions.length&&
  report.transitions.every(({t,hash},i)=>t===recorded.transitions[i].t&&hash===recorded.transitions[i].hash),
  'Celia reflection sequence')
console.log(JSON.stringify(report,null,2))
if(report.failures.length)process.exitCode=1
