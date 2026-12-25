// Short A/B diagnostic. P16 acceptance always runs full-detail018.mjs.
export async function check(allFrames=false,profileParts,shapeCache=false){
  const {createViewport}=await import('/dist/index.js')
  const {FrameProfiler3D}=await import('/dist/production.js')
  const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  const view=createViewport(canvas,{studio:true,batchActorSkins:true})
  const meter=profileParts?profileParts(gl):new FrameProfiler3D(view,360)
  const tick=()=>new Promise(done=>requestAnimationFrame(done))
  const report=[]
  try{
    view.resize(1920,1080,1)
    for(const asset of ['rowan','amara'])
      await view.loadGLB(asset,await (await fetch('/'+asset+'.glb')).arrayBuffer())
    for(const repeated of [false,true]){
      const actors=Array.from({length:200},(_,i)=>({id:'person'+i,asset:repeated||i%2===0?'rowan':'amara',
        position:[(i%15-7)*2,0,(Math.floor(i/15)-6.5)*2],motion:{clip:'idle',seconds:0}}))
      const frame={actors,nodes:[],camera:{kind:'perspective',position:[0,15.95,29],target:[0,1,0],fov:1},
        sun:{position:[3,6,4],intensity:2.75},ambient:2,background:0x475969}
      const hashes=[]
      let draws
      for(let i=0;i<(allFrames?360:meter.frames??180);i++){
        actors.forEach((a,k)=>{a.motion.seconds=(i+k)/24})
        const stats=meter.measure(i,()=>view.render(frame))
        const original=repeated?424:448,grouped=repeated?52:104
        const active=shapeCache&&i>=(repeated?2:3)
        const expected=grouped+(active?(repeated?1:2):0)
        if(i===1||active)draws=stats.draws
        if(stats.triangles!==(repeated?11355200:10794800)||
          stats.draws!==(i===0?original:expected))
          throw Error('Unexpected draw counts at '+i+': '+stats.draws+' expected '+(i===0?original:expected))
        if(allFrames||i===59||i===179){
          const pixels=new Uint8Array(1920*1080*4)
          gl.readPixels(0,0,1920,1080,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          if(gl.getError())throw Error('Readback failed')
          hashes.push(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels))).join('.'))
        }
        await tick()
      }
      // Readback changes pacing. Never use a frame digest run as a timing run.
      if(allFrames){report.push({repeated,hashes,draws});continue}
      for(let i=0;i<4;i++)await tick()
      if(profileParts){report.push({repeated,draws,hashes,parts:meter.report()});continue}
      const rows=meter.report().samples.slice(-120)
      const gpu=rows.flatMap(row=>row.gpuMs===null?[]:[row.gpuMs]).sort((a,b)=>a-b)
      if(gpu.length<114)throw Error('Not enough GPU samples')
      const cpu=rows.map(row=>row.submitMs).sort((a,b)=>a-b)
      report.push({repeated,draws,submit50:cpu[59],submit95:cpu[113],samples:gpu.length,p50:gpu[Math.ceil(gpu.length*.5)-1],p95:gpu[Math.ceil(gpu.length*.95)-1],hashes})
    }
    return report
  }finally{meter.dispose();view.dispose()}
}
