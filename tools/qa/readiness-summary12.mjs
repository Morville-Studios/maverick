// Each input is the last JSON line from a fresh readiness12 Edge session.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

function summarize(file,reverse,reference){
  const source=readFileSync(file)
  const {rows,reverse:actual}=JSON.parse(source.toString().trim().split('\n').at(-1))
  assert.equal(actual,reverse)
  assert.equal(rows.length,54)
  if(reference){
    const key=r=>[r.count,r.profile,r.scale,r.prepare].join('/')
    const expected=new Map(reference.map(r=>[key(r),r.hashes]))
    assert.equal(expected.size,54)
    for(const row of rows){
      assert.equal(row.hashes.length,7)
      assert.deepEqual(row.hashes,expected.get(key(row)),key(row))
      assert.equal(row.phases.find(p=>p.label==='resume-after-bank')?.links,0)
    }
  }
  const groups=[]
  for(const prepare of [false,true]){
    const cases=rows.filter(r=>r.prepare===prepare)
    const keys=cases.map(r=>[r.count,r.profile,r.scale].join('/'))
    assert.equal(new Set(keys).size,27)
    for(const count of [1,6,9])for(const profile of ['performance','balanced','quality']){
      for(const scale of [.65,.8,1])assert(keys.includes([count,profile,scale].join('/')))
    }
    const stats=list=>{
      assert(list.every(v=>Number.isFinite(v)&&v>=0))
      const sorted=list.toSorted((a,b)=>a-b)
      return {min:sorted[0],median:sorted[13],p95:sorted[25],max:sorted[26]}
    }
    const phases=cases[0].phases.map(({label},i)=>{
      const data=cases.map(row=>row.phases[i])
      assert(data.every(v=>v.label===label))
      const result={label}
      for(const metric of ['draws','hidden','links','programs','ms','linkMs','uploadMs']){
        result[metric]=stats(data.map(v=>v[metric]))
      }
      if(label.startsWith('repeat')||prepare&&['swap','interaction'].includes(label))assert.equal(result.links.max,0)
      if(prepare&&['optional','first'].includes(label))assert(result.hidden.min>0)
      return result
    })
    groups.push({prepare,interactiveMs:stats(cases.map(r=>r.interactiveMs)),totalMs:stats(cases.map(r=>r.totalMs)),phases})
  }
  return {reverse,sha256:createHash('sha256').update(source).digest('hex'),groups}
}
const [forward,reverse,control]=process.argv.slice(2)
const reference=control&&JSON.parse(readFileSync(control,'utf8').trim().split('\n').at(-1)).rows
console.log(JSON.stringify([summarize(forward,false,reference),summarize(reverse,true,reference)],null,2))
