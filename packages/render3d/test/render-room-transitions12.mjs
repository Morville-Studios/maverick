// Browser-only managed memory accounting. No instrumentation is installed in gameplay.
export async function check(trace,build,smoke=false){
  const {DataTexture}=await import('three')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {deviceCharacter3D,CastLibrary3D,FrameProfiler3D,createRoomSimulation,
    createRoomCharacters3D,starterRoom,assetHash}=await import('@morvillestudios/maverick/production')
  const {raycast3D}=await import('/dist/runtime-physics.js')
  const assert=(ok,label)=>{if(!ok)throw Error(label)}
  const revision='1b5025406521112875666417610d4d9ee315b28a08c56a509e2f1340ad587522'
  const member='celia-leung'
  const {manifest,costs}=deviceCharacter3D(build,'town-celia-v21-pico4-v2',revision,member)
  const files=new Map(costs.map(e=>[e.sha256,e]))
  // The common test camera cuts use different distances than the shipping headset profile.
  manifest.variants[0].tiers.forEach((t,i)=>t.from=[0,4,9,18][i])
  const budgetBytes=256*1024*1024, width=1920,height=1080
  const peaks={},runs=[],contexts=[],checks={}
  let portraitBytes=0
  function sample(){
    const row={references:0,encoded:0,pending:0,buffers:0,textures:0,decoding:0,resident:0,portraitBytes}
    for(const {library,models} of contexts){
      const {references,pendingBytes,activeBytes,idleBytes}=library.residency
      row.references+=references
      row.encoded+=activeBytes+idleBytes
      row.pending+=pendingBytes
      for(const {resources:r,ready} of models.values()){
        row.buffers+=r.accessorBytes
        row.textures+=r.textureBytes
        if(!ready)row.decoding+=r.estimatedResidentBytes
        else row.resident+=r.estimatedResidentBytes
      }
    }
    row.total=row.encoded+row.pending+row.resident+row.decoding+portraitBytes
    for(const [k,v] of Object.entries(row))peaks[k]=Math.max(peaks[k]??0,v)
    assert(row.total<=budgetBytes,'Desktop streaming budget exceeded '+JSON.stringify(row))
    return row
  }
  function viewport(){
    const canvas=document.createElement('canvas'),view=createViewport(canvas)
    view.resize(width,height,1)
    const gl=canvas.getContext('webgl2'),meter=new FrameProfiler3D(view)
    const models=new Map()
    let loads=0
    const library=new CastLibrary3D({
      get status(){return view.status},
      async loadGLB(id,data,signal){
        const entry=files.get(await assetHash(data))
        assert(entry&&!Array.from(models.values()).some(m=>m.entry===entry),'Duplicate active decode')
        const model={entry,resources:entry.resources,ready:false}
        models.set(id,model)
        loads++
        sample()
        try{
          const info=await view.loadGLB(id,data,signal)
          model.ready=true
          sample()
          return info
        }catch(e){models.delete(id);throw e}
      },
      unloadGLB(id){
        assert(models.delete(id),'Unexpected unload')
        view.unloadGLB(id)
        sample()
      }
    })
    const ctx={canvas,view,gl,meter,models,library,get loads(){return loads}}
    contexts.push(ctx)
    return ctx
  }
  const main=viewport(),other=viewport(),{gl}=main
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
  const read=async(hash,signal)=>{
    sample()
    const r=await fetch('/'+files.get(hash).file,{signal})
    assert(r.ok,'Missing tier')
    return r.arrayBuffer()
  }
  function setup(ctx,count,reader=read,revisionId=revision){
    const room=starterRoom(),{bytes,sha256}=costs.at(-1)
    room.nodes=[]
    room.world.sun.shadows=false
    room.assets=[{id:'hero',bytes,sha256,tiers:{member,manifest:{...manifest,revision:revisionId},
      build:{...build,revision:revisionId}}}]
    room.actors=Array.from({length:count},(_,i)=>({
      id:String.fromCharCode(97+i),position:[(i-(count-1)/2)*.65,0,2],control:'static',
      asset:'hero',idle:'idle',character:{portrait:{version:1,materials:{
        bodySkin:{role:'skin',detail:'map',layers:[{color:i%2?0xf16525:0x2677fa,strength:.85}]}
      }}}
    }))
    const sim=createRoomSimulation(room)
    const map=new DataTexture(new Uint8Array([120,100,90,0]),1,1)
    map.needsUpdate=true
    portraitBytes+=map.image.data.byteLength
    const cast=createRoomCharacters3D(room,ctx.library,reader,{map})
    let seconds=0
    return {
      async cut({distance,lod,focus},signal){
        const camera={kind:'perspective',position:[0,.9,2+distance],target:[0,.9,2],fov:1.2}
        const frame={...sim.frame(),camera}
        const result=await cast.present(frame,[{camera,width,height}],seconds++,
          {profile:'quality',focus:count===1?'a':focus,maxHigh:1},signal)
        assert(result.tiers.every(t=>t.lod===lod),'Wrong tier '+JSON.stringify(result.tiers))
        assert(result.decisions.find(d=>d.material==='quality')?.id===(count===1?'a':focus),'Wrong focus')
        assert(new Set(result.frame.actors.map(a=>a.asset)).size===1,'Unshared model')
        for(const [i,a] of result.frame.actors.entries()){
          const source=frame.actors[i],[x,,z]=source.position
          assert(a.id===source.id&&!a.motions&&a.motion.seconds===source.motion.seconds&&
            a.portrait.materials.bodySkin.detail===map,'Changed actor')
          assert(raycast3D(result.targets,[x,.9,z+1],[x,.9,z])?.id===a.id,'Wrong picking target')
        }
        sample()
        return result.frame
      },
      release(){
        cast.dispose();map.dispose();portraitBytes-=map.image.data.byteLength
      }
    }
  }
  function draw(ctx,frame){
    const stats=ctx.view.render(frame)
    const err=ctx.gl.getError()
    assert(stats.draws>0&&stats.triangles>0&&err===ctx.gl.NO_ERROR,
      'Invalid Room draw '+JSON.stringify({stats,err,actors:frame.actors.length,position:frame.camera.position}))
    const memory=ctx.meter.memory()
    for(const [k,v] of Object.entries(memory))peaks[k]=Math.max(peaks[k]??0,v)
    return stats
  }
  function pixels(frame){
    draw(main,frame)
    const bytes=new Uint8Array(width*height*4)
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
    assert(gl.getError()===gl.NO_ERROR,'Readback failed')
    return bytes
  }
  async function recover(frame){
    const before=pixels(frame)
    const loss=gl.getExtension('WEBGL_lose_context')
    assert(loss,'No context loss extension')
    const event=name=>new Promise(resolve=>main.canvas.addEventListener(name,resolve,{once:true}))
    const lost=event('webglcontextlost')
    loss.loseContext()
    await lost
    assert(main.view.status==='lost','Context did not enter lost state')
    await new Promise(done=>setTimeout(done,100))
    const restored=event('webglcontextrestored')
    loss.restoreContext()
    await restored
    assert(main.view.status==='ready','Context recovery failed')
    const after=pixels(frame)
    assert(before.every((v,i)=>v===after[i]),'Changed pixels after recovery')
    checks.recovery='exact RGBA'
  }
  try{
    const cast=setup(main,2),first=await cast.cut(trace[3])
    const before=pixels(first)
    const changed=first.actors.map((a,i)=>i?a:{...a,portrait:undefined})
    const after=pixels({...first,actors:changed})
    let left=0,right=0
    for(let i=0;i<after.length;i+=4)if(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2]){
      if((i/4)%width<width/2-160)left++
      if((i/4)%width>width/2+160)right++
    }
    assert(left>0&&!right,'Material isolation '+JSON.stringify({left,right}))
    checks.materialPixels={left,right}
    await recover(first)
    cast.release()
    assert(gl.getError()===gl.NO_ERROR,'Invalid GL release after restore')
    // An independent Room revision borrows the same files with a different tier.
    // Cancelling one of two borrowers must not retire the shared pending decode.
    const old=setup(main,1),oldFrame=await old.cut(trace[0])
    draw(main,oldFrame)
    let resume,started
    const gate=new Promise(resolve=>resume=resolve),waiting=new Promise(resolve=>started=resolve)
    const slow=async(hash,signal)=>{started();await gate;return read(hash,signal)}
    const revisionId=revision+'-test-rebind'
    const drop=setup(main,1,slow,revisionId),keep=setup(main,1,slow,revisionId)
    const cancel=new AbortController()
    const aborted=drop.cut(trace[1],cancel.signal).then(()=>false,e=>e.name==='AbortError')
    const replacement=keep.cut(trace[1])
    await waiting
    assert(sample().references===3,'Pending borrow not shared')
    cancel.abort()
    assert(await aborted,'Cancellation failed')
    drop.release()
    draw(main,oldFrame)
    resume()
    const newer=await replacement
    draw(main,newer)
    assert(main.models.size===2&&sample().references===2,'Old revision lost')
    old.release()
    draw(main,newer)
    keep.release()
    assert(!sample().total,'Failed to release overlapping revisions')
    checks.sharedCancellation=true
    for(const count of [1,6,9]){
      let retained
      for(let cycle=0;cycle<(smoke?1:10);cycle++){
        console.log('[actor-test] Room '+count+' actors, cycle '+(cycle+1))
        const start=main.loads
        let fail=false
        const a=setup(main,count,(hash,signal)=>fail?Promise.reject(Error('Missing replacement')):read(hash,signal))
        const b=setup(other,1)
        const secondary=await b.cut(trace[0])
        draw(other,secondary)
        for(const [i,shot] of trace.entries()){
          const current=await a.cut(shot)
          draw(main,current)
          if(i===0){
            fail=true
            await a.cut(trace[1]).then(()=>{throw Error('Missing model accepted')},e=>{
              assert(e.message==='Missing replacement','Unexpected failure '+e)
            })
            fail=false
            draw(main,current)
          }
          if(i===3)assert(sample().references===count+1,'Wrong lease count')
        }
        assert(main.loads-start===7,'Duplicate loads or missing transitions')
        a.release()
        assert(!main.library.residency.entries,'Active lease after first exit')
        draw(other,secondary)
        b.release()
        const end=sample()
        assert(!end.total&&!end.references,'Leases survived teardown')
        const empty={...secondary,actors:[]}
        const after=contexts.map(ctx=>{
          const {geometries,textures}=ctx.view.render(empty)
          return {geometries,textures,...ctx.meter.memory()}
        })
        retained??=JSON.stringify(after)
        assert(JSON.stringify(after)===retained,'Growing retained resources '+JSON.stringify(after))
        runs.push({count,cycle,after})
      }
    }
    return {renderer,ua:navigator.userAgent,width,height,smoke,budgetBytes,peaks,checks,runs,end:sample()}
  }finally{
    for(const {library,meter,view} of contexts){library.dispose();meter.dispose();view.dispose()}
  }
}
