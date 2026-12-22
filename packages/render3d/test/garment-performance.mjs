// Run with a packed installation as the working directory, outside normal CI.
// Time the same CPU work for every actor. No renderer, fitting recipe or frame reuse.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {cpus} from 'node:os'
import {performance} from 'node:perf_hooks'

const locate=createRequire(resolve('package.json')).resolve
const cold=performance.now()
const file=locate('@morvillestudios/maverick/production')
const {GarmentCage3D}=await import(pathToFileURL(file))
const quick=process.argv.includes('--quick')
const legacyTimer=process.argv.includes('--legacy-timer')
const replay=process.argv.includes('--replay')
const digest=replay?(await import('node:crypto')).createHash('sha256'):undefined
const runs=quick?1:5,frames=quick?120:3600,interval=1000/60
const rest=[],indices=[],pins=[]
for(let y=0;y<17;y++)for(let x=0;x<10;x++){
  const i=y*10+x
  rest.push((x-4.5)*.02,1.4-y*.02,0)
  if(!y)pins.push(i)
  if(y&&x)indices.push(i-11,i-10,i,i-11,i,i-1)
}
function actor(id){
  const positions=new Float32Array(rest),out=positions.slice(),normals=out.slice()
  const cage=new GarmentCage3D({positions,indices,pins,maxPoints:24})
  const sim=cage.createSimulation({group:1,accepts:1,layer:'fabric',radius:.001,iterations:3,substeps:1,surfaceDensity:.175})
  const proxy={id:'body',role:'body',position:[0,1.21,-.055],rotation:[0,0,0,1],
    geometry:{kind:'sphere',radius:.072},group:1,accepts:1}
  const last=out.slice()
  let contacts=0,repeats=0
  return {
    sample(tick){
      const t=(tick+id*29)/60
      const dx=.02*Math.sin(t*4)+.001*Math.sin(t*3.5)
      for(let j=0;j<rest.length;j+=3)positions[j]=rest[j]+dx
      proxy.position[0]=dx
      const state=sim.step(cage.targets(positions),[proxy],[0,0,0],{guide:cage.guide(positions,38,.01)})
      if(tick>=0)contacts+=state.contacts.proxy
      cage.deform(positions,state.positions,out,{normals})
      assert.equal(out[0],positions[0])
      assert(Number.isFinite(out.at(-1)))
      if(tick>=0 && last.every((v,i)=>v===out[i]))repeats++
      last.set(out)
      digest?.update(out).update(normals)
    },
    finish(){
      sim.dispose()
      cage.dispose()
      return {contacts,repeats}
    }
  }
}

function distribution(times){
  times.sort((a,b)=>a-b)
  const p=n=>+times[Math.ceil(n*times.length)-1].toFixed(3)
  return {p50:p(.5),p95:p(.95),p99:p(.99),worst:p(1)}
}
const now=()=>performance.now()
// A coarse platform timer can consume most of a 60 Hz tick. Wake a few
// milliseconds ahead and yield until the scheduled time. Keep the original
// timer available so solver gains can be measured independently.
async function waitFor(scheduled){
  const delay=scheduled-now()
  if(delay<=0)return
  if(legacyTimer)return new Promise(done=>setTimeout(done,delay))
  if(delay>4)await new Promise(done=>setTimeout(done,delay-4))
  while(now()<scheduled)await new Promise(done=>setImmediate(done))
}
const heap=()=>Math.round(process.memoryUsage().heapUsed/1024)
const first=actor(0)
first.sample(0)
const startMs=now()-cold
first.finish()
console.log(JSON.stringify({file,startMs,node:process.version,cpu:cpus()[0].model,runs,frames,heapKiB:heap()}))
if(replay){
  const group=Array.from({length:12},(_,i)=>actor(i))
  for(let tick=-60;tick<frames;tick++)for(const a of group)a.sample(tick)
  for(const a of group)assert(a.finish().contacts>0)
  console.log('Position and normal SHA-256',digest.digest('hex'))
}else await benchmark()

async function benchmark(){
  for(const count of [1,12])for(let run=1;run<=runs;run++){
    const actors=Array.from({length:count},(_,i)=>actor(i))
    for(let i=-60;i<0;i++)for(const a of actors)a.sample(i)
    const costs=[],ages=[],wake=[]
    const begin=now(),memory=heap(),usage=process.cpuUsage()
    for(let i=0;i<frames;i++){
      const scheduled=begin+i*interval
      await waitFor(scheduled)
      const start=now()
      for(const a of actors)a.sample(i)
      const end=now()
      wake.push(start-scheduled)
      costs.push(end-start)
      ages.push(end-scheduled)
    }
    const elapsed=now()-begin,release=now()
    const stats=actors.map(a=>a.finish())
    const releaseMs=now()-release
    assert(stats.every(a=>a.contacts>0))
    const repeats=stats.reduce((n,a)=>n+a.repeats,0)
    const cpu=process.cpuUsage(usage)
    assert.equal(repeats,0)
    console.log(JSON.stringify({count,run,frames,legacyTimer,wake:distribution(wake),early:wake.filter(t=>t<0).length,fresh:count*frames-repeats,repeats,scheduled:frames,processed:costs.length,dropped:frames-costs.length,
      fps:Math.min(60,(frames-1)*1000/elapsed),cost:distribution(costs),age:distribution(ages),
      overBudget:costs.filter(t=>t>interval).length,late:ages.filter(t=>t>interval).length,
      over17:ages.filter(t=>t>17).length,heapDeltaKiB:heap()-memory,cpuMs:(cpu.system+cpu.user)/1000,releaseMs}))
  }
  // Keep all 200 borrowers resident before teardown. This measures lifetime
  // and memory separately from sustained one-actor and twelve-actor playback.
  const releases=[],initialKiB=heap(),start=now()
  const actors=Array.from({length:200},(_,id)=>actor(id))
  for(const a of actors)a.sample(0)
  const firstPoseMs=now()-start,activeKiB=heap()
  for(const a of actors){
    const begin=now()
    const {contacts}=a.finish()
    assert(contacts>0)
    releases.push(now()-begin)
  }
  actors.length=0
  console.log(JSON.stringify({lifecycle:releases.length,firstPoseMs,releaseMs:distribution(releases),
    initialKiB,activeKiB,heapKiB:heap()}))
}
