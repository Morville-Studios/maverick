// Isolated browser only. Count actual Three.js operations, including cache hits
// that skip work, without adding instrumentation to production frames.
export async function check(){
  const {AnimationMixer,Bone,Skeleton}=await import('three')
  const {createViewport}=await import('/dist/index.js')
  const {bindLoadedMotion3D,FrameProfiler3D,poseTime3D,raycast3D}=await import('/dist/production.js')
  const bytes=await (await fetch('/celia-leung.crowd.glb')).arrayBuffer()
  const canvas=document.createElement('canvas')
  canvas.width=640
  canvas.height=384
  const view=createViewport(canvas,{cacheActorPoses:true,batchActorSkins:true,authoredCel:true})
  const camera={kind:'perspective',target:[0,.9,0],position:[0,.9,6],fov:.95}
  const positions=[[0,0,3],[-2.5,0,0],[-1.5,0,0],[-.5,0,0],[.5,0,0],[1.5,0,0]]
  const undo=[]
  let work
  function count(type,method,observe){
    const original=type.prototype[method]
    const own=Object.hasOwn(type.prototype,method)
    type.prototype[method]=function(...args){
      if(work)observe(this)
      return original.apply(this,args)
    }
    undo.push(()=>{if(own)type.prototype[method]=original;else delete type.prototype[method]})
  }
  const frames=36,events=[{name:'step',time:.21}]
  try{
    const info=await view.loadGLB('Celia',bytes)
    const clip=bindLoadedMotion3D(info,{clip:'walk',events})
    count(AnimationMixer,'update',()=>work.poseSamples++)
    count(Bone,'updateMatrixWorld',()=>work.jointVisits++)
    count(Skeleton,'update',s=>work.skinPaletteMatrices+=s.bones.length)
    const reports=[],reference=[]
    for(const mode of ['quality','balanced','performance']){
      console.log('[actor-test] Pose schedule '+mode)
      const meter=new FrameProfiler3D(view)
      const cursor=clip.cursor()
      const counts={poseSamples:0,jointVisits:0,skinPaletteMatrices:0}
      let hiddenHits=0,hiddenEvents=0
      try{
        for(let tick=-1;tick<frames;tick++){
          const seconds=(tick+1)/72
          const hidden=tick>=10&&tick<20
          const step=cursor.advance(seconds)
          const actors=positions.map((position,i)=>{
            const distance=Math.hypot(position[0],position[2]-camera.position[2])
            const clock=seconds+i*.001
            const sample=poseTime3D(clock,distance,mode,i===5&&tick===20)
            if((i===0||mode==='quality'||(i===5&&tick===20))&&sample!==clock)throw Error('Delayed responsive pose')
            return {id:'walker'+i,asset:'Celia',position,...clip.sample(sample)}
          })
          if(hidden){
            const walker=actors.pop()
            hiddenEvents+=step.events.filter(e=>e.name==='step').length
            const [x,,z]=walker.position
            const body={id:walker.id,position:[x,1,z],rotation:[0,0,0,1],geometry:{kind:'sphere',radius:.3}}
            if(raycast3D([body],[x,1,2],[x,1,-2])?.id===walker.id)hiddenHits++
          }
          const frame={camera,actors,nodes:[],ambient:1.5}
          if(tick<0){view.render(frame);continue}
          work=counts
          meter.measure(tick,()=>view.render(frame))
          work=undefined
          // Compare actual sampled joints outside the measured submission.
          const joints=JSON.stringify(view.joints(tick===20?'walker5':'walker0'))
          if(mode==='quality')reference.push(joints)
          else if(joints!==reference[tick])throw Error('Near or returning pose diverged on frame '+tick)
          await new Promise((resolve,reject)=>{
            const timeout=setTimeout(()=>reject(Error('No animation frame for '+mode+' tick '+tick)),8000)
            requestAnimationFrame(()=>{clearTimeout(timeout);resolve()})
          })
        }
        const {samples,p50Ms,p95Ms}=meter.report()
        const gpu=samples.map(s=>s.gpuMs).filter(t=>t!==null).sort((a,b)=>a-b)
        const deltas=samples.slice(1).map((s,i)=>s.startMs-samples[i].startMs).sort((a,b)=>a-b)
        const total=key=>samples.reduce((n,s)=>n+s[key],0)
        const row={mode,frames,...counts,hiddenEvents,hiddenHits,draws:total('draws'),actorTriangles:total('triangles'),
          submitP50Ms:p50Ms,submitP95Ms:p95Ms,gpuSamples:gpu.length,gpuP95Ms:gpu[Math.ceil(gpu.length*.95)-1]??null,
          frameP95Ms:deltas[Math.ceil(deltas.length*.95)-1]}
        const previous=reports.at(-1)
        if(samples.length!==frames||hiddenEvents!==1||hiddenHits!==10||!counts.jointVisits||
          !counts.skinPaletteMatrices||!counts.poseSamples||!row.draws||!row.actorTriangles||
          previous&&(row.poseSamples>=previous.poseSamples||row.draws!==previous.draws||
            row.actorTriangles!==previous.actorTriangles))throw Error(JSON.stringify([...reports,row]))
        reports.push(row)
      }finally{meter.dispose()}
    }
    return reports
  }finally{
    for(const restore of undo)restore()
    view.dispose()
  }
}
