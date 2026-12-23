// Compare two browser-production-scale --pacing-only reports. Test both orders.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const [original,shared]=process.argv.slice(2).filter(arg=>arg!=='--include-repeated').map(file=>JSON.parse(readFileSync(file,'utf8')))
assert.equal(original.sharing,false)
assert.equal(shared.sharing,true)
for(const field of ['version','integrity','cpu','software','renderer','browser','detail','fixtures','samples','warmup']){
  assert.notEqual(original[field],undefined,field)
  assert.deepEqual(original[field],shared[field],field)
}
const repeated=process.argv.includes('--include-repeated')
const counts=[1,2,12,50,100,200]
const expected=(repeated?[false,true]:[false]).flatMap(single=>counts.map(count=>[single,count]))
for(const run of [original,shared]){
  assert.equal(run.released,true)
  assert.deepEqual(run.crowds.map(c=>[c.single,c.count]),expected)
  assert.equal(run.samples,30)
  assert.equal(run.warmup,5)
  // Both one-person scenes contain only Rowan.
  const hashes=run.crowds.map(c=>c.sha256)
  if(repeated)assert.equal(hashes[0],hashes[counts.length])
  assert.equal(new Set(hashes).size,expected.length-Number(repeated))
}
for(const [i,a] of original.crowds.entries()){
  const b=shared.crowds[i]
  assert.match(a.sha256,/^[a-f0-9]{64}$/)
  for(const k of ['sha256','draws','triangles','geometries','textures','single']){
    assert.equal(a[k],b[k],a.count+' actors, '+k)
  }
  const times=[a,b].map(r=>[r.paced.submitMs.p50,r.paced.callbackMs.p50,r.paced.callbackMs.p95])
  assert(times.flat().every(v=>Number.isFinite(v)&&v>=0))
  const misses=[a,b].map(r=>r.paced.callbackMs.over60Hz)
  assert.ok(misses.every(n=>Number.isInteger(n)&&n>=0&&n<=original.samples))
  console.log(a.single?'repeated':'mixed',a.count,...times,'misses',...misses)
}
