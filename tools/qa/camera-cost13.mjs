// Run after both isolated installs. Each observation starts a fresh Edge profile.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {installation,stats,verifyCombined,verifyPreview,previewDrawCosts} from './camera-samples13.mjs'

const [oldApp,newApp,folder,mode,...models]=process.argv.slice(2)
const stable=mode==='--stable-preview'
const plain=mode==='--plain-batches'
const allOn=mode==='--shared-all-on'
const shared=allOn||mode==='--shared-view-work'
if(mode&&!stable&&!plain&&!shared&&!['--resolution','--clock','--combined','--preview'].includes(mode))throw Error('Unknown comparison')
const preview=stable||mode==='--preview'
const modelHashes=models.map(path=>createHash('sha256').update(readFileSync(path)).digest('hex'))
if(preview)assert(models.length===4&&new Set(modelHashes).size===4,'Supply four different preview GLBs')
const resolution=mode==='--resolution'
const clock=mode==='--clock',combined=mode==='--combined'||plain||shared
if(!folder)throw Error('Supply baseline and candidate consumer folders and a new results directory')
const baseline=clock||resolution?undefined:await installation(oldApp,combined?'1.3.0':preview?'1.2.1':'1.1.0')
const expected=process.env.MAVERICK_CAMERA_CANDIDATE??'1.3.0'
assert.ok(['1.3.0','1.3.1','2.0.0'].includes(expected),'Unexpected camera candidate')
const candidate=await installation(newApp,expected)
if(combined)assert.notEqual(baseline.code,candidate.code,'Need distinct before and after renderer builds')
const target=resolve(folder)
mkdirSync(target,{recursive:true})
const runs=[]
const imageFailures=[],memoryFailures=[]
const suite=preview?'preview13':combined?'combined13':resolution?'density13':'cost13'
const fixture=createHash('sha256').update(readFileSync('packages/render3d/test/render-'+suite+'.mjs')).digest('hex')
// In a fresh browser the module graph can fail to fetch before any frame is
// submitted. Keep that launch failure and retry only this pre-measurement case.
function launch(flags,env,file){
  for(let attempt=0;;attempt++){
    try{
      return execFileSync(process.execPath,['packages/render3d/test/browser.mjs','--render-suite='+suite,...flags],
        {encoding:'utf8',maxBuffer:8*1024*1024,env})
    }catch(error){
      if(attempt||!String(error.stderr).includes('Failed to fetch dynamically imported module: http://127.0.0.1:'))throw error
      writeFileSync(file+'.import-'+Date.now()+'.log',error.stderr,{flag:'wx'})
      console.error('Import failed before measurement. Retrying in a fresh browser.',file)
    }
  }
}
const references=new Map()
for(let round=1;round<=5;round++){
  const arms=preview?['forward','reverse'].flatMap(order=>['before','after'].flatMap(side=>
    (order==='forward'?['off','on']:['on','off']).flatMap(state=>models.map((_,i)=>[side,i,state,order].join('-'))))):
    combined?[1,6].flatMap(n=>(plain||allOn?['all']:['all','hair','fog','shadows','feeds','particles','fallback'])
    .flatMap(off=>['before','after'].map(side=>[side,n,off].join('-')))):
    clock?['idle','simulation','draw','finish']:resolution?['native','half']:['baseline','fallback','local']
  if(round%2===0){
    // Keep the named off/on order and original actor order in preview runs.
    if(preview)arms.forEach((arm,i)=>arms[i]=arm.replace(/^(before|after)/,s=>s==='before'?'after':'before'))
    else arms.reverse()
  }
  for(const arm of arms){
    const {renderer,version,hash}=arm==='baseline'||arm.startsWith('before-')?baseline:candidate
    const [,count,off]=arm.split('-')
    const file=resolve(target,round+'-'+arm+'.json')
    if(!existsSync(file)){
      const flags=preview?[...(off==='on'?['--passes']:[]),...(stable&&arm.startsWith('after-')?['--stable-preview']:[])]:
        combined?['--profile',...(plain?['--plain-batches']:[]),...(shared&&arm.startsWith('after-')?['--shared-view-work']:[]),
          ...(count==='1'?['--solo']:[]),...(off==='all'?[]:['--off='+off])]:
        clock?['--clock='+arm]:resolution?['--time-'+arm]:arm==='local'?['--enhanced']:[]
      const raw=launch(flags,{...process.env,MAVERICK_RENDERER_DIST:renderer,
        ...(preview?{MAVERICK_SPEECH_FIXTURE:resolve(models[count])}:{})},file)
      const report=JSON.parse(raw)
      writeFileSync(file,JSON.stringify({round,arm,fixture,hash,version,report}),{flag:'wx'})
    }
    const saved=JSON.parse(readFileSync(file)),r=saved.report
    assert.equal(saved.fixture,fixture)
    assert.equal(saved.hash,hash)
    assert.equal(saved.arm,arm)
    assert.equal(saved.round,round)
    assert.equal(saved.version,version)
    if(arm!=='baseline'&&!preview)assert.equal(r.version,version)
    if(preview){
      assert.equal(r.digest,modelHashes[count])
      assert.equal(r.passes,off==='on')
      assert.equal(r.stable??false,stable&&arm.startsWith('after-'))
      verifyPreview(r)
      const reference={pixels:r.pixels,geometry:r.geometry,memory:r.memory}
      if(!references.has(count))references.set(count,reference)
      const first=references.get(count)
      assert.deepEqual(r.geometry,first.geometry,'Changed geometry '+arm)
      // Collect all observations before failing so a new vertex allocation
      // cannot hide timing, image, or resource regressions in later arms.
      if(r.memory.geometryBytes!==first.memory.geometryBytes||
         r.memory.textureBytesRGBA8!==first.memory.textureBytesRGBA8)
        memoryFailures.push({round,arm,expected:first.memory,actual:r.memory,displayBytes:r.display?.bytes??0})
      else assert.deepEqual(r.memory,first.memory,'Changed memory '+arm)
      const changed=r.pixels.flatMap((hash,i)=>hash===first.pixels[i]?[]:[i])
      if(!r.restored||changed.length)imageFailures.push({round,arm,changed,restored:r.restored,differences:r.differences})
      for(const [i,key] of ['frame','warm','submit','gpuMs','draws','programs'].entries())r[key]=stats(r.raw,i)
    }else if(clock)assert.equal(r.control,arm)
    else if(combined){
      verifyCombined(r)
      assert.equal(r.sharedViewWork??false,shared&&arm.startsWith('after-'))
      if(r.sharedViewWork&&count==='6'&&off==='all')assert(r.draws.p95<1000,'Shared camera work did not reduce submissions')
      assert.equal(r.plainBatches??false,plain)
      if(plain&&count==='6')assert(r.draws.p95<1000,'Expected instanced character submissions')
      assert.equal(r.count,Number(count))
      assert.equal(r.off??'all',off)
    }else if(resolution){
      assert.equal(r.resolution,arm==='native'?1:.5)
      assert.equal(r.hdr,runs[0]?.hdr??r.hdr)
      for(const [i,key] of ['frame','submit','gpuMs','draws','passes'].entries())r[key]=stats(r.raw,i)
    }else assert.equal(r.enhanced,arm==='local')
    assert(r.duration>=60000&&!r.short&&r.frame.n===r.raw.length)
    assert(r.gpu&&r.gpu===(runs[0]?.gpu??r.gpu)&&r.ua===(runs[0]?.ua??r.ua))
    const {raw,...metrics}=r
    runs.push({...metrics,round,arm})
    console.log(round,arm,'frame p95',r.frame.p95,'GPU p95',r.gpuMs?.p95??'unmeasured','submit p95',r.submit.p95)
  }
}
writeFileSync(resolve(target,(mode?.slice(2)??'summary')+'.json'),JSON.stringify(runs,null,2))
if(combined&&!plain){
  const misses=runs.filter(r=>r.arm.startsWith('after-')&&r.arm.endsWith('-all')&&!r.pass)
  assert.deepEqual(misses.map(r=>[r.round,r.arm,r.frame.p95,r.frame.p99]),[],
    'R13-04 candidate exceeded the all-on frame limits. See '+mode.slice(2)+'.json for every arm.')
}
if(preview){
  writeFileSync(resolve(target,'image-failures.json'),JSON.stringify(imageFailures,null,2))
  writeFileSync(resolve(target,'memory-failures.json'),JSON.stringify(memoryFailures,null,2))
  const costs=previewDrawCosts(runs)
  writeFileSync(resolve(target,'warm-draw.json'),JSON.stringify(costs,null,2))
  assert.equal(memoryFailures.length+imageFailures.length+costs.filter(row=>row.regressed).length,0,
    'Preview mismatch, see image-failures.json, memory-failures.json and warm-draw.json')
}
