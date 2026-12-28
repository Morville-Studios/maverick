// This file is copied into an empty consumer after installing the candidate.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {writeFileSync,readFileSync} from 'node:fs'
import {SaveManager,Game,FixedReplay,readGamePreferences,openSaveSession} from '@morvillestudios/maverick'
import {starterRoom,createRoomSimulation,createRoomCharacters3D} from '@morvillestudios/maverick/production'
import {validateGameReport,benchmarkGame} from '@morvillestudios/maverick/analysis'
import {PresetSession,gradeDevice,deviceGrades,deviceResources,deviceMemoryBytes} from '@morvillestudios/maverick/compatibility'
import * as runtime from '@morvillestudios/maverick'

for(const fn of [Game.prototype.beginReplay,FixedReplay.prototype.verify,readGamePreferences,openSaveSession,createRoomCharacters3D])
  assert.equal(typeof fn,'function')
const room=starterRoom()
room.assets=[{id:'actor',sha256:'f'.repeat(64),bytes:1}]
room.actors=[{id:'hero',asset:'actor',control:'player',position:[1,0,1]}]
const live=createRoomSimulation(room),restored=createRoomSimulation(room)
const saves=new SaveManager('test',1).slots({checkpoint:true,validate:live.validateSnapshot})
const slot={kind:'checkpoint'}
for(let tick=0;tick<10;tick++)live.step({x:1})
const saved=saves.save(slot,live.snapshot())
assert.equal(saved.ok,true,saved.reason)
restored.restore(saves.load(slot).value.data)
for(let i=0;i<600;i++){
  const input={jump:i%90===0,x:i%40<20?-1:1}
  live.step(input)
  restored.step(input)
  assert.deepEqual(restored.snapshot(),live.snapshot())
}
const pkg='node_modules/@morvillestudios/maverick/'
const {bin,version}=JSON.parse(readFileSync(pkg+'package.json'))
const command=(code,...args)=>{
  const run=spawnSync(process.execPath,[pkg+bin['maverick-check'],...args],{encoding:'utf8',windowsHide:true})
  assert.equal(run.status,code,run.stderr+run.stdout)
  return JSON.parse(run.stdout)
}
const plan={engine:version,fixture:'test',scenario:'menu',assets:'assets-a',seed:12,build:'a',tickHz:60,
  profile:{width:640,height:360,mode:'pc',backend:'webgl2',hz:60},limits:{draws:4}}
const requirements={version:1,profiles:[{profile:plan.profile,minimum:{cpu:'D',graphics:'D',memory:'D'}}]}
const manifest={version:1,build:plan.build,calibration:'1',
  presets:['quality','performance'].map(quality=>({quality,resolution:'high',requirements}))}
const presets=new PresetSession(manifest,1,Date.now()+60000)
const score=gradeDevice(plan.profile,deviceResources.flatMap(resource=>deviceGrades.map(grade=>({
  resource,grade,framesMs:Array(30).fill(16),cpuMs:Array(30).fill(1),gpuMs:Array(30).fill(2),bytes:deviceMemoryBytes(grade)
}))))
for(const {quality} of manifest.presets)for(let i=0;i<5;i++)presets.record(1,quality+'/high',{score})
const reopened=PresetSession.reopen(manifest,1,JSON.parse(JSON.stringify(presets.snapshot(1))))
assert.equal(reopened.review(1).suggestion,'quality/high')
reopened.retest(1,'quality/high')
assert.equal(reopened.review(1).suggestion,'performance/high')
reopened.clear()
writeFileSync('analysis-fixture.mjs','export default {...'+JSON.stringify(plan)+
  ',run(){return {outcome:"passed",raw:["sample"],framesMs:Array(30).fill(16),cpuMs:Array(30).fill(3),gpuMs:Array(30).fill(4),'+
  'peaks:{download:200,memory:100,triangles:4,draws:4,actors:1,stalls:0,startup:10}}}}')
const cli=command(0,'benchmark','analysis-fixture.mjs','--preset=balanced-medium')
const fixture=(await import('./analysis-fixture.mjs')).default
assert.deepEqual(cli,await benchmarkGame(fixture,'balanced-medium'))
const report=validateGameReport(cli.reports[0])
const scene={location:'menu',models:[{location:'tree',triangles:5000,tiers:2}]}
const source='function aabb(a,b){return a.width>b.height}\nnew THREE.WebGLRenderer()\nfunction loadAssets(){return fetch(url)}\nrequestAnimationFrame(loop)'
const excluded=['adapter','game-rule','specialized'].map(role=>({role,path:'owned.ts',source}))
writeFileSync('audit.json',JSON.stringify({report,scenes:[scene],sources:excluded}))
const clean=command(0,'audit','audit.json')
assert.deepEqual(clean.findings,[])
assert.deepEqual(clean.failures,[])
assert.deepEqual(validateGameReport(clean.report).findings,[])
scene.models[0].tiers=1
scene.latePrograms=1
scene.scenery={groups:[['one','two']],excluded:[]}
scene.textures=['a','b'].map(allocation=>({contentKey:'paint',allocation}))
writeFileSync('audit.json',JSON.stringify({report:{...report,limits:{draws:3}},scenes:[scene],
  sources:[...excluded,{role:'runtime',source,path:'game.ts'}]}))
const audit=command(1,'audit','audit.json')
assert.deepEqual(validateGameReport(audit.report).findings,audit.findings)
assert.match(audit.failures[0],/menu.*draws.*4 > 3/)
assert.deepEqual(audit.findings.map(f=>f.kind),['texture','instancing','detail','shader','collision','rendering','loading','timing'])
for(const finding of audit.findings.slice(4)){
  assert.match(finding.location,/^game\.ts:[1-4]$/)
  assert.ok(finding.evidence)
  const api=finding.recommendation.match(/against (\w+) before/)[1]
  assert.equal(typeof runtime[api],'function',api)
}
for(const [name,metric] of Object.entries(report.metrics)){
  if(!['download','memory','triangles','draws','frame95'].includes(name))continue
  for(const offset of [-1,0,1]){
    writeFileSync('limit.json',JSON.stringify({...report,limits:{[name]:metric.value+offset}}))
    const result=command(offset<0?1:0,'limits','limit.json','--qualified')
    if(offset<0)assert.match(result.failures[0],/menu/)
  }
}
delete report.metrics.draws
writeFileSync('limit.json',JSON.stringify(report))
command(1,'limits','limit.json')
const incomplete=await benchmarkGame({...fixture,run(){return {...fixture.run(),gpuMs:[]}}},'balanced-medium')
assert.equal(incomplete.draft,null)
assert.equal(validateGameReport(JSON.parse(JSON.stringify(incomplete.reports[0]))).outcome,'incomplete')
console.log('Installed Room save, replay APIs, benchmark and inclusive command limits passed')
