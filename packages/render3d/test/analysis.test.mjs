import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,MeshBasicMaterial,BoxGeometry,SkinnedMesh} from 'three'
import {auditGame,benchmarkGame,checkGameLimits,compareGameReports,inspectScenery3D,validateGameReport} from '../dist/analysis.js'
import {batchScenery3D} from '../dist/static-batches.js'
import {draftGameRequirements,compareGameRequirements} from '../dist/analysis.js'
import {deviceGrades,deviceMemoryBytes,gradeDevice} from '../dist/device-score.js'

const series=v=>Array(30).fill(v)
const profile={mode:'pc',backend:'webgl2',width:1280,height:720,hz:60}
const plan={profile,engine:'candidate',build:'a',assets:'hash',fixture:'map',seed:10,tickHz:60,limits:{draws:5},
  calibration:()=>gradeDevice(profile,deviceGrades.flatMap((grade,i)=>
    ['cpu','graphics','memory'].map(resource=>({resource,grade,framesMs:series(14),cpuMs:series(i+1),gpuMs:series(i+1),bytes:deviceMemoryBytes(grade)})))),
  run:scenario=>({raw:[scenario+'.json'],outcome:'passed',framesMs:series(15),cpuMs:series(scenario==='combat'?3:1),
    gpuMs:series(scenario==='effects'?4:1),peaks:{download:10,triangles:10,draws:5,memory:scenario==='densest'?2**21:1,actors:3,stalls:0,startup:10}})}
const suite=await benchmarkGame(plan,'low')
const original=suite.reports[0]
test('R13-15 labels every missing 60-frame counter and never grades incomplete or debugger evidence',async()=>{
  const fields=['cpu','gpu','memory','actors','draws','triangles','stalls','startup','download']
  for(const missing of [[],...fields.map(field=>[field]),fields.slice(3),fields]){
    for(const debug of [false,true]){
      const result=await benchmarkGame({...plan,run(scenario){
        const capture=plan.run(scenario)
        for(const key of ['framesMs','cpuMs','gpuMs'])capture[key]=capture[key].concat(capture[key])
        for(const field of missing){
          if(field==='cpu'||field==='gpu')delete capture[field+'Ms']
          else delete capture.peaks[field]
        }
        return capture
      },replay:debug?()=>({step:{tick:60,phase:'update',status:'completed'}}):undefined},'low',undefined,true)
      const eligible=!debug&&!missing.length
      assert.equal(Boolean(result.draft),eligible)
      assert.equal(result.complete,eligible)
      assert.equal(result.reports.length,suite.reports.length)
      for(const report of result.reports){
        assert.equal(report.samples,60)
        assert.equal(report.outcome,missing.length?'incomplete':'passed')
        assert.deepEqual(Object.keys(report.metrics).filter(k=>report.metrics[k].value===null).sort(),[...missing].sort())
        for(const field of missing)assert.ok(report.metrics[field].reason)
        for(const resource of Object.values(report.resources))assert.equal(resource.grade!==null,eligible)
      }
    }
  }
})
test('DS12-11 attributes six grade increases to their scenes and formerly passing profiles',async()=>{
  const build=async (build,extra)=>{
    const measure=async preset=>(await benchmarkGame({...plan,build,run(scenario){
      const sample=plan.run(scenario)
      if(extra){
        if(scenario==='combat')sample.cpuMs=series(4)
        if(scenario==='effects')sample.gpuMs=series(5)
        if(scenario==='densest')sample.peaks.memory=2**22
      }
      return sample
    }},preset)).reports
    return {calibration:'1',minimum:await measure('low'),recommended:await measure('high')}
  }
  const a=await build('a',false),b=await build('b',true)
  const score=plan.calibration()
  const limited=gradeDevice(profile,score.samples.map(s=>{
    if(s.grade!==suite.draft.profiles[0].minimum[s.resource]&&
      deviceGrades.indexOf(s.grade)>deviceGrades.indexOf(suite.draft.profiles[0].minimum[s.resource]))
      return {...s,framesMs:series(40)}
    return s
  }))
  const changes=compareGameRequirements(a,b,[{label:'old',score:limited},{label:'strong',score}])
  assert.equal(changes.length,6)
  for(const change of changes){
    assert.deepEqual(change.affected,['old'])
    assert.equal(change.scenario,suite.limiting[change.resource])
  }
  assert.deepEqual(compareGameRequirements(b,a),[])
  assert.deepEqual(compareGameRequirements(a,a),[])
  assert.throws(()=>compareGameRequirements(a,{...b,calibration:'2'}))
  assert.throws(()=>draftGameRequirements({...b,minimum:b.recommended}))
  assert.throws(()=>draftGameRequirements({...b,minimum:b.minimum.slice(1)}))
  const changed=structuredClone(b)
  for(const r of [...changed.minimum,...changed.recommended])r.engine='other'
  assert.throws(()=>compareGameRequirements(a,changed))
})
test('calibration is separate, aggregates required scenarios and rejects missing or failed runs',async()=>{
  assert.equal(suite.reports.length,9)
  assert.deepEqual(suite.draft.profiles[0].minimum,{cpu:'D',graphics:'C',memory:'E'})
  assert.deepEqual(suite.limiting,{cpu:'combat',graphics:'effects',memory:'densest'})
  assert.deepEqual(await benchmarkGame(plan,'low'),suite)
  assert.equal((await benchmarkGame(plan,'low','effects')).draft,null)
  await assert.rejects(benchmarkGame({...plan,omit:{effects:''}},'low'))
  for(const run of [()=>{throw Error()},()=>({...plan.run('combat'),gpuMs:[]}),()=>({...plan.run('combat'),cpuMs:series(30)})]){
    const result=await benchmarkGame({...plan,run},'low')
    assert.equal(result.draft,null)
    assert.equal(result.reports[0].resources.cpu.grade,null)
  }
})
test('strict identity, evidence and bounded debugger reports',()=>{
  for(const outcome of ['passed','failed','cancelled','incomplete']){
    const r={...original,outcome,replay:{tick:137,phase:'contacts',traceId:'trace-137',differences:['gate']}}
    assert.deepEqual(validateGameReport(JSON.parse(JSON.stringify(r))),r)
    assert.equal(checkGameLimits(r,true).length>0,true)
  }
  for(const bad of [{version:2},{seed:undefined},{fixture:''},{metrics:{draws:{value:1,unit:'ms'}}},{state:{secret:true}},
    {replay:{tick:1,phase:'update',differences:Array(17).fill('x')}}])assert.throws(()=>validateGameReport({...original,...bad}))
  for(const bad of [{fixture:'b'},{seed:2},{assets:'b'},{engine:'b'},{build:'b'},{preset:'high'}])
    assert.throws(()=>compareGameReports(original,{...original,...bad},true))
})
test('DEV12-03 includes only declared replay evidence and preserves interrupted and cancelled runs',async()=>{
  const trace={timeline:()=>({spans:[{tick:136,id:'earlier'},{tick:137,id:'script137'}]})}
  for(const outcome of ['passed','failed','cancelled','incomplete']){
    const step={tick:137,scene:'gate',phase:'behaviors',consumed:true,secret:'private',
      status:outcome==='passed'?'completed':'interrupted'}
    const debug={...plan,calibration(){assert.fail('debug capture graded')},
      replay:()=>({step,trace,differences:Array(30).fill('door'.repeat(100))}),
      run(scenario){
        if(outcome==='failed')throw Error('private')
        if(outcome==='cancelled')throw new DOMException('private','AbortError')
        return {...plan.run(scenario),outcome}
      }}
    const result=await benchmarkGame(debug,'low','menu',true)
    const [report]=result.reports
    assert.equal(report.outcome,outcome)
    assert.equal(report.replay.traceId,'script137')
    assert.equal(report.replay.consumed,true)
    assert.equal(report.replay.differences.length,16)
    assert.equal(report.replay.differences[0].length,256)
    assert.equal(report.failure,outcome==='failed'?'exception':outcome==='cancelled'?'aborted':undefined)
    assert.equal(result.draft,null)
    assert.equal(report.resources.cpu.grade,null)
    assert(result.failures.some(f=>f.includes('debugger capture')))
    assert(!JSON.stringify(report).includes('private'))
    assert.deepEqual(validateGameReport(JSON.parse(JSON.stringify(report))),report)
  }
})

test('DEV12-03 keeps audit findings in the validated report and rejects unrelated state',()=>{
  const findings=auditGame([{location:'hall',latePrograms:1}])
  const report={...original,findings}
  assert.deepEqual(validateGameReport(JSON.parse(JSON.stringify(report))),report)
  assert.throws(()=>validateGameReport({...report,findings:[{...findings[0],state:'private'}]}))
  assert.throws(()=>validateGameReport({...report,failure:'exception'}))
})

test('inclusive budgets, missing data and timing qualification',()=>{
  for(const key of ['download','triangles','draws','memory','frame95']){
    const v=original.metrics[key].value
    for(const delta of [-1,0,1])assert.equal(checkGameLimits({...original,limits:{[key]:v+delta}},true).length,delta<0?1:0)
    assert.equal(checkGameLimits({...original,metrics:{},limits:{[key]:v}},true).length,1)
  }
  assert.match(checkGameLimits({...original,limits:{frame95:20}})[0],/qualified/)
})
test('matched comparisons distinguish game, engine, zero and confounded changes',()=>{
  for(const [changes,change] of [[{},'repeat'],[{build:'b'},'game'],[{engine:'b'},'engine'],[{build:'b',engine:'b'},'confounded']]){
    for(const delta of [-1,0,1]){
      const b=structuredClone(original)
      b.metrics.draws.value+=delta
      const result=compareGameReports(original,Object.assign(b,changes))
      assert.equal(result.change,change)
      assert.equal(result.usable,change!=='confounded')
      assert.equal(result.deltas.find(d=>d.metric==='draws').percent,20*delta)
      assert.equal(result.deltas.find(d=>d.metric==='stalls').percent,null)
    }
  }
})
test('game audit shares real batch selection, reports evidence and leaves specialized code alone',()=>{
  const group=new Group(),g=new BoxGeometry(),m=new MeshBasicMaterial()
  for(let i=0;i<100;i++)group.add(new Mesh(g,m))
  const override=new Mesh(g,m)
  override.onBeforeRender=()=>{}
  group.add(new SkinnedMesh(g,m),new Mesh(g,new MeshBasicMaterial({transparent:true})),override)
  const scenery=inspectScenery3D(group)
  assert.equal(scenery.groups[0].length,100)
  assert.equal(scenery.excluded.length,3)
  assert.equal(group.children.length,103)
  const source='function aabb(a,b){return a.width>b.height}\nnew THREE.WebGLRenderer()\nfunction loadAssets(){return fetch(url)}\nrequestAnimationFrame(loop)'
  const files=['adapter','specialized','game-rule'].map(role=>({role,source,path:'excluded'}))
  const textures=[{contentKey:'a',allocation:'1'},{contentKey:'a',allocation:'1'}]
  const scene={location:'park',textures,models:[{location:'tree',triangles:10000,tiers:2}]}
  assert.deepEqual(auditGame([scene],files),[])
  textures[1].allocation='2'
  scene.models[0].tiers=1
  const findings=auditGame([{...scene,scenery,latePrograms:2}],[...files,{role:'runtime',path:'game.ts',source}])
  assert.deepEqual(findings.map(f=>f.kind),['texture','instancing','detail','shader','collision','rendering','loading','timing'])
  assert(findings.every(f=>f.evidence&&f.recommendation&&f.location))
  const batches=batchScenery3D(group)
  assert.equal(batches.instances,100)
  assert.equal(group.children.length,4)
  batches.dispose()
  assert.equal(group.children.length,103)
})
