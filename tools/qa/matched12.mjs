import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readSteady} from './steady12-summary.mjs'

const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)]
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const order=i=>i%2?['B','A']:['A','B']
export function comparePairs(runs){
  assert.equal(runs.length,10,'Expected five pairs')
  const initial=runs[0]
  const identity=['case','fixture','browser','renderer','backend','width','height','warmTicks']
  assert(initial.fixture&&initial.renderer&&initial.warmTicks===600)
  assert.equal(initial.probes.length,4)
  const arms={}
  for(const [i,r] of runs.entries()){
    assert.equal(r.arm,order(Math.floor(i/2))[i%2],'Wrong launch order')
    assert(r.durationMs>=60000&&r.rawSha256&&r.archive)
    for(const key of identity)assert.equal(r[key],initial[key],'Mismatched '+key)
    assert.deepEqual(r.probes,initial.probes,'Image mismatch')
    arms[r.arm]??=r.archive
    assert.equal(r.archive,arms[r.arm],'Changed archive')
  }
  const results={}
  for(const field of ['frameMs','workMs','updateMs','gpuMs']){
    for(const q of ['p50','p95','p99']){
      const pairs=[]
      for(let i=0;i<10;i+=2){
        const [a,b]=runs[i].arm==='A'?[runs[i],runs[i+1]]:[runs[i+1],runs[i]]
        const control=a.metrics[field]?.[q],candidate=b.metrics[field]?.[q]
        if(!Number.isFinite(control)||!Number.isFinite(candidate)||control<=0||candidate<0)continue
        pairs.push({control,candidate,savedPercent:100*(control-candidate)/control})
      }
      const values=pairs.map(p=>p.savedPercent)
      results[field+'_'+q]=pairs.length!==5?null:{pairs,medianSavedPercent:median(values),
        min:Math.min(...values),max:Math.max(...values),regressed:values.every(v=>v<0)}
    }
  }
  assert(results.frameMs_p95&&results.frameMs_p99,'Missing frame measurements')
  if(initial.case==='table'){
    assert(initial.width===1920&&initial.height===1080&&initial.backend==='webgl2','Unexpected tabletop profile')
    for(const row of runs.filter(r=>r.arm==='B')){
      const {p95,p99}=row.metrics.frameMs
      assert(p95<=16.67&&p99<=25,`Tabletop delivery missed at ${p95}/${p99} ms`)
    }
  }
  return {arms,profile:initial.case,results}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, ,planFile,out]=process.argv
  const plan=JSON.parse(readFileSync(planFile,'utf8'))
  assert(plan.hypothesis&&plan.threshold&&plan.metric&&plan.environment&&plan.rollback)
  assert(['starter','characters','table'].includes(plan.profile))
  if(plan.profile==='table')assert.equal(plan.scene,sha('packages/render3d/test/table-fixture12.mjs'))
  const fixture=sha('packages/render3d/test/render-steady12.mjs')
  assert.equal(fixture,plan.fixture)
  mkdirSync(out)
  writeFileSync(join(out,'plan.json'),JSON.stringify(plan,null,2))
  const runs=[]
  for(let i=0;i<5;i++)for(const arm of order(i)){
    const directory=join(out,i+'-'+arm)
    mkdirSync(directory)
    const {dist,archive,digest}=plan[arm]
    assert.equal(sha(archive),digest)
    assert.equal(sha('packages/render3d/test/render-steady12.mjs'),fixture)
    const args=['packages/render3d/test/browser.mjs','--render-suite=steady12']
    if(plan.profile==='characters')args.push('--characters')
    if(plan.profile==='table'){
      assert.equal(plan.scene,sha('packages/render3d/test/table-fixture12.mjs'))
      args.push('--table')
    }
    const processRun=spawnSync(process.execPath,args,{windowsHide:true,encoding:'utf8',maxBuffer:32*1024*1024,
      env:{...process.env,MAVERICK_RENDERER_DIST:resolve(dist),MAVERICK_TEST_GPU:'hardware'}})
    writeFileSync(join(directory,plan.profile+'.json'),processRun.stdout??'')
    writeFileSync(join(directory,'errors.log'),processRun.stderr??String(processRun.error??''))
    assert.equal(processRun.status,0,'Interrupted '+directory)
    runs.push({...readSteady(directory,plan.profile),fixture,arm,archive:digest})
    writeFileSync(join(out,'runs.json'),JSON.stringify(runs,null,2))
  }
  writeFileSync(join(out,'comparison.json'),JSON.stringify(comparePairs(runs),null,2))
}
