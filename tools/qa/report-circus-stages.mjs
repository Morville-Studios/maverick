// Default validates the frozen MAV-111 data. For current builds use
// --gpu <timing-directory> <profile-directory> <heap-directory>.
import fs from 'node:fs'
import path from 'node:path'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

const optimized=process.argv.includes('--optimized')
const gpu=process.argv[2]==='--gpu'
const dir=gpu?process.argv[3]:process.argv.slice(2).find(a=>a!=='--optimized')??'docs/benchmarks/mav111/l2'
const timingDir=optimized?path.join(dir,'optimized'):dir
const bytes=name=>fs.readFileSync(path.join(dir,name))
const read=(folder,name)=>{
  const raw=fs.readFileSync(path.join(folder,name))
  return JSON.parse(name.endsWith('.gz')?gunzipSync(raw):raw)
}
const data=name=>read(timingDir,name)
const hash=file=>createHash('sha256').update(bytes(file)).digest('hex')
const quantile=(values,q=.5)=>[...values].sort((a,b)=>a-b)[Math.floor(values.length*q)]
const rounded=n=>Number(n.toFixed(3))
const line=(...columns)=>console.log('| '+columns.join(' | ')+' |')
if(gpu)reportGPU()
else reportArchive()

function reportGPU(){
  const capture=data('stages.json.gz')
  const profile=read(process.argv[4],'stage-profile.json')
  const heap=read(process.argv[5],'heap.json')
  assert.equal(capture.samples.length,40)
  for(const report of [profile,heap]){
    assert.deepEqual(report.hashes,capture.hashes)
    assert.equal(report.browser.product,capture.browser.product)
  }
  assert.equal(heap.heap.length,8)
  assert.equal(profile.profiles.length,8)
  line('Stage','DPR','Build','Frame p50','p95','p99','CPU p95','GPU p95','Peak MB','Released MB','JS gzip B','RGB error','>12 %')
  line('---','---','---',...Array(10).fill('---:'))
  for(const stage of [4,5])for(const dpr of [4,2]){
    const match=s=>s.stage===stage&&s.dpr===dpr
    const runs=capture.samples.filter(match)
    assert.equal(new Set(runs.map(r=>r.gpu)).size,1)
    const refs=runs.filter(r=>r.variant==='before')
    for(const variant of ['before','after']){
      const same=s=>match(s)&&s.variant===variant
      const samples=runs.filter(same)
      assert.deepEqual(samples.map(s=>s.pair),[0,1,2,3,4])
      const digest=hash('stage'+stage+'-'+dpr+'-'+variant+'.png')
      const frames=[],cpu=[]
      for(const sample of samples){
        assert.equal(sample.hash,digest)
        assert.equal(sample.glError,0)
        assert.ok(sample.rows.slice(1).reduce((t,r)=>t+r[0],0)>=60000)
        const ref=refs[sample.pair].trace
        const n=Math.min(ref.length,sample.trace.length)
        assert.ok(n>=60)
        assert.deepEqual(ref.slice(0,n),sample.trace.slice(0,n))
        if(variant==='after')assert.ok(sample.diff.mean<2&&sample.diff.fraction<=.01)
        const elapsed=sample.rows.map(r=>r[0])
        frames.push([.5,.95,.99].map(p=>quantile(elapsed,p)))
        cpu.push(quantile(sample.rows.map(r=>r[1]+r[2]),.95))
      }
      const stats=profile.profiles.find(same)
      const memory=heap.heap.find(same)
      assert.equal(stats.input.length,20)
      assert.equal(stats.draws.length,200)
      assert.equal(memory.readings.length,6)
      assert.ok(memory.released.usedSize<memory.readings.at(-1).usedSize)
      line(stage,dpr,variant,...[0,1,2].map(i=>rounded(quantile(frames.map(f=>f[i])))),
        rounded(quantile(cpu)),stats.gpu.length?rounded(quantile(stats.gpu,.95)):'unavailable',
        rounded(Math.max(...samples.map(s=>s.peak))/1e6),rounded(memory.released.usedSize/1e6),
        stats.jsGzip,rounded(Math.max(...samples.map(s=>s.diff?.mean??0))),
        rounded(100*Math.max(...samples.map(s=>s.diff?.fraction??0))))
    }
  }
}

// The historical labels below belong to immutable result files only.
function reportArchive(){
const compat=data('compat.json.gz'),native=data('native.json.gz')
assert.equal(compat.browser.product,native.browser.product)
for(const [key,digest] of Object.entries(compat.hashes)){
  if(key.startsWith('/circus-before/'))assert.equal(native.hashes[key],digest)
}
for(const capture of [compat,native])assert.equal(capture.samples.length,40)
line('Stage','DPR','Path','p50','p95','p99','p95 range','Late %','Update p95','Other p95','Peak MB','RGB error','>12 %')
line('---','---','---',...Array(10).fill('---:'))
const profiles=[]
const previous=optimized?read(dir,'native.json.gz'):null
const previousProfile=optimized?read(dir,'native-profile.json'):null
const changes=[]

for(const stage of [4,5])for(const dpr of [4,2]){
  const name='stage'+stage+'-'+dpr
  const matches=s=>s.stage===stage&&s.dpr===dpr
  const refs=compat.samples.filter(s=>matches(s)&&s.variant==='before')
  assert.deepEqual(refs,native.samples.filter(s=>matches(s)&&s.variant==='before'))
  for(const variant of ['before','compat','native']){
    const isNative=variant==='native'
    const capture=isNative?native:compat
    const runs=capture.samples.filter(s=>matches(s)&&s.variant===variant)
    const digest=hash(name+(isNative?'-native':'')+'.png')
    assert.deepEqual(runs.map(s=>s.pair),[0,1,2,3,4])
    const p95=[],missed=[]
    for(const run of runs){
      assert.equal(run.renderer,variant==='before'?'canvas2d':'external')
      assert.equal(run.hash,digest)
      if(isNative)assert.ok(run.diff.mean<2&&run.diff.fraction<.02)
      const trace=refs[run.pair].trace
      const n=Math.min(trace.length,run.trace.length)
      assert.ok(n>=60)
      assert.deepEqual(run.trace.slice(0,n),trace.slice(0,n))
      const dt=run.rows.map(row=>row[0])
      assert.ok(dt.slice(1).reduce((a,b)=>a+b,0)>=60000)
      const metrics=[0,1,2].map(i=>[.5,.95,.99].map(p=>rounded(quantile(run.rows.map(row=>row[i]),p))))
      assert.deepEqual(metrics,run.metrics)
      p95.push(metrics[0][1])
      missed.push(dt.filter(t=>t>16.67).length*100/dt.length)
    }
    const median=(i,j)=>quantile(runs.map(r=>r.metrics[i][j]))
    line(stage,dpr,variant,median(0,0),median(0,1),median(0,2),Math.min(...p95)+' to '+Math.max(...p95),
      rounded(quantile(missed)),median(1,1),median(2,1),rounded(Math.max(...runs.map(s=>s.peak))/1e6),
      rounded(Math.max(...runs.map(s=>s.diff?.mean??0))),rounded(Math.max(...runs.map(s=>s.diff?.fraction??0))*100))
    const diagnostic=data(isNative?'native-profile.json':'compat-profile.json')
    const p=diagnostic.profiles.find(s=>matches(s)&&s.variant===variant)
    assert.equal(p.input.length,20)
    assert.equal(p.draws.length,200)
    if(optimized&&variant!=='before'){
      assert.equal(capture.browser.product,previous.browser.product)
      assert.equal(capture.browser.product,diagnostic.browser.product)
      assert.deepEqual(capture.samples.filter(s=>matches(s)&&s.variant==='before'),previous.samples.filter(s=>matches(s)&&s.variant==='before'))
      assert.equal(diagnostic.hashes['dist/browser/index.js'],capture.hashes['dist/browser/index.js'])
      for(const [key,digest] of Object.entries(capture.hashes)){
        if(key.startsWith('/circus-'))assert.equal(diagnostic.hashes[key],digest)
      }
      assert.ok(runs.every(run=>run.gpu===previous.samples.find(s=>s.variant==='native').gpu))
      assert.ok(median(0,1)<16.67,'60 Hz p95 budget')
      if(isNative){
        const old=previousProfile.profiles.find(s=>matches(s)&&s.variant==='native')
        const peak=rows=>Math.max(...rows.map(s=>s.peak))
        const prior=peak(previous.samples.filter(s=>matches(s)&&s.variant==='native'))
        const current=peak(runs)
        assert.ok(p.allocations<old.allocations,'Native allocations')
        changes.push([stage,dpr,rounded(old.allocations/1e6),rounded(p.allocations/1e6),rounded(prior/1e6),rounded(current/1e6)])
      }
    }
    profiles.push([stage,dpr,variant,p.jsGzip,rounded(p.load),rounded(quantile(p.input,.95)),
      quantile(p.draws),rounded(p.allocations/1e6),p.gpu.length?rounded(quantile(p.gpu)):'n/a'])
  }
}
console.log()
line('Stage','DPR','Path','JS gzip B','First frame','Input p95','Calls','Alloc MB','GPU')
line('---','---','---',...Array(6).fill('---:'))
for(const row of profiles)line(...row)
if(optimized){
  console.log()
  line('Stage','DPR','Old allocated MB','New allocated MB','Old peak MB','New peak MB')
  line('---','---','---:','---:','---:','---:')
  for(const row of changes)line(...row)
  const heap=data('heap.json')
  assert.equal(heap.browser.product,native.browser.product)
  assert.equal(heap.heap.length,12)
  for(const [name,digest] of Object.entries(native.hashes)){
    if(name.startsWith('/circus-'))assert.equal(heap.hashes[name],digest,name)
  }
  for(const [name,digest] of Object.entries(previous.hashes)){
    if(name.startsWith('/circus-compat/'))assert.equal(heap.hashes[name.replace('/circus-compat/','/circus-prior/')],digest,name)
  }
  console.log()
  line('Stage','DPR','Path','Sampled peak MB','Live heap MB','Buffers MB','After unmount MB')
  line('---','---','---','---:','---:','---:','---:')
  for(const stage of [4,5])for(const dpr of [4,2])for(const variant of ['before','prior','native']){
    const row=heap.heap.find(s=>s.stage===stage&&s.dpr===dpr&&s.variant===variant)
    assert.equal(row.readings.length,6)
    const last=row.readings.at(-1)
    assert.ok(last.usedSize>row.released.usedSize)
    line(stage,dpr,variant,...[Math.max(...row.readings.map(r=>r.peak)),last.usedSize,last.backingStorageSize,
      row.released.usedSize].map(value=>rounded(value/1e6)))
  }
}
const exportsQA=data('exports.json')
assert.equal(Object.keys(exportsQA.workloads).length,24)
console.log()
line('Template','Effects','Canvas ZIP B','Native ZIP B','RGBA error','>12 %')
line('---','---','---:','---:','---:','---:')
for(const template of ['blank','starter','platformer','top-down','isometric','visual-game']){
  for(const suffix of ['','-effects']){
    const [canvas,native]=['canvas','native'].map(backend=>{
      const key=template+'-'+backend+suffix
      assert.equal(hash(key+'.png'),exportsQA.frames[key])
      const result=exportsQA.workloads[key]
      assert.equal(result.surfaces,1)
      return result
    })
    assert.equal(canvas.backend,'canvas2d')
    assert.equal(native.backend,'external')
    assert.equal(native.gl,0)
    assert.deepEqual(native.trace,canvas.trace)
    assert.ok(native.mean<2&&native.fraction<.02)
    line(template,suffix?'yes':'no',canvas.bytes,native.bytes,rounded(native.mean),rounded(100*native.fraction))
  }
}
}
