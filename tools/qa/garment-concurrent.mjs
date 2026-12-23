// Injected into the disposable Avatarium fixture by garment-throughput.mjs.
// Use the installed production API and the same panel factory as the serial audit.
export async function run(fixture){
 const options={foldRelaxation:'local',selfContact:true,maxStep:.010,clearance:.002}
 if(parentPort){
  const body=new GarmentLayer3D(workerData.body),top=new GarmentLayer3D({...workerData.top,welds:workerData.top.pairs})
  parentPort.on('message',({p,b})=>{
   const pending=top.correct(p,[body.update(b)],{...options,passes:10})
   parentPort.postMessage({p,pending},[p.buffer])
  })
  parentPort.postMessage('ready')
  return
 }
 const ref=JSON.parse(readFileSync(output('candidate-cold.json')))
 assert.equal(ref.frames.length,540)
 assert.equal(ref.hashes.length,540)
 assert.equal(new Set(ref.hashes).size,540)
 assert(ref.frames.every(f=>!(f.remaining||f.hits||f.folds||f.overlaps||f.self||f.between)))
 let checked=0
 await fixture(async(meshes,weight,motion,advance)=>{
  const init=performance.now()
  const skin=meshes.find(m=>m.materialName==='bodySkin'),body=surface({...skin})
  const obstacle=new GarmentLayer3D(skin)
  const clothes=meshes.filter(m=>m.contactBody).map(panel)
  assert.deepEqual(clothes.map(c=>c.mesh.materialName),['swimwear','top','Hood','Footwear'])
  const [lower,top,hood,shoe]=clothes
  const config=({positions,indices,pairs,pins,materialName})=>({positions,indices,pairs,pins,materialName})
  const worker=new Worker(new URL(import.meta.url),{workerData:{body:config(skin),top:config(top.mesh)}})
  try{
   assert.deepEqual(await once(worker,'message'),['ready'])
   const ready=performance.now(),samples=[],latency=[],wait=[]
   let joins=0,warm
   // Send the current pose only. The next motion tick waits for the entire outfit.
   const solve=async()=>{
    for(const c of clothes)c.deform()
    const task=once(worker,'message')
    worker.postMessage({p:top.p,b:body.p})
    const obstacles=[obstacle.update(body.p)]
    shoe.layer.update(shoe.p)
    assert.equal(lower.solve(obstacles,shoe.layer),0)
    obstacles.push(lower.layer)
    const before=performance.now()
    const [{p,pending}]=await task
    const waited=performance.now()-before
    top.p.set(p)
    // The first ten passes only saw skin. Verify the corrected lower garment too.
    const join=pending||top.layer.update(p).crossings(lower.layer)
    if(join)assert.equal(top.layer.correct(top.p,obstacles,{...options,passes:14}),0)
    top.normals()
    obstacles.push(top.layer)
    for(const c of [hood,shoe]){assert.equal(c.solve(obstacles),0);obstacles.push(c.layer)}
    return {waited,join}
   }
   for(let tick=0;tick<90;tick++){
    const start=performance.now()
    const palette=advance(tick)
    pose(body,palette)
    for(const c of clothes){c.audit.mesh.positions=c.source;pose(c.audit,palette)}
    const prep=performance.now()
    if(!tick){
     const initial=clothes.map(c=>c.controller.frame)
     for(let i=0;i<3;i++){await solve();clothes.forEach((c,i)=>c.controller.restore(initial[i]))}
     warm=performance.now()-prep
    }
    const begin=performance.now()
    const {waited,join}=await solve()
    const ms=performance.now()-begin
    samples.push(ms);latency.push(ms+(prep-start));wait.push(waited)
    if(join)joins++
    const hash=createHash('sha256')
    for(const c of clothes)hash.update(c.p).update(c.n)
    assert.equal(hash.digest('hex'),ref.hashes[checked++])
   }
   const summary=values=>{
    const sorted=values.slice().sort((a,b)=>a-b)
    return {late:sorted.filter(ms=>ms>1000/60).length,
     ...Object.fromEntries([50,95,99,100].map(n=>['p'+n,sorted[Math.ceil(n*sorted.length/100)-1]]))}
   }
   console.log(JSON.stringify({weight,motion,init:ready-init,warm,joins,samples,latency,wait,
    solve:summary(samples),withSkinning:summary(latency),rss:process.memoryUsage().rss}))
  }finally{await worker.terminate();clothes.forEach(c=>c.dispose());obstacle.dispose()}
 })
 assert.equal(checked,540)
 console.log('Matched all',checked)
}
