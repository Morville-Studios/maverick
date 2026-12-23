// Run in the isolated Avatarium snapshot after both cold garment comparisons.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

import {metrics,displacement} from './garment-metrics.mjs'

const root=process.argv[2]??'.artifacts/qa'
const read=key=>JSON.parse(readFileSync(join(root,key+'.json'),'utf8'))
const label=process.argv.includes('--original-order')?'original-order-cold':'candidate-cold'
const rows=[]
for(const tick of [33,34,37,39]){
  const candidate=read(label+'-'+tick),native=read('native-cold-'+tick)
  assert.equal(native.length,candidate.length)
  assert.deepEqual(candidate[0].positions,native[0].positions)
  for(let i=1;i<candidate.length;i++){
    const {name,indices,positions,rest}=candidate[i]
    assert.equal(name,native[i].name)
    assert.deepEqual(indices,native[i].indices)
    rows.push({tick,name,deltaMm:displacement(positions,native[i].positions),
      native:metrics(rest,indices,native[i].positions),candidate:metrics(rest,indices,positions)})
  }
}
console.log(JSON.stringify(rows,null,2))
