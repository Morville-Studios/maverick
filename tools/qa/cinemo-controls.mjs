// Compare the same directed cases. Host timing and shader warm-up are measured separately.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const [review,candidate,study]=process.argv.slice(2)
function frames(file) {
  const {version,edge,...films}=JSON.parse(readFileSync(file,'utf8'))
  const output=new Map()
  for(const [id,film] of Object.entries(films)){
    for(const [name,{ms,...frame}] of Object.entries(film.frames)){
      assert(frame.hash&&Number.isFinite(frame.t))
      const key=JSON.stringify([id,name])
      assert(!output.has(key),key)
      output.set(key,frame)
    }
  }
  // Cinemo records the host manifest even when testing a locally installed archive.
  console.log(file,{hostManifest:version,edge,cases:output.size})
  return output
}
const older=frames(resolve(review,'controls-B.json'))
const prior=frames(resolve(review,'controls-C.json'))
const current=frames(candidate)
assert.equal(prior.size,142)
assert.equal(current.size,142)
let shared=0
for(const [id,reference] of prior){
  if(older.has(id))shared++
  assert.deepEqual(current.get(id),reference,id)
}
assert.equal(shared,84)
console.log('Matched all 142 cases, including',shared,'shared keys')

// The host checks hashes by array position. Also check for truncated samples,
// changed scene boundaries and missing components of an actor's trajectory.
if(study){
  const json=file=>JSON.parse(readFileSync(file,'utf8'))
  const expected=json(resolve(review,'C-shots.json'))
  const {rows,times,path}=json(study)
  assert.equal(rows.length,139)
  assert.equal(rows.reduce((sum,row)=>sum+row.samples,0),7005)
  assert.equal(rows.filter(row=>row.seed!==undefined).length,34)
  const ids=new Set()
  for(const [index,row] of rows.entries()){
    const id=JSON.stringify([row.label,row.scene,row.shot])
    assert(!ids.has(id),'Duplicate shot '+id)
    ids.add(id)
    assert.deepEqual(row,expected.rows[index],id)
  }
  const films=json(resolve(review,'delivery/summary.json')).filter(f=>f.cut==='cinematic')
  assert.equal(new Set(films.map(f=>f.name)).size,10)
  const ranges=({first,last})=>[first,last]
  assert.deepEqual(new Set(rows.map(r=>r.label)),new Set(films.map(f=>f.name)))
  for(const film of films){
    assert.deepEqual(rows.filter(r=>r.label===film.name).map(ranges),film.BC.cuts.map(ranges),film.name)
  }
  assert.equal(times.length,300)
  assert.deepEqual(times,expected.times)
  assert.equal(path.length,720)
  assert.equal(path.length,expected.path.length)
  for(const [i,mark] of path.entries()){
    const control=expected.path[i]
    assert.deepEqual(Object.keys(mark).sort(),Object.keys(control).sort(),'Travel components at '+i)
    for(const [key,value] of Object.entries(mark)){
      assert(Number.isFinite(value)&&Math.abs(value-control[key])<1e-12,'Travel '+key+' at '+i)
    }
  }
  console.log('Matched 139 shot ranges, 7005 samples each way, 34 seeds, 300 clock and 720 travel samples')
}
