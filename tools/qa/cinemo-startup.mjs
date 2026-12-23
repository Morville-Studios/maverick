// Run from an isolated snapshot containing Cinemo's review files.
import {readFileSync, writeFileSync, unlinkSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'

const dir='studies/maverick13/'
const path=dir+'maverick-startup.mjs'
let source=readFileSync(dir+'bench.mjs','utf8')
function replace(pattern,withText){
  const next=source.replace(pattern,withText)
  assert.notEqual(next,source,'Check revision for '+pattern)
  source=next
}
replace(/const version = [\s\S]*?;/,`const version=JSON.parse(readFileSync("node_modules/@morvillestudios/maverick/package.json")).version;`)
replace('const before = heap()',`
    const proto=WebGL2RenderingContext.prototype;
    const original=proto.getProgramInfoLog;
    let programs=0, shaderWaitMs=0
    proto.getProgramInfoLog=function(...args){
      const start=performance.now()
      const result=original.apply(this,args)
      shaderWaitMs+=performance.now()-start
      programs++
      return result
    }
    const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
    const before = heap()`)
replace('const rows = [];',`
    const firstHash=await hash(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data)
    const firstPrograms=programs
    const firstShaderMs=shaderWaitMs
    proto.getProgramInfoLog=original
    const rows = [];`)
replace('actors: n,','actors: n, hash:await hash(baseline),')
replace('return { before, loadMs, firstMs, rows','return { before, loadMs, firstMs, firstHash, firstPrograms, firstShaderMs, rows')
replace('JSON.stringify({ version, edge, ...opened, ...runs }','JSON.stringify({ version, edge, ...opened, ...runs,totalMs:opened.openMs+runs.loadMs+runs.firstMs }')
// Diagnostic only. Yield between samples so the GPU timer can resolve.
// Do not mix these runs with the paired acceptance benchmarks.
const profile=process.argv.includes('--profile')
// Capture the full series separately. Hashing inside the sample loop changes timing.
const pictures=process.argv.includes('--pictures')
if(pictures){
  assert(!profile)
  replace('const baseline = draw(t).slice();','const baseline = draw(t).slice(), pictures=[];')
  replace('draw(t + (i - 12) / 24);','pictures.push(await hash(draw(t + (i - 12) / 24)));')
  replace('actors: n,','actors: n, pictures,')
  replace('"bench-"','"pictures-"')
}
if(profile){
  replace('const rows = [];',`
    const profiler = new rig.FrameProfiler3D(rig.view)
    const render = rig.bank.render
    let revision=0
    rig.bank.render=function(...args){
      return profiler.measure(++revision,()=>render.apply(this,args))
    }
    const rows = [];`)
  replace('ms.push(performance.now() - start);',`ms.push(performance.now() - start);
          await new Promise(requestAnimationFrame);`)
  replace('const sorted =',`await new Promise(requestAnimationFrame);
        const samples=profiler.report().samples.slice(-26);
        if(samples.length!==26)throw Error('Expected baseline, 24 warm draws and repeat');
        const sorted =`)
  replace('actors: n,','actors: n, samples:samples.slice(1,-1), capabilities:profiler.capabilities,')
  replace('v.dispose();','rig.bank.render=render;profiler.dispose();v.dispose();')
  replace('"bench-"','"profile-"')
}
const prepare=process.env.MAVERICK_PRECOMPILE==='1'
// Keep the opening shot behind the loading cover through two further presents.
// Do not touch the cast benchmark. Charge both draws and readbacks to startup.
if(process.env.MAVERICK_PREPARE_OPENING==='1'){
  assert(prepare&&!profile)
  replace('const firstMs = performance.now() - first;',`
    const openingStart=performance.now()
    for(let i=0;i<2;i++){
      v.draw(film,t,s)
      canvas.getContext("2d").getImageData(0,0,1,1)
    }
    const firstMs=performance.now()-first
    const openingMs=performance.now()-openingStart`)
  replace('firstMs, firstHash,','firstMs, openingMs, firstHash,')
}
const fixture=dir+'maverick-prepare.mjs'
if(prepare||profile){
  let browser=readFileSync(dir+'browser.mjs','utf8')
  const needle='{ capture, attachment }'
  assert.equal(readFileSync('src/viewport.ts','utf8').split(needle).length,2)
  assert.equal(browser.split('return code').length,2)
  replace('./browser.mjs','./maverick-prepare.mjs')
  if(prepare)browser=browser.replace('return code',
    'return code.replace("{ capture, attachment }","{ capture, attachment, precompile:true }")')
  if(profile){
    const key='window.rig = {bank,view,panels,sampleFrame,attachment};'
    assert.equal(browser.split(key).length,2)
    browser=browser.replace('return code',`return "import {FrameProfiler3D} from '@morvillestudios/maverick/production';" + code`)
      .replace(key, "window.rig = {bank,view,panels,sampleFrame,attachment,FrameProfiler3D};")
  }
  writeFileSync(fixture,browser,{flag:'wx'})
}
try{
  writeFileSync(path,source,{flag:'wx'})
  try{
    const run=spawnSync(process.execPath,[path],{stdio:'inherit'})
    assert.equal(run.status,0)
  }finally{unlinkSync(path)}
}finally{if(prepare||profile)unlinkSync(fixture)}
