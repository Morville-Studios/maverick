// Emit only frame identifiers and counts. Keep host geometry in the disposable fixtures.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

const [reference,trial]=process.argv.slice(2)
function load(name,dir=trial){
  const result=JSON.parse(readFileSync(join(dir,name+'.json'),'utf8'))
  assert.equal(result.frames.length,540,name)
  assert.equal(result.hashes.length,540,name)
  return result
}
const baseline=load('baseline-cold',reference)
const native=load('native-cold')
const original=load('original-order-cold')
const candidate=load('candidate-cold')
const staged=load('candidate-cold-stages')
assert.equal(staged.stages.length,540)
assert.equal(new Set(candidate.hashes).size,540)
for(const repeat of [load('candidate-prepared'),staged,load('candidate-cold-constraints')]){
  assert.deepEqual(repeat.hashes,candidate.hashes)
  assert.deepEqual(repeat.frames,candidate.frames)
}

const key=({weight,motion,tick})=>[weight,motion,tick]
const audit=f=>[f.hits,f.folds,f.overlaps]
const solver=f=>[f.remaining,...audit(f)]
const before=f=>[f.body,f.self,f.between]
const columns=['weight','motion','tick']
for(const label of ['skin','cage','native','reference','original','candidate']){
  if(['reference','original','candidate'].includes(label))columns.push(label+'_remaining')
  columns.push(label+'_body',label+'_self',label+'_between')
}
const lines=[columns.join(',')]
for(let i=0;i<540;i++){
  const id=[[50,15,90][Math.floor(i/180)],i%180<90?'fall':'action',i%90]
  const frame=candidate.frames[i],stage=staged.stages[i]
  for(const f of [stage,frame,baseline.frames[i],native.frames[i],original.frames[i]])assert.deepEqual(key(f),id)
  const values=[...before(stage.skin),...before(stage.cage),...audit(native.frames[i]),
    ...solver(baseline.frames[i]),...solver(original.frames[i]),...solver(frame)]
  assert(values.every(n=>Number.isSafeInteger(n)&&n>=0))
  assert.deepEqual([...solver(frame),frame.self,frame.between],[0,0,0,0,0,0])
  lines.push([...id,...values].join(','))
}
console.log(lines.join('\n'))
