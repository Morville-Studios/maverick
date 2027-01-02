// Offline only. Read the complete saved series and reject mismatched arms.
// A consistent comparison does not imply a performance or visual approval.
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {summary,checkReplacement,chunkBytes,referenceSet} from './gpu14-result.mjs'

const [candidate,...games]=process.argv.slice(2)
assert.ok(candidate&&/^[a-z0-9-]+$/i.test(candidate)&&games.length,'Supply candidate label and games')
const root=path.resolve(process.env.M14_ISOLATED==='1'?'.artifacts/gpu14-isolated':'.artifacts/gpu14-browser')
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const rounded=n=>Number.isFinite(n)?+n.toFixed(3):null
const median=values=>values.every(Number.isFinite)?rounded(summary(values)[0]):null

function sizes(base,build){
  const dist=path.join(base,'dist')
  const files=fs.readdirSync(dist,{recursive:true}).filter(f=>f.endsWith('.js'))
  const chunks=files.map(f=>fs.readFileSync(path.join(dist,f)))
  if(build.bundles){
    const digests=Object.fromEntries(files.map((f,i)=>[f,createHash('sha512').update(chunks[i]).digest('base64')]))
    assert.deepEqual(digests,build.bundles,'Different bundle')
  }
  const result=chunkBytes(chunks)
  for(const key of Object.keys(result))if(build[key]!==undefined)assert.equal(result[key],build[key],key)
  return {...result,hashesVerified:!!build.bundles}
}

function arm(game,rows,probe){
  const build=rows[0].build
  const label=build.name
  const base=path.join(root,label,game)
  const result=probe.result
  const phase=p=>p?{frames:p.frames,draws:p.draws??0,canvasUploads:p.canvasUploads??0,
    full:p.frameUpload??0,visibleCopies:p.visibleCopy??0,gpuCopies:p.gpuCopy??0,
    crossUploads:p.gpuUpload??0,links:p.linkProgram??0,textureCreates:p.createTexture??0,
    textureDeletes:p.deleteTexture??0,targetCreates:p.createFramebuffer??0,targetDeletes:p.deleteFramebuffer??0}:null
  const stats=metric=>rows.every(r=>r[metric])?[0,1,2].map(i=>median(rows.map(r=>r[metric][i]))):null
  const mib=fn=>median(rows.map(r=>fn(r)/1048576))
  return {
    version:build.version,integrity:build.integrity,...sizes(base,build),
    frame:stats('frame'),cpu:stats('cpu'),gpu:stats('gpu'),
    above25ms:rows.map(r=>r.above25ms),frames:rows.map(r=>r.frames),
    startup:summary(rows.map(r=>r.readyMs)).map(rounded),
    capture:summary(rows.map(r=>r.captures.active)).map(rounded),
    dedicatedMiB:mib(r=>r.memory.active.dedicated),sharedMiB:mib(r=>r.memory.active.shared),
    peakSumMiB:mib(r=>r.memory.active.peakSum),peakHeapMiB:mib(r=>r.peakHeap),
    phases:probe.separatePhases?{launch:phase(result.setup),steady:phase(result),
      practice:phase(result.matchProbe),teardown:phase(result.teardown)}:null,
    probe:{samples:result.cpu.length,draws:result.draws,canvasUploads:result.canvasUploads??null,
      uploads:result.textureSubmissions??null,full:result.frameUpload??0,visibleCopies:result.visibleCopy??0,
      gpuContexts:result.gpuContexts,scheduledAfter:result.teardown?.scheduled??null,
      links:result.setup?.linkProgram??null,recoveries:result.recovery?.length??null}
  }
}

function report(game,directory){
  const rows=json(path.join(directory,'results.json'))
  assert.equal(rows.length,10,'Five matched pairs required')
  const baseline=rows[0].name
  assert.ok(['prior','prior121'].includes(baseline))
  const before=json(path.join(root,'reference',game,referenceSet(game,baseline),'receipt.json'))
  const folder=path.join(root,candidate,game)
  const proofs=fs.readdirSync(folder).filter(f=>f.startsWith('run-')).map(f=>path.join(folder,f,'receipt.json'))
    .filter(f=>fs.existsSync(f)).map(json).filter(p=>p.profile&&p.build?.integrity===rows[1].build.integrity)
    .filter(p=>baseline!=='prior121'||p.images121)
  assert.ok(proofs.length,'Missing corresponding browser proof')
  for(const receipt of proofs){
    assert.deepEqual(receipt.errors,[])
    assert.deepEqual(receipt.build.bundles,rows[1].build.bundles)
    checkReplacement(game,before,baseline==='prior'?receipt:{...receipt,images:receipt.images121})
  }
  const after=proofs[0]
  assert.equal(new Set(rows.map(r=>r.file)).size,10,'Repeated launch')
  for(const [i,row] of rows.entries()){
    const expected=[0,3].includes(i%4)?baseline:candidate
    assert.equal(row.name,expected,'Incorrect alternating order')
    assert.equal(row.pair,1+Math.floor(i/2))
    assert.equal(row.settings,rows[0].settings)
    assert.ok(row.elapsed>=60000&&!row.build.diagnostic)
    assert.deepEqual(row.build,rows[expected===baseline?0:1].build)
    assert.ok(/^run-[A-Za-z0-9_-]+$/.test(path.basename(row.file)))
    assert.equal(path.dirname(path.resolve(root,row.file)),path.resolve(root,expected,game))
    const raw=json(path.join(root,row.file,'receipt.json'))
    assert.deepEqual(raw.errors,[])
    assert.deepEqual(raw.build,row.build)
    assert.equal(raw.profile,false)
    assert.equal(raw.result.elapsed,row.elapsed)
    assert.equal(raw.result.scene,raw.info.id)
    assert.equal(raw.result.adapter,after.result.adapter)
    assert.equal(raw.browser.product,after.browser.product)
    assert.equal(raw.result.frame.length,row.frames)
    assert.equal(raw.result.gpu.length,row.gpuSamples)
    for(const metric of ['cpu','gpu','frame'])assert.deepEqual(summary(raw.result[metric]),row[metric],metric)
  }
  return {game,series:path.basename(directory),settings:JSON.parse(rows[0].settings),
    images:baseline==='prior'?after.images:after.images121,
    baseline:arm(game,rows.filter(r=>r.name===baseline),before),
    candidate:arm(game,rows.filter(r=>r.name===candidate),after)}
}
for(const game of games){
  assert.ok(['arena','cards','kungfu','circus','office3d'].includes(game))
  const base=path.join(root,candidate,game)
  const series=fs.readdirSync(base).filter(name=>name.startsWith('series-'))
  if(!series.length){console.error(game,'No timed series');process.exitCode=1}
  for(const name of series){
    try{console.log(JSON.stringify(report(game,path.join(base,name))))}
    catch(error){console.error(game,name,error.message);process.exitCode=1}
  }
}
