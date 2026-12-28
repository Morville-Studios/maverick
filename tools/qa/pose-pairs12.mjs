// Run after compiling both trials. Each process validates against the published package.
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,openSync,closeSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const [dir,output,mode]=process.argv.slice(2)
const runner=fileURLToPath(new URL('./pose-trial12.mjs',import.meta.url))
const median=values=>values.toSorted((a,b)=>a-b)[Math.floor(values.length/2)]
const rows=[]
const names=['direct','scalar','simd']
if(mode!=='--read')mkdirSync(output)
let identity
for(let i=0;i<5;i++){
  const row={}
  for(const name of i%2?[...names].reverse():names){
    const file=join(output,(i+1)+'-'+name+'.json')
    if(mode!=='--read'){
      const fd=openSync(file,'wx')
      try{
        const child=spawnSync(process.execPath,[runner,dir,name],{stdio:['ignore',fd,'inherit'],windowsHide:true})
        assert.equal(child.status,0,'Interrupted '+file)
      }finally{closeSync(fd)}
    }
    const r=JSON.parse(readFileSync(file,'utf8'))
    const key=[r.node,r.entry,r.runner,r.builds.map(b=>b.sha256),r.controls,r.valuesPerCall]
    identity??=key
    assert.deepEqual(key,identity)
    assert.equal(r.arm,name)
    assert(r.durationMs>=60000&&r.samples.length>=100&&r.samples.every(n=>Number.isFinite(n)&&n>0))
    const samples=r.samples.sort((x,y)=>x-y)
    row[name]={p50:median(samples),p95:samples[Math.ceil(samples.length*.95)-1],count:samples.length,
      durationMs:r.durationMs,copyBytes:r.copyBytesPerCall}
    console.log(i+1,name,row[name].p50)
  }
  rows.push(row)
}
const comparisons=[]
for(const [before,after] of [['direct','scalar'],['direct','simd'],['scalar','simd']]){
  const savings=rows.map(row=>100*(row[before].p50-row[after].p50)/row[before].p50)
  comparisons.push({before,after,savings,median:median(savings),min:Math.min(...savings),max:Math.max(...savings)})
}
const summary={identity,rows,comparisons,scope:'Single-threaded Node screening, no game or hardware qualification'}
console.log(comparisons)
if(mode!=='--read')writeFileSync(join(output,'summary.json'),JSON.stringify(summary,null,2))
