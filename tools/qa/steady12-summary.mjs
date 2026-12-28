import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const stats=values=>{
  if(!values.length)return null
  assert(values.every(x=>Number.isFinite(x)&&x>=0),'Invalid sample')
  values.sort((a,b)=>a-b)
  const quantile=q=>values[Math.ceil(values.length*q)-1]
  return {count:values.length,p50:quantile(.5),p95:quantile(.95),p99:quantile(.99)}
}

export function summarize(raw){
  const {samples,columns,...meta}=raw
  assert.equal(meta.smoke,false)
  assert(meta.durationMs>=60000&&Number.isFinite(meta.durationMs))
  assert.deepEqual(columns,['frameMs','workMs','updateMs','gpuMs','draws','triangles'])
  assert(samples.length>=120&&samples.every(row=>row.length===columns.length&&row[0]>0))
  assert(Math.abs(samples.reduce((s,row)=>s+row[0],0)-meta.durationMs)<.01,'Incomplete intervals')
  const metrics=Object.fromEntries(columns.map((name,i)=>[name,stats(samples.map(r=>r[i]).filter(x=>x!==null))]))
  return {...meta,metrics}
}

export function readSteady(directory,name){
  const bytes=readFileSync(join(directory,name+'.json'))
  const summary=summarize(JSON.parse(bytes.toString().trim().split('\n').at(-1)))
  assert.equal(summary.case,name==='characters'?'six-walkers':name)
  return {...summary,rawSha256:hash(bytes)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const directory=process.argv[2]
  console.log(JSON.stringify(['starter','characters'].map(name=>readSteady(directory,name)),null,2))
}
