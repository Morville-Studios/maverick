import assert from 'node:assert/strict'
import {test} from 'node:test'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {installation,verifyCombined,verifyPreview,previewDrawCosts} from './camera-samples13.mjs'

test('warm preview costs keep actors, preparation, order and five rounds separate',()=>{
  const runs=[]
  for(let round=1;round<=5;round++)for(let i=0;i<4;i++)for(const mode of ['off','on'])
    for(const order of ['forward','reverse'])for(const side of ['before','after']){
      const arm=[side,i,mode,order].join('-')
      const slower=arm==='after-1-off-reverse'&&round!==2||arm==='after-2-on-forward'&&round===5
      runs.push({round,arm,warm:{p95:slower?1.25:1}})
    }
  const rows=previewDrawCosts(runs.reverse())
  assert.equal(rows.length,16)
  assert.deepEqual(rows.filter(r=>r.regressed).map(r=>r.profile),['1-off-reverse'])
  assert.deepEqual(rows.find(r=>r.profile==='2-on-forward').slowerRounds,[5])
  assert.throws(()=>previewDrawCosts(runs.slice(1)),/Missing/)
  assert.throws(()=>previewDrawCosts([...runs,runs[0]]),/duplicate/)
  runs[0].warm.p95=null
  assert.throws(()=>previewDrawCosts(runs),/Invalid draw/)
})

test('camera comparisons reject mismatched versions and distinguish a stamp from a code change',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'maverick-camera-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  function fixture(name,version,stamp,code='export const draw=1'){
    const app=join(dir,name),pkg=join(app,'node_modules/@morvillestudios/maverick')
    const renderer=join(pkg,'dist/render3d')
    mkdirSync(join(renderer,'cinematic'),{recursive:true})
    writeFileSync(join(pkg,'package.json'),JSON.stringify({version,type:'module'}))
    writeFileSync(join(renderer,'draw.js'),code)
    if(stamp)writeFileSync(join(renderer,'cinematic/version.js'),'export const rendererVersion3D='+JSON.stringify(stamp))
    return installation(app,version)
  }
  await fixture('historical','1.2.1')
  await assert.rejects(fixture('stale','1.3.1','1.3.0'),/Renderer version mismatch/)
  const base=await fixture('base','1.3.0','1.3.0')
  const stamped=await fixture('stamp','1.3.1','1.3.1')
  assert.notEqual(base.hash,stamped.hash)
  assert.equal(base.code,stamped.code)
  const changed=await fixture('changed','1.3.1','1.3.1','export const draw=2')
  assert.notEqual(base.code,changed.code)
})

test('preview comparisons reject missing costs, truncated frames and incorrect restored flags',()=>{
  const a='a'.repeat(64),b='b'.repeat(64)
  const r={
    load:10,prepare:5,first:2,total:17,short:false,duration:60000,
    raw:Array.from({length:3000},()=>[20,6,5,null,34,24]),
    pixels:[a,b,a,a,b,a,b],geometry:[a,b,a,a,b,b,b],restored:true,
    memory:{geometryBytes:120,textureBytesRGBA8:1000}
  }
  verifyPreview(r)
  // Valid failures must reach the image report instead of being discarded.
  verifyPreview({...r,pixels:[a,b,a,a,b,a,a],restored:false})
  for(const bad of [
    {load:undefined},{prepare:-1},{first:NaN},{total:15},{raw:[]},{duration:61000},
    {raw:[[60000,null,4,null,1,2]]},{raw:[[60000,1,1,-1,1,2]]},
    {raw:[[60000,1,1,null,0,2]]},{memory:{}},{short:true},
    {pixels:Array(7).fill(a)},{geometry:[a,b,a,a,b,b,a]},
    {pixels:[a,b,a,a,b,a,a]},{pixels:[a,b,a,a,b,'',b]}
  ])assert.throws(()=>verifyPreview({...r,...bad}))
})

function fixture(interval=16){
  const n=4000
  const constant=value=>({n,p50:value,p95:value,p99:value})
  return {
    sha256:'1b5025406521112875666417610d4d9ee315b28a08c56a509e2f1340ad587522',
    width:1920,height:1080,shadowSize:1024,samples:12,resolution:.5,
    feeds:[[320,180],[320,180]],offline:{n:12,p50:15,p95:17,p99:17},duration:n*interval,
    prepareMs:1250,firstDrawMs:6,
    raw:Array.from({length:n},()=>[interval,8,null,284,7,48]),
    frame:constant(interval),submit:constant(8),gpuMs:{...constant(null),n:0},
    draws:constant(284),passes:constant(7),programs:constant(48),pass:true
  }
}

test('resumed comparisons require preparation, first draw and complete offline timing',()=>{
  const r=fixture()
  for(const incomplete of [
    {prepareMs:undefined},{firstDrawMs:-1},{offline:{n:12}},
    {offline:{...r.offline,p50:20}},{offline:{...r.offline,p99:Infinity}},
    {offline:{...r.offline,p99:18}}
  ])assert.throws(()=>verifyCombined({...r,...incomplete}),/timing/)
})

test('combined timing accepts the p95 limit and preserves unmeasured GPU time',()=>{
  const r=fixture(16.67)
  verifyCombined(r)
  r.raw[0][2]=9
  assert.throws(()=>verifyCombined(r),/gpuMs/)
  r.gpuMs={n:1,p50:9,p95:9,p99:9}
  verifyCombined(r)
})

test('a genuine miss remains reportable but cannot be marked passing',()=>{
  const r=fixture(17)
  assert.throws(()=>verifyCombined(r),/verdict/)
  r.pass=false
  verifyCombined(r)
  const tail=fixture()
  for(const row of tail.raw.slice(-41))row[0]=26
  tail.duration+=410
  assert.throws(()=>verifyCombined(tail),/frame summary/)
  tail.frame.p99=26
  assert.throws(()=>verifyCombined(tail),/verdict/)
})

test('reject shortened runs, missing draws and a substituted scene',()=>{
  const r=fixture()
  assert.throws(()=>verifyCombined({...r,duration:60000}),/duration/)
  assert.throws(()=>verifyCombined({...r,sha256:'replacement'}))
  assert.throws(()=>verifyCombined({...r,resolution:.25}))
  r.raw[0][3]=0
  assert.throws(()=>verifyCombined(r),/draw/)
})
