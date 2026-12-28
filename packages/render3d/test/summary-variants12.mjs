// Read the ten fresh browser launches produced by matched-variants12.mjs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'

const input=process.argv[2]
const read=file=>readFileSync(resolve(input,file))
const digest=data=>createHash('sha256').update(data).digest('hex')
const metadata=JSON.parse(read('metadata.json'))
const presentation=process.argv.includes('--presentation')
const suite=presentation?'presentation12':'variants12'
for(const [field,file] of [['fixture','render-'+suite+'.mjs'],['harness','browser.mjs']])
  assert.equal(digest(readFileSync(new URL(file,import.meta.url))),metadata[field])
assert.equal(metadata.builds.A===metadata.builds.B,presentation)
const rounded=n=>Math.round(n*1e4)/1e4
const stats=data=>{
  if(!data.length)return null
  assert(data.every(n=>Number.isFinite(n)&&n>=0))
  const sorted=[...data].sort((a,b)=>a-b)
  const q=p=>rounded(sorted[Math.ceil(p*sorted.length)-1])
  return {count:data.length,p50:q(.5),p95:q(.95),p99:q(.99)}
}
const pairs=[]
let reference,prior=0
for(let i=1;i<=5;i++){
  const pair={}
  for(const arm of i%2?'AB':'BA'){
    const file=i+arm+'.json',data=read(file)
    const result=JSON.parse(data)
    const {started,variants,light,trial}=result
    const time=Date.parse(started)
    assert(time>prior)
    prior=time
    if(presentation){
      assert.equal(result.aligned,arm==='B')
      reference??=result.browser
      assert.equal(result.browser,reference)
      const observation=(capture,width,height)=>{
        const {bytes,copies,draws,durationMs,intervalMs,cpuMs,gpuMs,firstMs}=capture
        assert.deepEqual([capture.width,capture.height],[width,height])
        assert.equal(intervalMs.length,cpuMs.length)
        assert.ok(intervalMs.length>=120&&intervalMs.every(v=>v>0))
        assert(Math.abs(intervalMs.reduce((a,b)=>a+b,0)-durationMs)<.01)
        assert.equal(draws,arm==='A'?1:2)
        assert.equal(copies,arm==='A'?0:1)
        assert.equal(bytes,copies*width*height*4)
        const delivery=stats(intervalMs)
        return {width,height,durationMs:rounded(durationMs),bytes,draws,copies,firstMs:rounded(firstMs),
          cpu:stats(cpuMs),gpu:stats(gpuMs),delivery,withinFrameLimits:delivery.p95<=16.67&&delivery.p99<=25}
      }
      assert.ok(result.full.durationMs>=60000)
      pair[arm]={file,sha256:digest(data),started,full:observation(result.full,1920,1080),
        resized:observation(result.resized,1280,720)}
      continue
    }
    const {seconds,hashes,delivery,submit,gpuMs,warm,first,programs,memory}=trial
    assert(seconds>=60&&submit.length===delivery.length&&submit.length%120===0)
    assert(Math.abs(delivery.reduce((a,b)=>a+b,0)-seconds*1000)<.01)
    assert(hashes.length===26&&hashes.every(h=>/^[a-f0-9]{64}$/.test(h)))
    reference??={hashes,effects:light.effects}
    assert.deepEqual({hashes,effects:light.effects},reference)
    assert.equal(variants.equivalent,0)
    assert.equal(variants.repeated,arm==='A'?10:0)
    assert.deepEqual(light.fixed,arm==='A'?{shadows:120,faces:720}:{shadows:0,faces:0})
    assert.deepEqual(programs,warm.programs)
    assert.deepEqual(memory,warm.memory)
    pair[arm]={file,sha256:digest(data),started,seconds,firstMs:rounded(first),warmMs:rounded(warm.elapsed),
      submit:stats(submit),delivery:stats(delivery),gpuMs:gpuMs.map(stats),programs,memory}
  }
  if(presentation){
    const difference=(a,b)=>({bytes:b.bytes-a.bytes,draws:b.draws-a.draws,
      cpuP95:rounded(b.cpu.p95-a.cpu.p95),gpuP95:b.gpu&&a.gpu?rounded(b.gpu.p95-a.gpu.p95):null,
      intervalP95:rounded(b.delivery.p95-a.delivery.p95)})
    pairs.push({...pair,full:difference(pair.A.full,pair.B.full),resized:difference(pair.A.resized,pair.B.resized)})
    continue
  }
  const compare=field=>{
    const a=pair.A[field].p95,b=pair.B[field].p95
    return {savedMs:rounded(a-b),savedPercent:a===0?null:rounded(100*(a-b)/a)}
  }
  pairs.push({...pair,submit:compare('submit'),delivery:compare('delivery')})
}
if(presentation){
  const allWithinFrameLimits=pairs.every(p=>p.B.full.withinFrameLimits&&p.B.resized.withinFrameLimits)
  console.log(JSON.stringify({metadata,browser:reference,pairs,allWithinFrameLimits},null,2))
  process.exitCode=allWithinFrameLimits?0:1
}else{
const median=field=>pairs.map(p=>p[field].savedMs).sort((a,b)=>a-b)[2]
const wins=pairs.filter(p=>p.submit.savedMs>0).length
console.log(JSON.stringify({metadata,pairs,submitWins:wins,medianSubmitSavedMs:median('submit'),
  medianDeliverySavedMs:median('delivery'),fixtureGate:wins>=4&&median('submit')>0},null,2))
}
