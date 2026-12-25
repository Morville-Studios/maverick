export async function check(veil){
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const bytes=await (await fetch('/rowan.glb')).arrayBuffer()
  const cameras=[{kind:'perspective',position:[0,1.4,5],target:[0,1,0],fov:.75,id:'a',rect:[0,0,.5,1]},
    {kind:'perspective',position:[1,1.1,5],target:[0,1,0],fov:.75,id:'b',rect:[.5,0,.5,1]}]
  const w=320,h=180
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const sessions=[]
  const counts=[2,6,12,200,2]
  try{
    for(const batchActorSkins of [false,true]){
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      const view=createViewport(canvas,{studio:true,batchActorSkins})
      const gl=canvas.getContext('webgl2')
      const bank=createCameraBank(view)
      const info=await view.loadGLB('rowan',bytes)
      await view.loadGLB('veil',Uint8Array.from(atob(veil),s=>s.charCodeAt(0)).buffer)
      let uploads=0
      const upload=gl.texSubImage2D.bind(gl)
      gl.texSubImage2D=(...args)=>{
        if(args[8] instanceof Float32Array)uploads+=args[4]*args[5]*16
        return upload(...args)
      }
      const uploadLayers=gl.texSubImage3D.bind(gl)
      gl.texSubImage3D=(...args)=>{
        if(args[10] instanceof Float32Array)uploads+=args[5]*args[6]*args[7]*16
        return uploadLayers(...args)
      }
      function draw(n,t,pass,overlay=false){
        const width=Math.ceil(Math.sqrt(n))
        const actors=Array.from({length:n},(_,i)=>({id:'a'+i,asset:'rowan',
          colors:i%2?undefined:{[info.materials[0]]:0xff2200},
          position:[(i%width-(width-1)/2)*.78,.3,-Math.floor(i/width)*.8],scale:.68,
          motion:{clip:'walk',seconds:(t+i)/24}}))
        if(overlay)actors[1].position=actors[0].position
        if(pass)actors.push({id:'badge',asset:'veil',attachedTo:{actor:'a0',joint:info.joints[0]},scale:.15})
        const frame={camera:cameras[0],sun:{position:[2,4,3],intensity:2},ambient:1.2,background:0x334466,
          nodes:overlay?[{id:'overlay',shape:'box',position:[-.1,.8,1],scale:[.8,.5,.05],
            materialProgram:{opacity:.4,layers:[]}}]:[],actors}
        cameras[0].position[0]=.2*Math.sin(t*.05)
        cameras[1].position[0]=1+.3*Math.cos(t*.05)
        if(pass){
          const previous=pass==='motion'?bank.reference({...frame,actors:actors.map(a=>a.motion?
            {...a,motion:{...a.motion,seconds:a.motion.seconds-.017}}:a)},cameras):undefined
          return bank.capture(frame,cameras,pass,{previous})
        }
        uploads=0
        const stats=bank.render(frame,cameras)
        const data=new Uint8Array(w*h*4)
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
        assert(!gl.getError(),'Draw error '+[batchActorSkins,n,t,stats.draws])
        return {data,stats,uploads}
      }
      // The viewport keeps a shared unit box for its whole lifetime.
      const baseline=view.render({camera:cameras[0],nodes:[{id:'overlay',shape:'box'}]})
      sessions.push({view,bank,draw,baseline})
    }
    const report=[]
    let samples=0,compared=0
    for(const n of counts){
      let error=0
      for(let t=0;t<3;t++){
        const [a,b]=sessions.map(s=>s.draw(n,t))
        let differing=0
        for(let i=0;i<a.data.length;i++){
          const d=Math.abs(a.data[i]-b.data[i])
          if(d)differing++
          error=Math.max(error,d)
        }
        const entry={n,t,error,differing,before:a.stats.draws,after:b.stats.draws,base:a.uploads,bytes:b.uploads,
          tris:a.stats.triangles,batched:b.stats.triangles}
        console.log('[actor-test] '+JSON.stringify(entry))
        assert(error<=1&&b.stats.triangles===a.stats.triangles,'Batch mismatch '+JSON.stringify(entry))
        if(t===2){
          report.push(entry)
          if(n===200)assert(entry.after<=entry.before*.25&&entry.bytes<=entry.base*.25,'Cost regression')
        }
      }
      for(let f=0;f<(n===200?4:29);f++){
        for(const pass of ['beauty','alpha','depth','normal','id','shadow','motion']){
          const [a,b]=sessions.map(s=>s.draw(n,f+1,pass,f===0))
          let delta=0
          for(let i=0;i<a.rgba.length;i++)delta=Math.max(delta,Math.abs(a.rgba[i]-b.rgba[i]))
          assert(delta<=(pass==='beauty'?1:0)&&JSON.stringify(a.labels)===JSON.stringify(b.labels),
            'Pass mismatch '+[pass,f,n,delta])
          compared++
        }
        samples++
        await new Promise(done=>setTimeout(done,2))
      }
      console.log('[actor-test] samples '+samples)
    }
    for(const {view,bank,baseline} of sessions){
      bank.dispose()
      view.unloadGLB('rowan');view.unloadGLB('veil')
      const stats=view.render({camera:cameras[0],nodes:[]})
      assert(stats.textures===baseline.textures&&stats.geometries===baseline.geometries,'Stale batches '+JSON.stringify(stats))
    }
    return {report,samples,compared}
  }finally{
    for(const {view,bank} of sessions){bank.dispose();view.dispose()}
  }
}
