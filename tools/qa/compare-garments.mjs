// Run from a disposable Avatarium snapshot using a clean installed package.
// Preserve the host's independent auditor, timings, trial order and assertions.
import {auditStages} from './garment-stages.mjs'
import assert from 'node:assert/strict'
import {readFileSync, writeFileSync, realpathSync, unlinkSync} from 'node:fs'
import {join, sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {randomUUID} from 'node:crypto'

const root=realpathSync('.')
assert(root.split(sep).includes('.artifacts'),'Expected an isolated fixture')
for(const dir of ['tests','src','node_modules/@morvillestudios/maverick']){
  assert.equal(realpathSync(dir),join(root,dir))
}
assert.equal(process.version.slice(1),readFileSync('.node-version','utf8').trim())
const flags=new Set([
  '--layered','--baseline','--skin-only','--native','--prepare','--mounts','--constraints',
  '--all-faces','--throughput','--stages','--original-order','--strain','--fixed-footwear',
  '--local-folds','--split-top','--panel-times','--wide-step','--guide-belt'
])
for(const arg of process.argv.slice(2)){
  assert(flags.has(arg)||/^--reserve=\d+$/.test(arg),'Unknown garment option '+arg)
}
const candidate=process.argv.includes('--layered')&&!process.argv.includes('--baseline')
const skinOnly=process.argv.includes('--skin-only')
if(skinOnly)assert(process.argv.length===3,'Run the skin-only control separately')
const tag=skinOnly?'skin':process.argv.includes('--native')?'native':candidate?'candidate':'baseline'
const phase=process.argv.includes('--prepare')?'prepared':'cold'
const mounts=process.argv.includes('--mounts')
const constraints=process.argv.includes('--constraints')
const allFaces=process.argv.includes('--all-faces')
if(constraints)assert(candidate&&!process.argv.includes('--throughput')&&!process.argv.includes('--original-order'))
const stages=process.argv.includes('--stages')
if(stages)assert(candidate&&phase==='cold'&&!constraints&&!process.argv.includes('--throughput')&&!process.argv.includes('--original-order'))
const originalOrder=process.argv.includes('--original-order')
if(originalOrder)assert(candidate&&!process.argv.includes('--throughput'))
const strain=process.argv.includes('--strain')
if(strain)assert((candidate||tag==='native')&&phase==='cold'&&!stages&&!constraints&&!process.argv.includes('--throughput'))
const reserve=Number(process.argv.find(arg=>arg.startsWith('--reserve='))?.slice(10)??10)
assert(Number.isInteger(reserve)&&reserve>=1&&reserve<24)
const fixed=process.argv.includes('--fixed-footwear')
if(fixed||reserve!==10)assert(candidate&&!originalOrder&&!stages&&!process.argv.includes('--throughput'))
const local=process.argv.includes('--local-folds')
if(local)assert(candidate&&!originalOrder)
const split=process.argv.includes('--split-top')
const profile=process.argv.includes('--panel-times')
if(profile)assert(candidate&&phase==='prepared'&&!originalOrder&&!constraints&&!strain&&!stages&&!process.argv.includes('--throughput'))
const wide=process.argv.includes('--wide-step')
if(wide)assert(local&&!fixed&&reserve===10)
if(split)assert(wide)
const belt=process.argv.includes('--guide-belt')
if(belt)assert(split&&!stages&&!profile&&!process.argv.includes('--throughput'))
const variant=tag+(local?'local':'')+(wide?'wide':'')+(split?'split':'')+(belt?'mounted':'')+(fixed?'fixed':'')+(reserve===10?'':reserve)
const control=tag==='native'?'native-cold':originalOrder?'original-order-cold':variant+'-cold'
const label=(originalOrder?'original-order':variant)+'-'+phase+(mounts?'-mounts':profile?'-panels':strain?'-strain':constraints?'-constraints':stages?'-stages':'')
const original=readFileSync('tests/engine-outfit.mjs','utf8').replaceAll('\r\n','\n')
let code=original
function adapt(before,after){
  assert.equal(code.split(before).length,2,'Review changed host fixture at '+before)
  code=code.replace(before,after)
}
// Use the fitted shoe as a temporary obstacle for the hem. Release it before
// final correction so both surfaces can yield within the original pass budget.
if(candidate&&!originalOrder){
  // Keep the authored pose through the cage. Full triangle correction still follows.
  if(fixed)adapt('cage.guide(audit.p,40,.001)',"cage.guide(audit.p,40,mesh.materialName==='Footwear'?0:.001)")
  adapt('solve(obstacles){',split?'normals(){cage.normals(p,n)},deform(){':'deform(){')
  adapt('    const remaining=layer.correct(p,obstacles,{passes:24})',`  },solve(obstacles,shoe){
    const foldRelaxation='${local?'local':'progressive'}'
    const reserve=shoe?${reserve}:0
    const clear=shoe&&layer.correct(p,[...obstacles,shoe],{passes:reserve,selfContact:true,foldRelaxation${wide?',maxStep:.010,clearance:.002':''}})===0
    const remaining=clear?0:layer.correct(p,obstacles,{passes:24-reserve,selfContact:true,foldRelaxation${wide?',maxStep:.010,clearance:.002':''}})`)
  if(split)adapt('const remaining=clear?0:layer.correct(p,obstacles,{passes:24-reserve,',`const shared=mesh.materialName==='top'?10:0
    if(shared)layer.correct(p,[obstacles[0]],{passes:shared,selfContact:true,foldRelaxation,maxStep:.010,clearance:.002})
    const remaining=clear?0:layer.correct(p,obstacles,{passes:24-reserve-shared,`)
  adapt('    obstacles.length=1',`    obstacles.length=1
    for(const c of clothes)c.deform()
    const shoe=clothes.find(c=>c.mesh.materialName==='Footwear')
    shoe.layer.update(shoe.p)`)
  adapt('left+=c.solve(obstacles)',"left+=c.solve(obstacles,c.mesh.materialName==='swimwear'?shoe.layer:undefined)")
}else if(candidate)adapt('layer.correct(p,obstacles,{passes:24})','layer.correct(p,obstacles,{passes:24,selfContact:true})')
adapt('const rows=[],hashes=[]','const rows=[],hashes=[],frames=[]')
adapt('    const palette=advance(tick)',`    const prior={hits,folds,overlaps,self,between}
    const palette=advance(tick)`)
adapt('      if(tick%10===9){\n        self','      {\n        self')
adapt('    hashes.push(hash.digest(\'hex\'))',`    hashes.push(hash.digest('hex'))
    const frame={weight,motion,tick,remaining,hits:hits-prior.hits,self:self-prior.self,
      folds:folds-prior.folds,between:between-prior.between,overlaps:overlaps-prior.overlaps}
    frames.push(frame)
    if(${!allFaces&&!mounts}&&weight===15&&motion==='fall'&&[33,34,37,39].includes(tick)){
      const surfaces=[{mesh:skin,p:body.p},...clothes].map(({mesh,p,source})=>({
        rest:Array.from(source??mesh.positions),name:mesh.materialName,indices:Array.from(mesh.indices),positions:Array.from(p)
      }))
      writeFileSync(output('${label}-'+tick+'.json'),JSON.stringify(surfaces))
    }`)
adapt("writeFileSync(output(native?'native.json':(layered?'layered-':'')+(prepared?'prepared.json':'cold.json')),JSON.stringify({rows,hashes}))",
  `writeFileSync(output('${label}.json'),JSON.stringify({rows,hashes,frames}))`)
if(candidate)code+=`
assert.equal(frames.length,540)
assert(frames.every(f=>!(f.remaining||f.hits||f.folds||f.overlaps||f.self||f.between)))
`
// Preserve the host's timer and order. Copy only after the last measured pose,
// before the host sorts for its percentiles. Keep frame identity data deterministic.
if(!stages&&!constraints&&!process.argv.includes('--throughput')){
  adapt('  const first=times[0]',`  const samples=times.slice()
  assert.equal(samples.length,90)
  assert(samples.every(ms=>Number.isFinite(ms)&&ms>=0))
  const first=times[0]`)
  adapt('  rows.push(row)',`  row.p99=times[Math.ceil(times.length*.99)-1]
  row.worstTick=samples.indexOf(row.max)
  assert(row.worstTick>=0)
  assert.equal(samples.filter(ms=>ms>1000/60).length,row.late)
  rows.push({...row,samples})`)
}
if(profile){
  adapt('  function solve(){',`  const parts=[]
  let panelTimes
  function solve(){
    panelTimes=[]
    let last=performance.now()
    function mark(name){
      const now=performance.now()
      panelTimes.push([name,now-last])
      last=now
    }`)
  for(const [source,name] of [
    ['obstacle.update(body.p)','body'],
    ['for(const c of clothes)c.deform()','deform'],
    ['shoe.layer.update(shoe.p)','shoe']
  ])adapt(source,source+";mark('"+name+"')")
  adapt('if(layered)obstacles.push(c.layer)',"mark(c.mesh.materialName);if(layered)obstacles.push(c.layer)")
  adapt('times.push(performance.now()-start)','times.push(performance.now()-start);parts.push(panelTimes)')
  adapt('rows.push({...row,samples})','rows.push({...row,samples,parts})')
}
if(strain){
  const url=new URL('./garment-metrics.mjs',import.meta.url).href
  code="import {metrics} from "+JSON.stringify(url)+"\n"+code
  adapt('  const obstacles=[obstacle]',`  const obstacles=[obstacle]
  const input=createHash('sha256')
  for(const {source,mesh} of clothes)input.update(source).update(mesh.indices)
  const shape=input.digest('hex')`)
  adapt('    frames.push(frame)',`    frame.input=createHash('sha256').update(shape).update(body.p).digest('hex')
    frame.panels=clothes.map(({source,mesh,p})=>({
      name:mesh.materialName,...metrics(source,mesh.indices,p)
    }))
    frames.push(frame)`)
}
// A fitted band must keep its own skinning. Let the panels yield to it
// before mounting trim, instead of applying hem displacement to it twice.
if(belt){
  adapt('  function solve(){',`  const band=meshes.find(m=>m.materialName==='Waistband')
  const bandPose=surface({...band}),guide=new GarmentLayer3D(band)
  const buckle=meshes.find(m=>m.materialName==='Buckle')
  const metal=surface({...buckle}),rigid=new GarmentLayer3D(buckle)
  function solve(palette){`)
  adapt('    obstacle.update(body.p)',`    obstacle.update(body.p)
    pose(bandPose,palette)
    guide.update(bandPose.p)
    pose(metal,palette)
    rigid.update(metal.p)`)
  adapt('    obstacles.length=1','    obstacles.length=1;obstacles.push(guide)')
  adapt('        solve()','        solve(palette)')
  adapt('native?0:solve()','native?0:solve(palette)')
  // A buckle lies outside the lower layer. Only the outer shirt yields to it.
  adapt('left+=c.solve(obstacles,', "left+=c.solve(c.mesh.materialName==='top'?[...obstacles,rigid]:obstacles,")
  adapt('  obstacle.dispose()', '  rigid.dispose()\n  guide.dispose()\n  obstacle.dispose()')
}
if(mounts){
  assert(split&&candidate&&!profile&&!constraints&&!stages&&!strain&&!allFaces&&!process.argv.includes('--throughput'))
  const module=new URL('./garment-mount-case.mjs',import.meta.url)
  code=`import {fitDetails,prepareDetails} from '${module.href}'
import {unpose,syncBinding,auditContacts} from '../src/clothContact.js'
import {orderedMounts,followHost} from '../src/garmentMounts.js'
import {recomputeMeshNormals} from '../src/baseRigger.js'
`+code
  adapt('  const obstacles=[obstacle]',`  const obstacles=[obstacle]
  const preparedDetails=prepareDetails()`)
  adapt('  obstacle.dispose()', '  preparedDetails.dispose()\n  obstacle.dispose()')
  adapt('    frames.push(frame)',`    frame.mounts=fitDetails({
      meshes,guideBelt:${belt},prepared:preparedDetails,bones:palette,panels:[skin,...clothes.map(c=>c.mesh)],
      split:[{positions:body.p},...clothes.map(c=>({positions:c.p}))]
    },{surface,pose,refit,unpose,syncBinding,auditContacts,intersections,
      followHost,orderedMounts,recomputeMeshNormals,GarmentLayer3D}).stats
    frames.push(frame)`)
}
if(allFaces){
  assert((candidate||tag==='native')&&phase==='cold'&&!stages&&!strain&&!constraints&&!process.argv.includes('--throughput'))
  // Preserve the host's shell audit and its assertions. Rebuild only the
  // diagnostic trees, since contactOrder may also refer only to the shell.
  adapt('  const obstacles=[obstacle]',`  const obstacles=[obstacle]
  const full=[skin,...clothes.map(c=>c.mesh)].map(mesh=>{
    const audit=surface({...mesh,contactOrder:undefined,shellCount:mesh.indices.length})
    assert.equal(audit.triangles.length*3,mesh.indices.length)
    return audit
  })`)
  adapt('    frames.push(frame)',`    frame.full={hits:0,folds:0,overlaps:0}
    for(const [i,a] of full.entries()){
      a.p=i?clothes[i-1].p:body.p
      refit(a)
      if(!i)continue
      frame.full.hits+=intersections(a,full[0])
      frame.full.folds+=intersections(a,a)
      for(let j=1;j<i;j++)frame.full.overlaps+=intersections(a,full[j])
    }
    frames.push(frame)`)
  adapt("writeFileSync(output('"+label+".json')","writeFileSync(output('"+label+"-faces.json')")
  if(candidate)code+="\nassert(frames.every(f=>Object.values(f.full).every(n=>n===0)),'Full mesh contacts remain')\n"
}
if(stages)auditStages(adapt)
// Keep snapshot costs out of the timing trials. Compare the seam vector before
// and after the entire correction, preserving any authored offset.
if(constraints){
  adapt('const rows=[],hashes=[],frames=[]', 'const rows=[],hashes=[],frames=[],checks=[]')
  adapt('    shoe.layer.update(shoe.p)',`    const inputs=clothes.map(c=>c.p.slice())
    shoe.layer.update(shoe.p)`)
  adapt('    return left',`    for(const [index,{mesh,p}] of clothes.entries()){
      const before=inputs[index]
      let drift=0,pinError=0
      for(const [a,b] of mesh.pairs??[])for(let j=0;j<3;j++){
        const u=3*a+j,v=3*b+j
        drift=Math.max(drift,Math.abs((p[u]-p[v])-(before[u]-before[v])))
      }
      for(const a of mesh.pins??[])for(let j=0;j<3;j++){
        const u=3*a+j
        pinError=Math.max(pinError,Math.abs(p[u]-before[u]))
      }
      checks.push({frame:hashes.length,name:mesh.materialName,pairs:mesh.pairs?.length??0,
        pins:mesh.pins?.length??0,drift,pinError})
    }
    return left`)
  adapt('JSON.stringify({rows,hashes,frames})','JSON.stringify({rows,hashes,frames,checks})')
  code+=`
  const pairs=checks.reduce((n,c)=>n+c.pairs,0)
  console.log({pairs,pins:checks.reduce((n,c)=>n+c.pins,0),maxDrift:Math.max(...checks.map(c=>c.drift))})
  assert(pairs>0&&new Set(checks.map(c=>c.frame)).size===540)
  assert(checks.every(c=>c.pinError===0&&c.drift<=1e-6),'Pin or seam drift')
  `
}
if(process.argv.includes('--throughput')){
  assert(candidate&&phase==='cold'&&!process.argv.includes('--original-order'))
  const {streamTrial}=await import('./garment-throughput.mjs')
  const trial=split?(await import('./garment-concurrent.mjs')).run:undefined
  code=streamTrial(code,control,trial)
}
const script=join(root,'tests','garment-'+randomUUID()+'.mjs')
writeFileSync(script,code,{flag:'wx'})
try{
  await import(pathToFileURL(script).href)
  if(mounts||strain||candidate&&(stages||constraints||phase==='prepared')){
    const read=name=>JSON.parse(readFileSync('.artifacts/qa/'+name+'.json','utf8'))
    const result=read(label)
    const reference=read(control)
    assert.deepEqual(result.hashes,reference.hashes)
    if(mounts){
      assert.deepEqual(result.frames.map(({mounts,...frame})=>frame),reference.frames)
      if(phase==='prepared'){
        const cold=read(control+'-mounts')
        assert.deepEqual(result.frames,cold.frames)
      }
      const failed=result.frames.filter(({mounts:m})=>m.peak>=1e-6||Object.keys(m.after).length||
        m.full.panelHits||m.full.hardwareHits||m.full.laceSelf||[...m.rigid,...m.flex].some(row=>row[2]))
      assert.equal(failed.length,0,'Mounted outfit failures')
    }else if(strain){
      assert.equal(result.frames.length,540)
      assert(result.frames.every(f=>f.panels.length>0))
      assert.deepEqual(result.frames.map(({panels,input,...frame})=>frame),reference.frames)
    }else assert.deepEqual(result.frames,reference.frames)
    if(profile){
      const totals=new Map()
      for(const {parts,samples} of result.rows){
        assert.equal(parts.length,90)
        for(const [i,steps] of parts.entries()){
          assert(steps.length>3 && steps.reduce((sum,[,ms])=>sum+ms,0)<=samples[i])
          for(const [name,ms] of steps){
            assert(Number.isFinite(ms)&&ms>=0)
            const entry=totals.get(name)??{ms:0,lateMs:0}
            entry.ms+=ms
            if(samples[i]>1000/60)entry.lateMs+=ms
            totals.set(name,entry)
          }
        }
      }
      console.table(Object.fromEntries(totals))
    }else if(phase==='prepared'&&!constraints){
      const timing=data=>data.rows.flatMap(row=>row.samples)
      const cold=timing(reference),prepared=timing(result)
      assert.equal(cold.length,540,'Repeat the cold control with per-pose timing enabled')
      assert.equal(prepared.length,540)
      const slow=ms=>ms>1000/60
      const repeated=prepared.filter((ms,i)=>slow(ms)&&slow(cold[i])).length
      const stats=values=>{
        const sorted=values.slice().sort((a,b)=>a-b)
        assert(sorted.every(ms=>Number.isFinite(ms)&&ms>=0))
        return {late:sorted.filter(slow).length,
          ...Object.fromEntries([50,95,99,100].map(p=>['p'+p,sorted[Math.ceil(sorted.length*p/100)-1]]))}
      }
      console.log({cold:stats(cold),prepared:stats(prepared),lateInBoth:repeated})
    }
    if(stages){
      assert.equal(result.stages.length,540)
      for(const [i,{weight,motion,tick}]of result.frames.entries()){
        const row=result.stages[i]
        assert(row.weight===weight&&row.motion===motion&&row.tick===tick)
      }
      for(const name of ['skin','cage']){
        const sums={body:0,self:0,between:0,sampledSelf:0}
        for(const row of result.stages){
          for(const key of ['body','self','between'])sums[key]+=row[name][key]
          if(row.tick%10===9)sums.sampledSelf+=row[name].self
        }
        console.log(name,sums)
        if(name==='skin')assert.equal(sums.sampledSelf,result.rows.reduce((n,r)=>n+r.inputFolds,0))
      }
    }
  }
}finally{
  unlinkSync(script)
}
