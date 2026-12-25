import test from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const read=p=>readFileSync(new URL('../../docs/'+p,import.meta.url),'utf8')
test('0.19 scope is represented once in the ordered ledger and permanent register',()=>{
  const expected=[5,4,2,2,2,4,3].flatMap((count,index)=>Array.from({length:count},(_,i)=>
    '019-'+String.fromCharCode(65+index)+(i+1)))
  for(const [path,pattern] of [
    ['SPEC-019.md',/^- (019-[A-G]\d+):/gm],
    ['engineering/tasks/MAV-151.md',/<\/a>(019-[A-G]\d+) \|/g],
    ['ENGINE-PARITY.md',/^- \[(019-[A-G]\d+)\]/gm]
  ])assert.deepEqual(Array.from(read(path).matchAll(pattern),m=>m[1]),expected,path)
  assert.match(read('ROADMAP.md'),/engineering\/tasks\/MAV-151.md/)
  assert.match(read('engineering/tasks/MAV-151.md'),/019-F1 \| G051 \/ P16/)
  const base=JSON.parse(read('benchmarks/frozen-018.json'))
  assert.equal(base.version,'0.18.0')
  assert.equal(base.files.filter(f=>/\.d\.[cm]?ts$/.test(f)).length,146)
})
