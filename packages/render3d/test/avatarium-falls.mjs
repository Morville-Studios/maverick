// Run from a disposable Avatarium fixture under .artifacts with a packed
// Maverick installed. No actor, animation or solver source belongs in npm.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,unlinkSync,realpathSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {join,sep} from 'node:path'
import {bindContacts} from './fall-probes.mjs'

const root=realpathSync('.')
assert(root.split(sep).includes('.artifacts'),'Use a disposable Avatarium copy')
const fixture='tests/lib/compare-falls.mjs'
assert.equal(realpathSync('tests/lib'),join(root,'tests','lib'),'Require a private copy of the fixtures')
const read=file=>readFileSync(file,'utf8')
const url=file=>pathToFileURL(join(root,file)).href
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const {loadBaseCharacterGLB}=await import(url('src/glbBaseLoader.js'))
const master=await loadBaseCharacterGLB()
const engineRoot='node_modules/@morvillestudios/maverick/'
const local=process.argv.includes('--local')
const baseline=process.argv.includes('--baseline')
assert.equal(process.version.slice(1),read('.node-version').trim())
assert(!(local&&baseline),'Only a packed release can be a baseline')
const source=read(fixture)
assert(source.includes('new Engine(snapshot,pose)')&&source.includes("if(mode==='fall')m.fall("),
  'Review updated fixture wiring before comparing')
// Pass the original release to the adapter for its contact spheres and limits.
// A separate, impulse-free release supplies inherited velocities for impact().
// Preserve the reference stepping, measurement and replay assertions.
const adapted=source.replace('new Engine(snapshot,pose)','new Engine(snapshot,pose,sim)')
  .replace("if(mode==='fall')m.fall(",`if(mode==='impact'){
      const start=release(master,{...test,hit:undefined})
      const motion=[...start.bodies].map(([id,b])=>({
        id,velocity:xyz(b.velocity),angular:test.spin?[test.spin,0,0]:xyz(b.angularVelocity)
      }))
      m.impact(test.hit??'pelvis',[0,0,test.hit?-45:0],{motion,maxSpeedChange:6})
    }else if(mode==='fall')m.fall(`)
const temp='tests/lib/maverick-fall-check-'+process.pid+'.mjs'
writeFileSync(temp,adapted+'\nexport {CharacterPhysics3D}\n',{flag:'wx'})
let harness
try{harness=await import(url(temp))}finally{unlinkSync(temp)}
const {falls,fallTrial}=harness
const Engine=local?(await import('../dist/physics.js')).CharacterPhysics3D:harness.CharacterPhysics3D
class Bound extends Engine {
  constructor(snapshot,pose,sim){
    super(snapshot,pose,60,0,bindContacts(snapshot,sim))
  }
}

const rows=[]
const modes=baseline?['avatarium','fall','matched','economy']:['avatarium','fall','matched','impact','economy']
for(const mode of modes)fallTrial(master,falls[0],mode,36,Bound)
for(const test of falls){
  for(const mode of modes){
    const {times,samples,...stats}=fallTrial(master,test,mode,240,Bound)
    times.sort((a,b)=>a-b)
    const name=test.spin?'spin':test.clip
    const pass=stats.finalPelvis<.45&&stats.maxGap<.045&&stats.minFloor>=-(test.spin ? .0049 : 1e-7)
    rows.push({name,...stats,pass,p50:times[119],p95:times[227],worst:times.at(-1),samples})
    console.log(name,mode,...[stats.momentum,stats.maxGap,stats.minFloor,stats.finalPelvis,times[119]].map(v=>+v.toFixed(6)))
  }
}
const file=baseline?'baseline-falls.json':local?'local-falls.json':'candidate-falls.json'
const version=local?'development':JSON.parse(read(engineRoot+'package.json')).version
writeFileSync(file,JSON.stringify({
  node:process.version,version,reference:digest(fixture),asset:digest('assets/master/human_master.glb'),
  solver:local?undefined:digest(engineRoot+'dist/render3d/physics.js'),rows
},null,2)+'\n')
if(!baseline){
  const checked=rows.filter(row=>row.mode==='matched'||row.mode==='impact')
  assert.equal(checked.length,10)
  for(const row of checked){
    assert(row.pass,JSON.stringify({...row,samples:undefined}))
    assert(Math.abs(row.momentum-row.targetMomentum)<1e-8,row.name+' mismatched momentum')
  }
}
