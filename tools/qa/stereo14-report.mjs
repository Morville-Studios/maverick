// Summarize a complete local series without replacing a failed launch with a retry.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {summary} from './gpu14-result.mjs'

const faces=['L','R'].flatMap(eye=>['right','left','up','down','front'].map(face=>eye+'/'+face))
const bytes=1920*1920*4*faces.length
const finite=n=>Number.isFinite(n)&&n>=0

function measure({rows,measured}){
  assert.ok(measured>=60000&&measured===rows.reduce((sum,row)=>sum+row.ms,0),'incomplete timed arm')
  const detailed=rows.some(row=>['setup','submit','calls'].some(key=>key in row))
  for(const row of rows){
    assert.equal(row.bytes,bytes)
    assert.ok([row.ms,row.setupMs,row.totalGpuMs].every(finite),'missing timing')
    for(const samples of detailed?[row.wall,row.gpu,row.setup,row.submit,row.calls]:[row.wall,row.gpu]){
      assert.ok(samples?.length===faces.length&&samples.every(finite),'missing face timing or draw count')
    }
    if(detailed){
      assert.ok(row.calls.every(Number.isInteger),'invalid draw count')
      assert.equal(row.calls.reduce((a,b)=>a+b,0),row.draws,'inconsistent draws')
      assert.equal(row.setup.reduce((a,b)=>a+b,0),row.setupMs,'inconsistent setup')
    }
    assert.ok(Math.abs(row.gpu.reduce((a,b)=>a+b,0)-row.totalGpuMs)<1e-6,'inconsistent GPU sum')
  }
  return {
    groups:rows.length,measured,detailed,
    group:summary(rows.map(row=>row.ms)),
    setup:summary(rows.map(row=>row.setupMs)),
    gpu:summary(rows.map(row=>row.totalGpuMs)),
    views:Object.fromEntries(faces.map((face,i)=>[face,{
      setup:detailed?summary(rows.map(row=>row.setup[i])):null,
      submit:detailed?summary(rows.map(row=>row.submit[i])):null,
      calls:detailed?summary(rows.map(row=>row.calls[i])):null,
      wall:summary(rows.map(row=>row.wall[i])),
      gpu:summary(rows.map(row=>row.gpu[i]))
    }]))
  }
}

function profile(run){
  return {adapter:run.adapter,expected:run.expected,motion:run.motion,state:run.control.state}
}

export function reviewStereoSeries(read,baseline){
  let reference=baseline&&profile(baseline)
  const results=[]
  for(let i=1;i<=5;i++){
    const reverse=i%2===0
    const file=i+'-'+(reverse?'reverse':'forward')+'.log'
    try{
      const run=read(file)
      assert.ok(run.size===1920&&run.precise===true&&run.buffered===true&&run.diagnostic===false,'wrong profile')
      assert.ok(run.adapter&&!/swiftshader|software/i.test(run.adapter),'hardware required')
      assert.equal(run.restored,2)
      assert.equal(run.cycles.length,10)
      for(const cycle of run.cycles)assert.deepEqual(cycle,run.cycles[0])
      assert.equal(run.edges.length,16)
      assert.ok(run.edges.every(e=>finite(e.mean)&&e.mean<=2&&finite(e.above12)&&e.above12<=.01),'seam')
      assert.deepEqual(run.motion.map(m=>m.frame),[0,1,2,3,4822])
      for(const m of run.motion)assert.equal(m.seconds,m.frame/24,'motion clock')
      assert.equal(new Set(run.motion.map(m=>m.hashes.join(','))).size,5,'frozen movement')
      for(const hashes of [run.expected,...run.motion.map(m=>m.hashes)]){
        assert.ok(hashes.length===faces.length&&hashes.every(Number.isInteger)&&new Set(hashes).size>5,'invalid images')
      }
      assert.ok(Number.isInteger(run.control.state),'missing simulation hash')
      for(const sample of [run.control,run.independent,run.shared]){
        assert.deepEqual(sample.timings.map(t=>t.panel),faces)
        assert.deepEqual(sample.hashes,run.expected)
        assert.equal(sample.state,run.control.state)
      }
      assert.deepEqual(run.trials.map(t=>t.grouped),[reverse,!reverse])
      const independent=measure(run.trials[Number(reverse)])
      const shared=measure(run.trials[Number(!reverse)])
      reference??=profile(run)
      assert.deepEqual(profile(run),reference,'different adapter, state or captured images across launches')
      const slowerFaces=faces.filter(f=>shared.views[f].wall[1]>independent.views[f].wall[1])
      results.push({file,independent,shared,slowerFaces,peak:run.peak})
    }catch(error){
      results.push({file,error:error?.message||'invalid receipt'})
    }
  }
  return results
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const results=reviewStereoSeries(file=>{
    const text=readFileSync(join(process.argv[2],file),'utf8').trim()
    if(!text.startsWith('{'))throw Error(text.split(/\r?\n/).find(line=>/^Error:/.test(line))??'no completed capture')
    return JSON.parse(text)
  },process.argv[3]?JSON.parse(readFileSync(process.argv[3],'utf8')):undefined)
  console.log(JSON.stringify(results))
  if(results.some(r=>r.error||!r.independent.detailed||!r.shared.detailed||
    r.slowerFaces.length||r.shared.group[1]>r.independent.group[1]))process.exitCode=1
}
