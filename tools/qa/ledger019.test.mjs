import test from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const read=p=>readFileSync(new URL('../../docs/'+p,import.meta.url),'utf8')
test('SPEC-019 scope is represented once in the ordered ledger and permanent register',()=>{
  const expected=[9,7,3,2,3,4,4].flatMap((count,index)=>Array.from({length:count},(_,i)=>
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

test('ten-engine review retains every extension in the permanent register',()=>{
  const expected=Array.from({length:8},(_,i)=>'G'+(117+i))
  for(const file of ['COMPETITOR-REVIEW-019.md','ENGINE-PARITY.md']){
    const rows=read(file).replace(/^\| \[(G\d{3})\]\(COMPETITOR-REVIEW-019\.md\)/gm,'| $1')
    const list=Array.from(rows.matchAll(/^\| (G1(?:1[7-9]|2[0-4])) \|/gm),m=>m[1])
    assert.deepEqual(list,expected,file)
  }
  assert.match(read('ROADMAP.md'),/COMPETITOR-REVIEW-019.md/)
})
