// Run against the staged renderer or point MAVERICK_RENDERER_DIST at an installed dist/render3d.
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const baseline=process.argv.includes('--baseline11')
const renderer=resolve(process.env.MAVERICK_RENDERER_DIST??'dist/render3d')
const path=resolve('.artifacts/portrait11',baseline?'baseline':'candidate')
mkdirSync(path,{recursive:true})
const suite='packages/render3d/test/render-portrait11.mjs'
const hash=files=>{
  const digest=createHash('sha256')
  for(const file of files)digest.update(readFileSync(file))
  return digest.digest('hex')
}
const build=hash(readdirSync(renderer,{recursive:true}).filter(p=>p.endsWith('.js')).sort().map(p=>resolve(renderer,p)))
const child=spawnSync(process.execPath,['packages/render3d/test/browser.mjs','--render-suite=portrait11',
  ...(baseline?['--baseline11']:[])],{encoding:'utf8',windowsHide:true,maxBuffer:48*1024*1024,
  env:{...process.env,MAVERICK_TEST_GPU:process.env.MAVERICK_TEST_GPU??'hardware'},
  stdio:['ignore','pipe','pipe']})
if(child.error)throw child.error
if(child.status!==0)throw Error(child.stderr||'Portrait browser failed '+child.status)
assert.doesNotMatch(child.stderr,/WebGLProgram|Shader Error|GL_INVALID|THREE\..*ERROR/i)
if(child.stderr)process.stderr.write(child.stderr)
const result=JSON.parse(child.stdout.trim().split(/\r?\n/).at(-1))
assert.equal(result.baseline,baseline)
assert.equal(result.reports.length,baseline?15:60)
assert.equal(result.scheduled.length,baseline?0:135)
for(const [name,png] of Object.entries(result.pictures)){
  assert.match(name,/^[a-zA-Z]+-[a-z]+-[a-zA-Z]+$/)
  writeFileSync(resolve(path,name+'.png'),Buffer.from(png.split(',')[1],'base64'))
}
delete result.pictures
Object.assign(result,{build,suite:hash([suite])})
const previous=resolve('.artifacts/portrait11/baseline/result.json')
if(!baseline&&existsSync(previous)){
  const reference=JSON.parse(readFileSync(previous,'utf8'))
  if(reference.suite===result.suite&&reference.renderer===result.renderer&&reference.ua===result.ua){
    const legacy=result.reports.filter(r=>r.quality==='legacy')
    for(const [index,row] of legacy.entries())assert.deepEqual(row.hashes,reference.reports[index].hashes,
      'Legacy output changed '+row.tier+' '+row.pixels)
    result.matchedLegacy=reference.build
  }else console.warn('Baseline harness or device differs. Capture again for matching legacy checks.')
}
writeFileSync(resolve(path,'result.json'),JSON.stringify(result,null,2))
if(!baseline)gallery()
console.log(JSON.stringify({build,rows:result.reports.length,shots:Object.keys(result.shots).length,
  backend:result.backend,renderer:result.renderer,matchedLegacy:result.matchedLegacy,path}))

// A local comparison sheet. No image resampling, external scripts or production dependencies.
function gallery(){
  const items=[]
  for(const tier of Object.keys(result.assets)){
    for(const name of tier==='original'?Object.keys(result.shots):['neutral']){
      const image=profile=>'<img alt="'+profile+' '+tier+' '+name+'" src="'+tier+'-'+profile+'-'+name+'.png">'
      items.push('<section><h2>'+tier+' / '+name+'</h2>'+image('legacy')+image('quality')+'</section>')
    }
  }
  const html=`<!doctype html><meta charset="utf-8"><title>Celia v21 · Maverick 1.1.0</title>
<style>
body{margin:1.6rem auto;padding:0 1rem;max-width:850px;background:#161d2a;color:#eef5ff;font:16px/1.5 system-ui}
header,section{display:grid;grid-template-columns:1fr 1fr;gap:8px;justify-items:center}
header{position:sticky;top:0;background:#202b40;padding:1em;color:#b3dffb}
h2{font-size:1.1rem;grid-column:1/-1}img{max-width:100%}
</style><h1>Celia Leung v21</h1>
<p>WebGL2 · High resolution · Matched lighting, lens and frame. The legacy and enhanced materials share the same source hair. Skin and eye changes are intentional. Review the face and hair in motion separately.</p>
<header><strong>Original materials</strong><strong>Portrait · Quality</strong></header>
${items.join('\n')}<p><a href="result.json">Recorded measurements</a></p>`
  writeFileSync(resolve(path,'review.html'),html)
}
