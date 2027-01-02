// Private GLBs stay at their licensed locations. Supply the two files in order.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {readInkAsset,inkGuides} from '../dist/ink14/index.js'

const expected=[
  ['5eeaa3d0826987d67d91d0335bb36b04df0b4e5089f8d934d1959cf8dfeea49e',81,0,1943],
  ['bcee421c25d8a949d19414c5a08e0b7d3c58208e5ae7e0dd41733e1b4c581057',78,312,1917]
]
assert.equal(process.argv.length,4,'Expected base1.glb and trial1.glb')
for(const [i,[hash,locks,companions,sheen]] of expected.entries()){
  const bytes=await readFile(process.argv[2+i])
  const {asset,bindings,diagnostics}=await readInkAsset(Uint8Array.from(bytes).buffer)
  assert.equal(asset,hash)
  assert.deepEqual(diagnostics,[])
  assert.equal(bindings.length,28)
  assert.equal(bindings.reduce((sum,b)=>sum+b.mask.length,0),45573)
  const hair=bindings.filter(b=>b.role==='hair')
  assert.equal(hair.length,1)
  const b=hair[0],rows=Int32Array.from({length:b.mask.length},(_,k)=>k)
  assert.equal(rows.length,10516)
  const a=inkGuides(b,rows),c=inkGuides(b,rows,{hair:'suppress'},2)
  assert(c.suppress.every(v=>v===255)&&!c.white.some(Boolean))
  assert(a.group.every(v=>v===1)&&c.group.every(v=>v===2))
  assert.equal(new Set(a.lock.filter(v=>v>0)).size,locks)
  assert.equal(a.lock.filter(v=>v<0).length,companions)
  assert.equal(a.white.filter(Boolean).length,sheen)
  assert.deepEqual(inkGuides(b,rows),a)
  console.log({asset,locks,companions,sheen})
}
