// Matched two-eye captures of the actual Town exports, independent walkers,
// unchanged camera, animation, triangle count and authored material order.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const {FrameProfiler3D}=await import('/dist/diagnostics.js')
  const {surfaces}=await import('/dist/passes.js')
  const {drawStereo}=await import('/dist/xr/stereo.js')
  const width=1280,height=384
  const results=[]
  for(const tier of ['crowd','rts','gameplay','cinematic']){
    const bytes=await (await fetch('/celia-leung.'+tier+'.glb')).arrayBuffer()
    const sessions=[]
    try{
      for(const batchActorSkins of [false,true]){
        const canvas=document.createElement('canvas')
        canvas.width=width
        canvas.height=height
        const view=createViewport(canvas,{authoredCel:true,cacheActorPoses:true,batchActorSkins})
        const bank=createCameraBank(view),meter=new FrameProfiler3D(view),gl=canvas.getContext('webgl2')
        sessions.push({view,bank,meter,gl})
        await view.loadGLB('Celia',bytes)
      }
      for(const count of [1,6]){
        const camera={kind:'perspective',target:[0,.9,0],position:[0,.9,count===1?2.5:4.5],fov:.8}
        const views=[-.032,.032].map((x,i)=>({...camera,position:[x,.9,camera.position[2]],
          id:i?'right':'left',rect:[i*.5,0,.5,1]}))
        const actors=Array.from({length:count},(_,i)=>({id:'person'+i,asset:'Celia',
          position:[(i-(count-1)/2)*.9,0,0],rotation:[0,(i%3-1)*.17,0],
          motion:{clip:'walk',seconds:i*.13}}))
        const frame={camera,actors,nodes:[],ambient:1.6,sun:{position:[3,4,5],intensity:2,shadows:false}}
        for(const {bank} of sessions)bank.render({...frame},views)
        let max=0,first
        for(let t=0;t<3;t++){
          actors[0].motion.seconds=.17*t
          const images=sessions.map(({bank,meter,gl})=>{
            meter.measure(t,()=>bank.render({...frame},views))
            const pixels=new Uint8Array(width*height*4)
            gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL failure '+tier)
            return pixels
          })
          if(!first)first=images[0]
          else if(!images[0].some((v,i)=>v!==first[i]))throw Error('Frozen animation '+tier)
          for(let k=0;k<images[0].length;k++)max=Math.max(max,Math.abs(images[0][k]-images[1][k]))
        }
        // Poll between workloads. The profiler limits pending GPU queries to four.
        await new Promise(resolve=>setTimeout(resolve,40))
        const samples=sessions.map(({meter})=>meter.report().samples.slice(-3))
        const draws=samples.map(s=>s[0].draws),triangles=samples.map(s=>s[0].triangles)
        const row={tier,count,max,draws,triangles,batches:samples[1][0].actorBatches,
          gpuMs:samples.map(s=>s.map(x=>x.gpuMs)),submitMs:samples.map(s=>s.map(x=>x.submitMs))}
        if(max>1||!triangles[0]||triangles[0]!==triangles[1]||
            (count===1?draws[0]!==draws[1]:draws[0]<=draws[1]))throw Error(JSON.stringify(row))
        results.push(row)
        if(tier==='crowd'){
          frame.sun.shadows=true
          frame.nodes=[{id:'floor',shape:'box',position:[0,-.1,0],scale:[8,.2,4]}]
          const stereo=views.map(v=>({...v,rect:[0,0,1,1]}))
          for(const seconds of [.3,.55]){
            actors[0].motion.seconds=seconds
            const paired=sessions.map(({bank,meter,view,gl},mode)=>{
              const renderer=surfaces.get(view),eyes=[]
              const drawEye=v=>{
                meter.measure(1,()=>bank.render({...frame},[v]))
                const image=new Uint8Array(width*height*4)
                gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,image)
                eyes.push({image,draws:meter.latest().draws,batches:meter.latest().actorBatches})
              }
              if(mode)drawStereo(renderer,stereo,drawEye)
              else stereo.forEach(drawEye)
              if(!renderer.shadowMap.autoUpdate)throw Error('Leaked shadow settings')
              return eyes
            })
            const draws=paired.map(s=>s.map(e=>e.draws))
            let max=0
            for(let eye=0;eye<2;eye++){
              const a=paired[0][eye].image,b=paired[1][eye].image
              for(let k=0;k<a.length;k++)max=Math.max(max,Math.abs(a[k]-b[k]))
            }
            const row={tier,count,seconds,max,draws,shadows:true}
            if(max>1||draws[0][0]!==draws[1][0]||draws[0][1]<=draws[1][1]||
                (count>1&&!paired[1][1].batches.submissions))throw Error(JSON.stringify(row))
            results.push(row)
            await new Promise(resolve=>setTimeout(resolve,40))
            for(const {meter} of sessions)meter.latest()
          }
        }
      }
    }finally{
      for(const {view,bank,meter} of sessions){meter.dispose();bank.dispose();view.dispose()}
    }
  }
  return results
}
