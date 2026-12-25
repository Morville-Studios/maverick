export async function check(baseline=false,shadows=false){
  const {FrameProfiler3D}=await import('/dist/diagnostics.js')
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const bytes=await (await fetch('/rowan.glb')).arrayBuffer()
  const sessions=[]
  const camera={kind:'perspective',position:[0,1,5],target:[0,1,0],fov:.8}
  const views=[{...camera,id:'left',rect:[0,0,.5,1]},{...camera,id:'right',position:[1,1,4],rect:[.5,0,.5,1]}]
  try{
    const results=[]
    for(const batchActorSkins of [false,true]){
      const canvas=document.createElement('canvas')
      canvas.width=640;canvas.height=360
      const view=createViewport(canvas,{batchActorSkins}),bank=createCameraBank(view)
      const meter=new FrameProfiler3D(view)
      sessions.push({view,bank,meter})
      const gl=canvas.getContext('webgl2'),asset=await view.loadGLB('rig',bytes)
      const actors=Array.from({length:4},(_,i)=>({id:'person'+i,asset:'rig',position:[(i-1.5)*.67,0,0],
        motion:{clip:'walk',seconds:.2},colors:{[asset.materials[0]]:i%2?0xff4455:0x003366},
        clipLayers:[{clip:'run',seconds:i/8,mask:{hand_r:.7}}],
        jointOffsets:{hand_l:[.1*i,0,0]}}))
      const frame={camera,actors,nodes:[],ambient:1.6,sun:{position:[3,4,5],intensity:2,shadows}}
      let cold,warm
      const first=new Uint8Array(640*360*4)
      await bank.prepareFrameAsync(frame,views,{measure:{report:t=>cold=t,readback:()=>{
        gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,first)
      }}})
      await bank.prepareFrameAsync(frame,views,{measure:{report:t=>warm=t}})
      const ready=new Uint8Array(first.length)
      gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,ready)
      if(first.some((v,i)=>v!==ready[i]))throw Error('First prepared frame incomplete')
      const images=[]
      for(const t of [0,.3,.1,0]){
        actors[0].motion.seconds=t
        const start=performance.now(),stats=meter.measure(images.length,()=>bank.render({...frame},views))
        const pixels=new Uint8Array(640*360*4)
        gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        images.push({pixels,stats,ms:performance.now()-start})
      }
      await new Promise(resolve=>setTimeout(resolve,25))
      const gpu=meter.report().samples.map(s=>s.gpuMs)
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',first)),
        b=>b.toString(16).padStart(2,'0')).join('')
      results.push({cold,warm,images,gpu,hash})
    }
    const [a,b]=results
    if(!a.images[0].pixels.some((v,i)=>v!==a.images[1].pixels[i]))throw Error('Actor did not advance')
    const draws=results.map(x=>x.images[0].stats.draws)
    let max=0
    for(let i=0;i<4;i++)for(let k=0;k<a.images[i].pixels.length;k++)
      max=Math.max(max,Math.abs(a.images[i].pixels[k]-b.images[i].pixels[k]))
    if(max>1||(shadows?draws[0]!==draws[1]:!baseline&&draws[0]<=draws[1]))throw Error(JSON.stringify({max,draws}))
    return {baseline,shadows,max,draws,hash:a.hash,gpuMs:results.map(x=>x.gpu),ms:results.map(x=>x.images.map(y=>y.ms)),isolated:{cold:a.cold,warm:a.warm},cold:b.cold,warm:b.warm}
  }finally{for(const {view,bank,meter} of sessions){meter.dispose();bank.dispose();view.dispose()}}
}
