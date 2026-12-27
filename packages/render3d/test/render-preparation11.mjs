// Real Three.js programs, visible frame pixels, cold/retained views and actual LoadingSession tasks.
export async function check(){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {CharacterPreparation3D}=await import('@morvillestudios/maverick/production')
  const {LoadingSession}=await import('/browser.js')
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  async function reject(promise,pattern){
    try{await promise}catch(e){assert(pattern.test(e.name+' '+e.message),String(e));return}
    throw Error('Expected rejection: '+pattern)
  }
  const report={browser:navigator.userAgent}
  const now=()=>performance.now()
  const start=now(),bytes=await (await fetch('/rowan.glb')).arrayBuffer()
  report.downloadMs=now()-start
  const frame=(amount=.2,id='lead')=>({
    camera:{kind:'perspective',position:[0,1,3],target:[0,1,0],fov:.84},
    sun:{intensity:1.6,position:[2,3,2],shadows:true,shadowSize:256},
    nodes:[{id:'floor',shape:'box',position:[0,-.04,0],scale:[4,.08,4],color:0xeeccaa}],
    actors:[{id,asset:'rowan',colors:{top:amount>.3?0x463bc3:0xae4017},
      portrait:{version:1,quality:'balanced',materials:{
        bodySkin:{role:'skin',thickness:amount,scattering:.32,gloss:amount,
          layers:[{color:0xffdddd,strength:amount,roughness:amount}]}
      }}}]
  })
  const variant={...frame(.9),background:0x147a41}
  const matches=(a,b)=>a.every((v,i)=>v===b[i])
  async function trial(enabled){
    const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true})
    let compiled=0
    const create=gl.createProgram.bind(gl)
    gl.createProgram=()=>{compiled++;return create()}
    const view=createViewport(canvas,{studio:true,retain2D:true}),queue=new CharacterPreparation3D(view)
    view.resize(256,256,1)
    const loading=new LoadingSession()
    const phase=name=>console.log('[actor-test] '+name)
    phase(enabled?'first warm-up':'baseline')
    const read=()=>{
      const pixels=new Uint8Array(256*256*4)
      gl.readPixels(0,0,256,256,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      assert(!gl.getError(),'Invalid GL state')
      return pixels
    }
    const metrics={progress:[]},progress=(...step)=>metrics.progress.push(step)
    const observed=[],counts=[]
    function draw(data){
      const before=now()
      view.render(data)
      const pixels=read()
      counts.push(compiled);observed.push(now()-before)
      return pixels
    }
    try{
      const t0=now()
      const info=await view.loadGLB('rowan',bytes.slice(0))
      metrics.decodeMs=now()-t0
      assert(['bodySkin','cropMat','eyeBallMat','top'].every(n=>info.materials.includes(n)),'Incomplete actor fixture')
      const t1=now()
      if(enabled){
        await reject(queue.variants([]),/first frame/)
        const request=loading.run('intro',batch=>batch.task('programs',
          (signal,pulse)=>queue.first(frame(),{signal,pulse,progress})))
        await request.ready
        assert(loading.snapshot.completed===1,'Loading session task not committed')
        metrics.cold=loading.get('programs')
        assert(metrics.cold.timing.newPrograms>0&&metrics.cold.presentationPrograms===0,'First draw compiled after prime '+JSON.stringify(metrics.cold))
      }else view.render(frame())
      const visible=read()
      metrics.visibleMs=now()-t1
      const coldCount=compiled
      observed.push(metrics.visibleMs)
      const interaction=draw(frame()),count=compiled
      metrics.postFirstPrograms=count-coldCount
      if(enabled)assert(count===coldCount,'First interaction compiled extra programs '+JSON.stringify(metrics))
      assert(matches(visible,interaction),'Initial frame changed')
      metrics.firstInteractionMs=observed.at(-1)
      if(enabled){
        phase('repeat')
        metrics.warm=await queue.first(frame(),{progress})
        assert(!metrics.warm.timing.newPrograms&&compiled===count,'Repeat recompiled')
        assert(matches(visible,read()),'Warm pixels differ')
        const [outfit]=await queue.variants([{id:'outfit',frame:variant}],{progress})
        assert(!outfit.timing.newPrograms&&compiled===count,'Parameter change compiled programs')
        assert(matches(visible,read()),'Variant covered visible pixels')
        assert(metrics.progress.map(p=>p[0]+p[1]).join()==='first0,first1,first0,first1,outfit0,outfit1','Progress order')
        metrics.outfit=outfit
      }
      const swapped=draw(variant)
      metrics.firstSwapMs=observed.at(-1)
      assert(!matches(visible,swapped),'Outfit did not change')
      for(let i=0;i<8;i++)draw(frame(.1+i*.08))
      assert(compiled===count,'Uniform-only edits triggered compilation '+JSON.stringify({enabled,count,counts}))
      metrics.worstDrawMs=Math.max(...observed)
      metrics.programs=compiled
      if(enabled){
        phase('identity')
        const before=compiled
        const changed=await queue.first(frame(.4,'second'))
        metrics.identityPrograms=compiled-before
        assert(changed.stats.draws>0&&!metrics.identityPrograms,'Actor identity change compiled '+metrics.identityPrograms)
        const optional=frame(.4,'second')
        optional.actors[0].portrait.materials.top={role:'standard',layers:[{color:0x112244,strength:.8}]}
        const previous=read()
        const [coat]=await queue.variants([{id:'outerwear',frame:optional}])
        const warmed=compiled
        assert(warmed>before&&matches(previous,read()),'Optional structure did not compile invisibly')
        const result=draw(optional)
        assert(!matches(previous,result)&&warmed===compiled,'Optional material did not survive until use')
        metrics.optional={ms:coat.totalMs,programs:warmed-before}
        const controller=new AbortController()
        const pending=queue.first(frame(),{signal:controller.signal})
        controller.abort()
        await reject(pending,/AbortError/)
        await reject(queue.first({...frame(),actors:[{id:'missing',asset:'missing'}]}),/not loaded/)
        await queue.first(frame())
        await reject(queue.variants([{id:'a',frame:variant},{id:'a',frame:variant}]),/duplicate/)
        const stale=queue.first(frame())
        const original=draw(variant)
        await reject(stale,/AbortError/)
        assert(matches(original,read()),'Interrupted compile replaced the new frame')
        await queue.first(frame())
        phase('context loss')
        const ext=gl.getExtension('WEBGL_lose_context')
        assert(ext,'Context-loss extension unavailable')
        const event=name=>new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(Error('Timed out waiting for '+name)),10000)
          canvas.addEventListener(name,()=>{clearTimeout(timer);resolve()},{once:true})
        })
        const lost=event('webglcontextlost')
        const loss=queue.first(frame())
        ext.loseContext()
        await reject(loss,/AbortError|lost/i)
        await lost
        await reject(queue.first(frame()),/lost/)
        const restored=event('webglcontextrestored')
        phase('restoration')
        await new Promise(resolve=>setTimeout(resolve,50))
        ext.restoreContext()
        await restored
        const retry=await queue.first(frame())
        assert(retry.stats.status==='ready'&&retry.timing.newPrograms>0&&matches(visible,read()),'Restore parity')
        const abandoned=queue.variants([{id:'pending',frame:variant}])
        queue.dispose()
        await reject(abandoned,/AbortError/)
        await reject(queue.first(frame()),/disposed/)
      }
      return {visible,swapped,metrics}
    }finally{loading.dispose();queue.dispose();view.dispose()}
  }
  const direct=await trial(false),prepared=await trial(true)
  assert(matches(direct.visible,prepared.visible)&&matches(direct.swapped,prepared.swapped),'Prepared and direct pixels differ')
  return {...report,disabled:direct.metrics,enabled:prepared.metrics}
}
