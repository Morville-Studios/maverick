// Run via compare-garments.mjs --layered --throughput in a disposable host.
// Keep the original host's motion and 48-point simulation sequential. Only
// independent, full-resolution corrections can run concurrently.
import assert from 'node:assert/strict'

export function streamTrial(source,control='candidate-cold',test=run){
  const panel=source.indexOf('function measure(')
  const fixture=source.indexOf('const model=new CharacterModel')
  assert(/^candidate(local(wide(split)?)?)?-cold$/.test(control))
  const output=source.indexOf("writeFileSync(output('"+control+".json')")
  assert(panel>0&&fixture>panel&&output>fixture)
  const action=source.slice(fixture,output)
  assert.equal(action.split('  measure(').length,3)
  // Only the producer skins meshes. The workers receive already posed buffers.
  const setup=source.slice(0,panel)
  assert(setup.includes('const audit=surface({...mesh})'))
  return setup.replace('const audit=surface({...mesh})','const audit=parentPort?{}:surface({...mesh})')+`
import {Worker,parentPort,workerData} from 'node:worker_threads'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
`+test.toString().replace('candidate-cold.json',control+'.json')+`
await run(async measure=>{
`+action.replaceAll('  measure(','  await measure(')+'\n})\n'
}

// This function is injected into the test module so it uses the same installed
// package, panel factory, solve order and normals as the independently audited run.
async function run(fixture){
  if(parentPort){
    const skin=new GarmentLayer3D(workerData.skin)
    const clothes=workerData.meshes.map(panel)
    const shoe=clothes.find(c=>c.mesh.materialName==='Footwear')
    parentPort.on('message',({body,positions})=>{
      const start=performance.now()
      const obstacles=[skin.update(body)]
      clothes.forEach((c,i)=>c.p.set(positions[i]))
      shoe.layer.update(shoe.p)
      for(const c of clothes){
        assert.equal(c.solve(obstacles,c.mesh.materialName==='swimwear'?shoe.layer:undefined),0)
        obstacles.push(c.layer)
      }
      parentPort.postMessage({buffers:clothes.flatMap(c=>[c.p,c.n]),ms:performance.now()-start})
    })
    parentPort.postMessage('ready')
    return
  }
  const reference=JSON.parse(readFileSync(output('candidate-cold.json'),'utf8'))
  assert.equal(reference.frames.length,540)
  assert.equal(new Set(reference.hashes).size,540)
  assert(reference.frames.every(f=>!(f.remaining||f.hits||f.folds||f.overlaps||f.self||f.between)))
  const count=Number(process.env.MAVERICK_CORRECTION_WORKERS??5)
  assert(Number.isInteger(count)&&count>0&&count<=8)
  const stats=values=>{
    const a=values.slice().sort((x,y)=>x-y)
    return [.5,.95,.99,1].map(q=>+a[Math.ceil(q*a.length)-1].toFixed(3))
  }
  let checked=0
  await fixture(async function measure(meshes,weight,motion,advance){
    const init=performance.now()
    const skin=meshes.find(m=>m.materialName==='bodySkin'),body=surface({...skin})
    const clothes=meshes.filter(m=>m.contactBody).map(panel)
    const config=({positions,indices,pairs,pins,materialName})=>({positions,indices,pairs,pins,materialName})
    const workerData={skin:config(skin),meshes:clothes.map(c=>config(c.mesh))}
    const pool=[],pending=[],latency=[],work=[],cadence=[],ahead=[]
    let requiredMs=0,peakBytes=0,bufferBytes=0
    const next=async(worker,msg)=>{
      const result=once(worker,'message')
      worker.postMessage(msg)
      return (await result)[0]
    }
    try{
      await Promise.all(Array.from({length:count},async()=>{
        const worker=new Worker(new URL(import.meta.url),{workerData})
        pool.push(worker)
        assert.deepEqual(await once(worker,'message'),['ready'])
      }))
      const ready=performance.now()
      const prepare=()=>{
        for(const c of clothes)c.deform()
        return {body:body.p,positions:clothes.map(c=>c.p)}
      }
      let start,prior
      const deliver=async()=>{
        const {tick,input,result}=pending.shift()
        const {buffers,ms}=await result
        const end=performance.now()
        work.push(ms)
        cadence.push(end-prior)
        prior=end
        latency.push(end-input)
        const hash=createHash('sha256')
        for(const buffer of buffers)hash.update(buffer)
        const record=reference.frames[checked]
        assert.deepEqual([weight,motion,tick],[record.weight,record.motion,record.tick])
        assert.equal(hash.digest('hex'),reference.hashes[checked++])
        // Model a half-second lead on a 60 Hz consumer. Hold actual buffers
        // until their deadlines, without pretending this is live input or GPU timing.
        const now=performance.now()-start
        const due=tick*1000/60
        requiredMs=Math.max(requiredMs,now-due)
        while(ahead.length&&ahead[0].deadline<=now)bufferBytes-=ahead.shift().bytes
        const bytes=buffers.reduce((n,b)=>n+b.byteLength,0)
        ahead.push({buffers,deadline:due+500,bytes})
        bufferBytes+=bytes
        peakBytes=Math.max(peakBytes,bufferBytes)
      }
      for(let tick=0;tick<90;tick++){
        if(pending.length===count)await deliver()
        let input=performance.now()
        const palette=advance(tick)
        pose(body,palette)
        for(const c of clothes){c.audit.mesh.positions=c.source;pose(c.audit,palette)}
        if(!tick){
          const firstPoseMs=performance.now()-input
          const initial=clothes.map(c=>c.controller.frame)
          const warm=prepare()
          await Promise.all(pool.map(async w=>{for(let i=0;i<3;i++)await next(w,warm)}))
          clothes.forEach((c,i)=>c.controller.restore(initial[i]))
          prior=start=performance.now()-firstPoseMs
          // Include first-tick skinning while excluding preparation from throughput.
          input=start
        }
        pending.push({tick,input,result:next(pool[tick%count],prepare())})
      }
      while(pending.length)await deliver()
      const elapsed=performance.now()-start
      console.log(JSON.stringify({weight,motion,count,init:ready-init,warm:start-ready,
        requiredMs,peakBytes,elapsed,perSecond:90000/elapsed,latency:stats(latency),work:stats(work),
        interval:stats(cadence),late:latency.filter(ms=>ms>1000/60).length,
        stalls:cadence.filter(ms=>ms>1000/60).length,rss:process.memoryUsage().rss}))
    }finally{
      await Promise.all(pool.map(w=>w.terminate()))
      clothes.forEach(c=>c.dispose())
    }
  })
  assert.equal(checked,540)
  console.log('Matched',checked,'ordered position and normal hashes')
}
