// node .../matched-variants12.mjs ORIGINAL_DIST CANDIDATE_DIST RESULTS
// node .../matched-variants12.mjs DIST DIST RESULTS --presentation
import {spawnSync} from 'node:child_process'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const [a,b,dest]=process.argv.slice(2)
const presentation=process.argv.includes('--presentation')
const suite=presentation?'presentation12':'variants12'
const harness=fileURLToPath(new URL('./browser.mjs',import.meta.url))
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const source=dir=>digest(readdirSync(dir).filter(n=>n.endsWith('.js')).sort().map(n=>
  n+digest(readFileSync(resolve(dir,n)))).join('\n'))
const builds={A:source(a),B:source(b)}
if(presentation)assert.equal(builds.A,builds.B,'Measure the pass on one unchanged backend')
mkdirSync(dest,{recursive:true})
const metadata={node:process.version,platform:process.platform,builds,
  fixture:digest(readFileSync(new URL('./render-'+suite+'.mjs',import.meta.url))),
  harness:digest(readFileSync(harness))}
writeFileSync(resolve(dest,'metadata.json'),JSON.stringify(metadata,null,2),{flag:'wx'})
let reference
for(let pair=1;pair<=5;pair++)for(const arm of pair%2?'AB':'BA'){
  const dist=arm==='A'?a:b
  assert.equal(source(dist),builds[arm])
  const started=new Date().toISOString()
  console.log(started,pair,arm)
  const run=spawnSync(process.execPath,[harness,'--render-suite='+suite,'--trial12',
    ...(arm==='A'?[presentation?'--diagnostic-control':'--baseline11']:[])],{env:{...process.env,MAVERICK_RENDERER_DIST:resolve(dist)},
    windowsHide:true,encoding:'utf8',maxBuffer:16*1024*1024})
  const file=resolve(dest,pair+arm)
  if(run.status!==0){
    writeFileSync(file+'.failed.log',run.stderr+run.stdout)
    throw run.error??Error(run.stderr)
  }
  const result=JSON.parse(run.stdout)
  writeFileSync(file+'.json',JSON.stringify({started,...result}),{flag:'wx'})
  if(presentation){
    assert.equal(result.aligned,arm==='B')
    assert.ok(result.full.durationMs>=60000&&result.resized.intervalMs.length>=120)
    console.log(result.full.durationMs+' ms',result.full.intervalMs.length+' frames')
    continue
  }
  const {hashes,seconds,submit}=result.trial
  reference??=hashes
  assert.deepEqual(hashes,reference)
  assert.ok(seconds>=60)
  console.log(seconds+' s',submit.length+' frames',submit.sort((x,y)=>x-y)[Math.ceil(.95*submit.length)-1]+' ms p95')
}
