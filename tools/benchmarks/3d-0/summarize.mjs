import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dir='data/results/'
const runs=JSON.parse(readFileSync(dir+'runs.json'))
assert.equal(runs.length,18)
const reference=runs[0]
const summary={browser:reference.browser,gpu:reference.gpu,fixtures:{},rows:[],maxJointDeltaMM:0}
for(const id of ['rowan','amara']){
  const bytes=readFileSync('data/'+id+'.glb')
  const g=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
  summary.fixtures[id]={sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,
    triangles:g.meshes.reduce((n,m)=>n+g.accessors[m.primitives[0].indices].count/3,0)}
  for(const name of ['custom','three','babylon']){
    const group=runs.filter(r=>r.id===id&&r.name===name)
    assert.deepEqual(group.map(r=>r.round),[0,1,2])
    for(const r of group){
      assert.equal(r.gpu,reference.gpu)
      assert.equal(r.browser,reference.browser)
      assert.ok(r.frame.n>0)
      for(const other of runs.filter(a=>a.id===id&&a.round===r.round)){
        r.poses.forEach((pose,i)=>{
          assert.equal(Object.keys(pose).length,55)
          for(const [joint,v] of Object.entries(pose)){
            const mm=1000*Math.hypot(...v.map((x,k)=>x-other.poses[i][joint][k]))
            assert.ok(mm<=1)
            summary.maxJointDeltaMM=Math.max(mm,summary.maxJointDeltaMM)
          }
        })
      }
    }
    const median=f=>group.map(f).sort((a,b)=>a-b)[1]
    summary.rows.push({id,name,frames:group.reduce((n,r)=>n+r.frame.n,0),
      frame50:median(r=>r.frame.p50),frame95:median(r=>r.frame.p95),
      cpu50:median(r=>r.cpu.p50),cpu95:median(r=>r.cpu.p95),
      batch50:median(r=>r.batch.p50),batch95:median(r=>r.batch.p95),
      timer50:group.every(r=>r.gpuMs)?median(r=>r.gpuMs.p50):null,
      importMs:median(r=>r.importMs),firstMs:median(r=>r.firstMs),gzip:group[0].gzipBytes})
  }
}
summary.samples=runs.map(({poses,browser,gpu,...r})=>r)
summary.smoke=JSON.parse(readFileSync(dir+'2d.json'))
console.table(summary.rows)
console.log('Max joint delta (mm)',summary.maxJointDeltaMM)
writeFileSync(dir+'summary.json',JSON.stringify(summary,(_,v)=>typeof v==='number'?+v.toFixed(6):v,2)+'\n')
