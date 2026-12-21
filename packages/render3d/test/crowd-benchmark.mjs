import assert from 'node:assert/strict'
import {cpus} from 'node:os'
import {performance} from 'node:perf_hooks'
import {CrowdDirector3D,bakeCrowdPoses3D} from '../dist/crowd.js'

// Synthetic 60 Hz roster updates isolate CPU filtering and palette submission.
// The benchmark does not draw, upload textures, evaluate GLBs or solve physics.
const view={width:1280,height:720,camera:{kind:'perspective',position:[0,1,0],target:[0,1,-1],fov:1}}
const config={reduceAt:12,impostorAt:32,hysteresis:1,poseBudget:24,physicsBudget:12,reducedFps:12,cacheEntries:128}
const results=[], warmup=12, samples=60
function atlas(joints) {
  return bakeCrowdPoses3D(60,60,t=>{
    const row=new Float32Array(16*joints)
    for(let offset=0;offset<row.length;offset+=16) {
      row[offset]=row[offset+5]=row[offset+10]=row[offset+15]=1
      row[offset+12]=Math.sin(2*Math.PI*t+offset*.002)
    }
    return row
  })
}
const poses={full:atlas(64),reduced:atlas(16)}
const image={width:64,height:64}
for (const actors of [1,12,50,100,200,500,1000,2000]) {
  for(const identities of new Set([1,Math.min(actors,8)])) {
    const director=new CrowdDirector3D(config)
    const skins=new Map()
    for(let skin=0;skin<identities;skin++){
      skins.set(String(skin),{full:{palette:poses.full.at(0)},reduced:{palette:poses.reduced.at(0)}})
    }
    const assets={
      skins,
      sample:({tier,motion})=>poses[tier].at(motion.seconds,motion.loop),
      impostor:()=>({image})
    }
    const roster=Array.from({length:actors},(_,i)=>{
      const model=new Float32Array(16)
      model[0]=model[5]=model[10]=model[15]=1
      const d=4+(i*13)%44
      model[14]=-d
      model[12]=i%10===9?2*d:((i*31)%17-8)*.08*d
      return {id:String(i),model,skin:String(i%identities),radius:1,physics:true,motion:{clip:'idle',seconds:0}}
    })
    const times=[]
    let totals={samples:0,shared:0,full:0,reduced:0,impostors:0,culled:0}
    for(let frame=0;frame<warmup+samples;frame++) {
      for(let i=0;i<actors;i++){
        const action=i%25===0 && frame%30<3?'strike':i%37===0 && frame>60?'defeat':undefined
        const actor=roster[i]
        actor.action=action
        actor.motion.clip=action??'idle'
        actor.motion.seconds=((frame+i%12)%60)/60
        if(action==='defeat') actor.motion.seconds=(frame-60)/60
        actor.motion.loop=action!=='defeat'
      }
      const start=performance.now()
      const output=director.prepare(roster,view,assets)
      const ms=performance.now()-start
      const {stats,culled,deferred,physics}=output
      assert.equal(deferred.length,0)
      assert.equal(stats.full+stats.reduced+stats.impostors+culled.length,actors)
      assert.ok(stats.samples<=config.poseBudget && physics.length<=config.physicsBudget)
      if(frame>=warmup) {
        times.push(ms)
        for(const key of Object.keys(totals)) totals[key]+=key==='culled'?culled.length:stats[key]
      }
    }
    times.sort((a,b)=>a-b)
    const pct=p=>Number(times[Math.ceil(times.length*p)-1].toFixed(3))
    for(const key of Object.keys(totals)) totals[key]=Number((totals[key]/samples).toFixed(1))
    results.push({actors,identities,p50Ms:pct(.5),p95Ms:pct(.95),...totals})
  }
}
console.log(JSON.stringify({node:process.version,cpu:cpus()[0]?.model.trim(),platform:process.platform,warmup,samples,config,results},null,2))
