// Read the output even when the native fixture's skin assertion failed.
// Report both audit scopes without changing the fixture's exit status.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

const directory=process.argv[2]??'.artifacts/qa'
const read=name=>JSON.parse(readFileSync(join(directory,name+'.json'),'utf8'))
const counts=['hits','folds','overlaps']
const sequence=({weight,motion,tick})=>[weight,motion,tick]
const native=read('native-cold')
for(const tag of ['native','candidatelocalwidesplit']){
  const control=tag==='native'?native:read(tag+'-cold')
  const {frames,hashes}=read(tag+'-cold-faces')
  assert.equal(frames.length,540)
  assert.equal(hashes.length,540)
  assert.equal(new Set(hashes).size,540)
  assert.deepEqual(hashes,control.hashes)
  assert.deepEqual(frames.map(({full,...frame})=>frame),control.frames)
  assert.deepEqual(frames.map(sequence),native.frames.map(sequence))
  const totals={shell:{},full:{}}
  for(const field of counts){
    for(const frame of frames){
      for(const value of [frame[field],frame.full[field]])assert(Number.isSafeInteger(value)&&value>=0)
      assert(frame.full[field]>=frame[field],field+' missing from full mesh at '+sequence(frame))
    }
    totals.shell[field]=frames.reduce((n,f)=>n+f[field],0)
    totals.full[field]=frames.reduce((n,f)=>n+f.full[field],0)
  }
  const disagreements=frames.filter(f=>f.full.folds!==f.self||f.full.overlaps!==f.between)
  console.log({tag,...totals,engineCountDifferences:disagreements.length})
  if(tag!=='native'){
    assert(frames.every(f=>!f.remaining&&!f.self&&!f.between))
    assert(counts.every(field=>totals.full[field]===0))
  }
}
