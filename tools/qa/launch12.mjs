// Five separate cold launches of each schedule in each request order.
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
import {passesLaunchOrder} from './launch-gate12.mjs'

const [, ,root,out]=process.argv
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const fixture='packages/render3d/test/render-readiness12.mjs'
const shadowOnly=process.argv.includes('--shadow-only')
const looks=process.argv.includes('--looks')
const uniforms=looks||process.argv.includes('--uniforms')
const dual=uniforms||process.argv.includes('--dual')
const lifetime=dual||process.argv.includes('--lifetime')
const matched=lifetime||process.argv.includes('--matched-depth')
const handoff=process.argv.includes('--handoff')
const depth=matched||shadowOnly||process.argv.includes('--early-depth')
assert([matched,shadowOnly,handoff,process.argv.includes('--early-depth')].filter(Boolean).length<=1,'Choose one preparation trial')
const forwardOnly=process.argv.includes('--forward-only')
const candidate=process.argv.find(arg=>arg.startsWith('--candidate='))?.slice('--candidate='.length)
const integrated=!!candidate
if(integrated)assert(!depth&&!handoff&&!forwardOnly,'Package qualification requires both orders and no isolated overrides')
const orders=forwardOnly?[false]:[false,true]
const helper='packages/render3d/test/depth-prepare12.mjs'
const archive=join(root,'morvillestudios-maverick-1.2.0.tgz')
const dist=resolve(root,'node_modules/@morvillestudios/maverick/dist/render3d')
const p95=xs=>[...xs].sort((a,b)=>a-b)[Math.ceil(.95*xs.length)-1]
const candidateArchive=candidate&&join(candidate,'morvillestudios-maverick-1.2.0.tgz')
const candidateDist=candidate&&resolve(candidate,'node_modules/@morvillestudios/maverick/dist/render3d')
const arm=integrated?'integrated':looks?'looks':uniforms?'uniforms':dual?'dual':lifetime?'lifetime':handoff?'handoff':matched?'matched-depth':shadowOnly?'shadow-only':depth?'early-depth':'overlap'
const plan={fixture:digest(fixture),helper:digest(helper),archive:digest(archive),orders,arms:['serial',arm],
  candidateArchive:candidateArchive&&digest(candidateArchive),
  hypothesis:integrated?'Installed WebGL2 prepareCharacterPasses with upcomingLooks, without experiment overrides.':
    looks?'Queue known camera looks together on the first panel, retaining the uniform trial settings.':
    uniforms?'Prepare uniform state after link checks before first texture upload with dual pass state, matched depth and retention through return.':
    dual?'Keep independent opaque material state for transmission with matched early depth and retention through camera return.':
    lifetime?'Retain one outgoing material per program set until first gameplay draw after camera bank with matched early depth.':
    handoff?'Prepare the incoming outfit before the bank acquires the view. Retain gameplay programs until return.':
    matched?'Prepare linear color programs with only the narrowed character shadows.':
    shadowOnly?'Prepare only visible character shadow variants without extra links or color passes.':
    depth?'Prepare linear and depth programs before the first draw, retaining no additional programs.':
    'Overlap independent decode and lead preparation on the same installed build.',
  gate:lifetime||integrated?'Both orders require 5% lower cold p95, lower transition p95, zero resume links, no worse worst or pooled warm p95, identical hashes.':
    handoff?'Different endpoint after interaction. Lower panel-through-return p95 in both orders, zero handoff and resume links, no worse worst-run or pooled warm p95, identical hashes. Report startup separately.':
    'For each tested order lower cold p95 by at least 5%, no worse worst-run or pooled warm p95, no new repeated links, identical hashes.',
  rollback:'Keep serial recommendation. No change to runtime defaults.'}
mkdirSync(out)
const write=(name,data)=>writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2)+'\n')
write('plan',plan)
const results=[]
const samples=new Map()
let reference
for(let i=0;i<5;i++)for(const reverse of orders){
  for(const trial of i%2?[true,false]:[false,true]){
    const overlap=trial&&!depth&&!handoff&&!integrated,earlyDepth=trial&&depth
    if(candidateArchive)assert.equal(digest(candidateArchive),plan.candidateArchive)
    assert.equal(digest(helper),plan.helper)
    assert.equal(digest(fixture),plan.fixture)
    assert.equal(digest(archive),plan.archive)
    const name=[i,reverse?'reverse':'forward',plan.arms[+trial]].join('-')
    const args=['packages/render3d/test/browser.mjs','--render-suite=readiness12','--trial12']
    if(reverse)args.push('--reverse')
    if(overlap)args.push('--overlap')
    if(earlyDepth)args.push('--early-depth')
    if(earlyDepth&&shadowOnly)args.push('--shadow-only')
    if(earlyDepth&&matched)args.push('--matched-depth')
    if(trial&&handoff)args.push('--handoff')
    if(trial&&lifetime)args.push('--lifetime')
    if(trial&&dual)args.push('--dual')
    if(trial&&uniforms)args.push('--uniforms')
    if(trial&&looks)args.push('--looks')
    if(trial&&integrated)args.push('--integrated')
    const run=spawnSync(process.execPath,args,{windowsHide:true,encoding:'utf8',maxBuffer:8000000,
      env:{...process.env,MAVERICK_RENDERER_DIST:trial&&integrated?candidateDist:dist,MAVERICK_TEST_GPU:'hardware'}})
    writeFileSync(join(out,name+'.log'),run.stdout+'\n'+run.stderr)
    assert.equal(run.status,0,name)
    const data=JSON.parse(run.stdout.trim().split('\n').at(-1))
    const [r]=data.rows
    samples.set(name,r.samples)
    assert(data.reverse===reverse&&data.overlap===overlap&&data.earlyDepth===earlyDepth&&r.durationMs>=60000)
    assert.equal(data.shadowOnly,earlyDepth&&shadowOnly)
    assert.equal(data.matched,earlyDepth&&matched)
    assert.equal(data.share,false)
    assert.equal(data.handoff,trial&&handoff)
    assert.equal(data.lifetime,trial&&lifetime)
    assert.equal(data.dual,trial&&dual)
    assert.equal(data.uniforms,trial&&uniforms)
    assert.equal(data.looks,trial&&looks)
    assert.equal(data.integrated,trial&&integrated)
    if(integrated){
      const phase=id=>r.phases.find(p=>p.label===id)
      assert.equal(phase('first').links,37)
      assert.equal(phase('first').hidden,355)
      assert.equal(phase('interaction').draws,355)
      assert.equal(phase('resume-after-bank').programs,37)
      assert.equal(phase('resume-after-bank').links,trial?0:14)
      if(trial){
        assert.equal(phase('panel-cel').links,0)
        assert(Math.max(...r.phases.map(p=>p.programs))<=53)
      }
      const hashes=JSON.parse(readFileSync('docs/benchmarks/shadow-preparation12.json')).hashes
      assert.deepEqual(r.hashes.map(h=>Buffer.from(h.split('.').map(Number)).toString('hex')),hashes)
    }
    if(trial&&looks)assert.equal(r.phases.find(p=>p.label==='panel-cel').links,0)
    if(trial&&uniforms)for(const id of ['first','panel-realistic','panel-cel'])
      assert(Number.isFinite(r.phases.find(p=>p.label===id).uniformMs))
    if(trial&&dual){
      assert(r.transmission.created>0&&r.transmission.hits>0)
      assert.equal(r.phases.find(p=>p.label==='interaction').draws,355)
    }
    if(trial&&lifetime){
      const resume=r.phases.find(p=>p.label==='resume-after-bank')
      assert.equal(resume.links,0)
      assert.equal(resume.programs,37)
      assert.equal(r.retained,14)
      assert(!r.phases.some(p=>p.label==='before-bank'))
    }
    assert.equal(r.hashes.length,7)
    assert(r.count===6&&r.profile==='balanced'&&r.scale===.8&&r.prepare)
    assert(r.phases.every(p=>!['interaction','swap','repeat'].includes(p.label)||!p.links))
    reference??=r.hashes
    assert.deepEqual(r.hashes,reference)
    const first=r.phases.find(p=>p.label==='first')
    if(depth)assert.equal(first.programs,37,'Unexpected retained programs')
    if(shadowOnly||matched)assert.equal(first.links,37,'Unexpected initial links')
    results.push({name,reverse,trial,overlap,earlyDepth,links:first.links,programs:first.programs,
      transitionMs:r.transitionMs,peakPrograms:Math.max(...r.phases.map(p=>p.programs)),
      resumeLinks:r.phases.find(p=>p.label==='resume-after-bank').links,
      interactiveMs:r.interactiveMs,totalMs:r.totalMs,
      warm95:p95(r.samples),durationMs:r.durationMs,samples:r.samples.length})
    write('results',results)
  }
}
const summary=orders.map(reverse=>{
  const [control,candidate]=[false,true].map(trial=>{
    const rows=results.filter(r=>r.reverse===reverse&&r.trial===trial)
    const frames=rows.flatMap(r=>samples.get(r.name))
    return {cold:p95(rows.map(r=>r.interactiveMs)),transition:p95(rows.map(r=>r.transitionMs)),
      warm:p95(rows.map(r=>r.warm95)),pooled:p95(frames)}
  })
  return {reverse,control,candidate,pass:passesLaunchOrder(control,candidate,handoff)&&
    (!(lifetime||integrated)||passesLaunchOrder(control,candidate,true))}
})
write('summary',summary)
console.log(summary)
if(summary.some(order=>!order.pass))process.exitCode=1
