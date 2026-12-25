// Hardware-only comparison. Never use a wall-time threshold as a correctness gate.
export async function repeatedCast(veil,reverse=false,noReadback=false){
  const {createViewport}=await import('/dist/index.js')
  const {FrameProfiler3D}=await import('/dist/diagnostics.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const model=await (await fetch('/rowan.glb')).arrayBuffer()
  const digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).join(',')
  const camera={kind:'perspective',position:[0,1.4,5],target:[0,1,0],fov:.75}
  const views=[{...camera,id:'left',rect:[0,0,.5,1]},
    {...camera,position:[1,1.1,5],id:'right',rect:[.5,0,.5,1]}]
  const report={noReadback,model:await digest(model),tests:[]}
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const quantiles=values=>{
    const clean=values.filter(Number.isFinite).sort((a,b)=>a-b)
    return [.5,.95].map(q=>clean[Math.ceil(clean.length*q)-1]??null)
  }
  for(const shared of [false,true]){
    const reference=[]
    for(const cache of reverse?[true,false]:[false,true]){
      const canvas=document.createElement('canvas')
      const view=createViewport(canvas,{studio:true,shareActorMaterials:shared,cacheActorPoses:cache})
      const gl=canvas.getContext('webgl2')
      const debug=gl.getExtension('WEBGL_debug_renderer_info')
      if(debug)report.device=gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
      const meter=new FrameProfiler3D(view),bank=createCameraBank(view)
      const result={shared,cache,rows:[],comparisons:0}
      report.tests.push(result)
      try{
        view.resize(640,360,1)
        const info=await view.loadGLB('rowan',model.slice(0))
        await view.loadGLB('veil',Uint8Array.from(atob(veil),s=>s.charCodeAt(0)).buffer)
        const color=info.materials.find(Boolean)
        check(color,'Missing tint target')
        const shot=(n,t,overlay=false)=>({camera,nodes:[],ambient:1.2,sun:{position:[.4,.8,1],intensity:2,shadows:overlay},
          actors:[...Array.from({length:n},(_,i)=>({
            id:'a'+i,asset:'rowan',position:[(i%4-1.5)*.66,.4,-Math.floor(i/4)*.8],scale:.68,
            colors:i%2?undefined:{[color]:i%4?0x00aa66:0xff0066},
            motion:{clip:'walk',seconds:t+i*.08,loop:true}
          })),...(overlay?[{id:'layer',asset:'veil',position:[-.6,.3,1.1]}]:[])]})
        let upload=0
        for(const key of ['texSubImage2D','texImage2D','texSubImage3D','texImage3D']){
          const fn=gl[key]
          gl[key]=function(...args){
            for(const arg of args)if(arg instanceof Float32Array)upload+=arg.byteLength
            return fn.apply(this,args)
          }
        }
        const pixels=new Uint8Array(640*360*4)
        const drain=()=>gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        let index=0
        const compare=async(label,image,n)=>{
          const poses=[]
          for(let i=0;i<n;i++)poses.push(await digest(view.readPose('a'+i).palette))
          const token=JSON.stringify([await digest(image.rgba),image.labels,poses])
          if(cache===reverse)reference.push(token)
          else {check(reference[index]===token,'Mismatch '+label+' '+n);result.comparisons++}
          index++
          return token
        }
        let first
        for(const n of [2,6,12,2]){
          for(const pass of ['beauty','alpha','depth','normal','id','shadow','motion']){
            const frame=shot(n,.125,true)
            const token=await compare(pass,bank.capture(frame,views,pass,pass==='motion'?{previous:bank.reference(shot(n,.05,true),views)}:{}),n)
            if(n===2&&pass==='beauty'){
              if(first)check(first===token,'Cast failed to reset')
              first=token
            }
          }
          for(const panels of [[{...views[0],rect:[0,0,1,1]}],views])for(const moving of [true,false]){
            const draw=i=>bank.render(shot(n,moving?i/24:.125),panels)
            for(let i=0;i<8;i++)draw(i)
            drain()
            const bytes=[],readback=[]
            let stats
            for(let i=8;i<32;i++){
              upload=0
              stats=meter.measure(i,()=>draw(i))
              bytes.push(upload)
              if(!noReadback){
                const start=performance.now()
                drain()
                readback.push(performance.now()-start)
              }
              if(i%4===3){
                if(noReadback)gl.flush()
                await new Promise(resolve=>setTimeout(resolve,noReadback?20:5))
              }
            }
            await new Promise(resolve=>setTimeout(resolve,40))
            const samples=meter.report().samples.slice(-24)
            check(samples.length===24&&!gl.isContextLost(),'Incomplete GPU trial')
            result.rows.push({n,panels:panels.length,moving,draws:stats.draws,triangles:stats.triangles,
              textures:samples.at(-1).textures,geometries:samples.at(-1).geometries,
              upload:quantiles(bytes),submit:quantiles(samples.map(s=>s.submitMs)),
              gpu:quantiles(samples.map(s=>s.gpuMs)),gpuSamples:samples.filter(s=>s.gpuMs!==null).length,
              readback:quantiles(readback),total:noReadback?null:quantiles(samples.map((s,i)=>s.submitMs+readback[i]))})
          }
        }
        await compare('shutter',await bank.expose({frame:61,rate:24,count:2,angle:180,seed:12},
          t=>({frame:shot(2,t,true),views})),2)
      }finally{meter.dispose();bank.dispose();view.dispose()}
    }
  }
  return report
}
