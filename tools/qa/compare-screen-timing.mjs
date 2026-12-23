import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
// Compare private Cinemo controls with the same control names on a disposable
// host that passes screenTiming: 'sample' only for its finalScreen path.
const [baseline, trial, reverse]=process.argv.slice(2)
assert.ok(trial,'Expected controls-C.json and paired controls JSON')
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const before=read(baseline),after=read(trial)
const replay=reverse && read(reverse)
const mismatches=[]
for(const look of ['desk','cel']){
  for(const suffix of ['4.125-1','4.125-2','4.125-8','6.46-1','6.46-2','6.46-8','caption','cut']){
    const key=look+'-'+suffix
    const legacy=after[look].frames[key+'-0']
    const exact=after[look].frames[key+'-1']
    const saved=before[look].frames[key+'-0']
    assert.match(saved.hash,/^[0-9a-f]{64}$/)
    const [movie,count]=suffix==='cut'?[4.759,8]:suffix==='caption'?[4.125,2]:suffix.split('-').map(Number)
    assert.equal(saved.times.length,count,key)
    assert.ok(saved.times.every(Number.isFinite),key)
    // Identical pixels alone can hide a mistimed sample at a stationary frame or cut.
    const cases=[saved,legacy,exact]
    if(replay){
      const frames=replay[look+'Ordered'].frames
      cases.push(frames[key+'-0'],frames[key+'-1'])
    }
    for(const frame of cases){
      assert.equal(frame.movie,movie,key)
      assert.equal(frame.count,count,key)
      assert.equal(frame.shot,saved.shot,key)
      assert.deepEqual(frame.times,saved.times,key+' shutter times')
    }
    if(saved.hash!==legacy.hash)mismatches.push(key+' saved vs legacy')
    if(legacy.hash!==exact.hash)mismatches.push(key+' legacy vs sample')
    if(replay && cases.slice(3).some(frame=>frame.hash!==saved.hash))mismatches.push(key+' reverse replay')
  }
}
assert.deepEqual(mismatches,[])
console.log('Both looks matched saved pixels and shutter times across twelve exposures, two captions and two cut controls')
if(replay)console.log('Both branches matched all 32 reverse-order captures')
