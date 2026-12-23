// Compare --strain runs from one isolated host snapshot. Keep geometry private.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

const root=process.argv[2]??'.artifacts/qa'
const read=name=>JSON.parse(readFileSync(join(root,name+'-cold-strain.json'),'utf8')).frames
const variant=process.argv[3]??'candidate'
assert(/^candidate(?:local(?:wide(?:split(?:mounted)?)?)?)?(?:fixed)?(?:[1-9]|1[1-9]|2[0-3])?$/.test(variant))
const comparison=process.argv[4]??'original-order'
assert(['original-order','candidatelocalwidesplit'].includes(comparison))
const runs=['native',comparison,variant].map(read)
const panels=new Map()
for(const frames of runs)assert.equal(frames.length,540)
for(let i=0;i<540;i++){
  const trio=runs.map(frames=>frames[i])
  const {weight,motion,tick,input,panels:parts}=trio[0]
  assert.deepEqual([weight,motion,tick],[[50,15,90][Math.floor(i/180)],i%180<90?'fall':'action',i%90])
  assert.match(input,/^[a-f0-9]{64}$/)
  assert.equal(new Set(parts.map(p=>p.name)).size,4)
  for(const f of trio){
    assert.deepEqual([f.weight,f.motion,f.tick,f.input],[weight,motion,tick,input])
    assert.deepEqual(f.panels.map(p=>[p.name,p.count]),parts.map(p=>[p.name,p.count]))
  }
  for(const [index,{name}] of parts.entries()){
    if(!panels.has(name))panels.set(name,[])
    const values=trio.map(f=>f.panels[index].rmsMm)
    assert(values.every(x=>Number.isFinite(x)&&x>=0))
    panels.get(name).push({weight,motion,tick,values})
  }
}
assert.equal(panels.size,4)
for(const [name,rows] of panels){
  assert.equal(rows.length,540)
  const summary=[0,1,2].map(k=>{
    const ordered=rows.slice().sort((a,b)=>a.values[k]-b.values[k])
    const {weight,motion,tick}=ordered.at(-1)
    return {median:ordered[269].values[k],p95:ordered[512].values[k],
      worst:ordered[539].values[k],weight,motion,tick}
  })
  const improved=rows.filter(r=>r.values[2]<r.values[1]).length
  const worse=rows.filter(r=>r.values[2]>r.values[1]).length
  console.log(JSON.stringify({name,improved,worse,native:summary[0],original:summary[1],fitted:summary[2]}))
}
