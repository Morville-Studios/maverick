import assert from 'node:assert/strict'
import test from 'node:test'
import {reviewMatrix} from './device-matrix12.mjs'

const profile={mode:'pc',backend:'webgl2',width:1920,height:1080,hz:60}
const desktop={id:'d',profile,limit:'graphics',platform:'desktop',preset:'balanced/high',prediction:true}
const mobile={...desktop,id:'m',platform:'mobile'}
const good=Array(3750).fill(16)
const run=row=>({...row,trace:{profile:row.profile,minutes:Array(15).fill(good),interruptions:[]}})

test('DS12-06/10 keeps identical screens separate and counts a late false pass',()=>{
  const headset={...desktop,id:'h',platform:'immersive',profile:{...profile,mode:'vr'}}
  const slow=run(mobile)
  slow.trace.minutes[14]=Array(2400).fill(25)
  const {counts,details}=reviewMatrix([desktop,mobile,headset],[slow,run(desktop)])
  assert.deepEqual(counts.map(c=>[c.platform,c.samples,c.falsePass,c.unknown]),
    [['desktop',1,0,0],['mobile',1,1,0],['immersive',1,0,1]])
  assert.ok(details[1].result.first.pass&&!details[1].result.last.pass)
  assert.equal(details[2].actual,null)
})

test('interrupted runs remain unknown and limits stay separate',()=>{
  const interrupted=run(desktop)
  interrupted.trace.interruptions.push('hidden')
  const low={...desktop,id:'low',limit:'memory',prediction:false}
  const {counts,details}=reviewMatrix([desktop,low],[interrupted,run(low)])
  assert.equal(counts[0].unknown,1)
  assert.deepEqual(details[0].interruptions,['hidden'])
  assert.equal(counts[1].falseFail,1)
})

test('reject duplicate, extra, cross-platform and wrong-profile trials',()=>{
  const d=run(desktop)
  assert.throws(()=>reviewMatrix([desktop],[d,d]),/Duplicate/)
  assert.throws(()=>reviewMatrix([desktop,desktop],[]),/duplicate/)
  assert.throws(()=>reviewMatrix([desktop],[run(mobile)]),/Unplanned/)
  assert.throws(()=>reviewMatrix([desktop],[{...d,platform:'mobile'}]),/Mismatched/)
  assert.throws(()=>reviewMatrix([desktop],[{...d,limit:'cpu'}]),/Mismatched/)
  assert.throws(()=>reviewMatrix([{...desktop,platform:'immersive'}],[]),/Invalid/)
  d.trace.profile={...profile,hz:90}
  assert.throws(()=>reviewMatrix([desktop],[d]),/Mismatched/)
})
