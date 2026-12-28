// Count actual GL work on both sides of the hidden preparation boundary.
// No image readbacks until the timed interaction has been submitted.
export async function check(reverse=false,smoke=false,trial=false,overlap=false,earlyDepth=false,shadowOnly=false,share=false,matched=false,handoff=false,lifetime=false,dual=false,uniforms=false,looks=false,integrated=false){
  if(integrated&&(earlyDepth||overlap||handoff||lifetime||dual||uniforms||looks))throw Error('Cannot mix package and isolated preparation')
  const {initializers}=await import('/dist/shader-ready.js')
  const {trialDepth,trialTransmission}=await import('/depth-prepare12.mjs')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const {CharacterPreparation3D,CharacterQuality3D,projectedDetail3D}=await import('@morvillestudios/maverick/production')
  const {surfaces}=await import('/dist/passes.js')
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  const rows=[]
  async function run(count,profile,scale,prepare){
    const canvas=document.createElement('canvas'),view=createViewport(canvas,{studio:true,shareActorMaterials:share,prepareCharacterPasses:integrated})
    const queue=new CharacterPreparation3D(view),scheduler=new CharacterQuality3D()
    const renderer=surfaces.get(view),gl=canvas.getContext('webgl2')
    const transmission=dual&&prepare?trialTransmission(renderer):undefined
    const now=()=>performance.now()
    let stage
    const begin=label=>stage={label,draws:0,hidden:0,links:0,uploadMs:0,linkMs:0,start:now()}
    const phases=[]
    if(uniforms&&prepare){
      // This fixture always has textures. The first explicit upload follows
      // link validation and precedes presentation. Keep all diagnostics on.
      const init=renderer.initTexture
      let last
      renderer.initTexture=function(texture){
        if(last!==stage){
          last=stage
          const start=now()
          for(const program of renderer.info.programs)program.getUniforms()
          stage.uniformMs=now()-start
        }
        return init.call(this,texture)
      }
    }
    const end=()=>{
      const {start,...rest}=stage
      phases.push({...rest,ms:now()-start,programs:renderer.info.programs.length})
    }
    const render=renderer.render.bind(renderer)
    // Isolated lifetime probe. Retain one existing owner of each program set.
    const held=new Map()
    let outgoing
    function release(){
      for(const restore of held.values())restore()
      held.clear()
    }
    function retain(scene){
      scene.traverseVisible(mesh=>{
        if(!mesh.isSkinnedMesh)return
        const m=mesh.material
        const programs=renderer.properties.get(m).programs
        if(!programs?.size)return
        const key=Array.from(programs.values(),p=>p.id).sort().join(',')
        if(held.has(key))return
        const dispose=m.dispose
        let requested=false
        m.dispose=()=>{requested=true}
        held.set(key,()=>{
          m.dispose=dispose
          if(requested)m.dispose()
        })
      })
    }
    let hidden=false
    renderer.render=(...args)=>{
      hidden=renderer.getScissorTest()&&renderer.getScissor({copy:v=>v}).z===0
      try{
        const result=render(...args)
        if(lifetime&&prepare&&stage.label==='return'&&args[0].isScene)outgoing=args[0]
        return result
      }finally{hidden=false}
    }
    for(const key of ['linkProgram','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced',
      'texImage2D','texSubImage2D','bufferData','bufferSubData']){
      const call=gl[key].bind(gl)
      gl[key]=(...args)=>{
        if(key.startsWith('draw')){
          if(stage.linksBeforeDraw===undefined)stage.linksBeforeDraw=stage.links
          if(hidden)stage.hidden++
          else stage.draws++
          return call(...args)
        }
        const start=now(),result=call(...args)
        if(key==='linkProgram'){stage.links++;stage.linkMs+=now()-start}
        else stage.uploadMs+=now()-start
        return result
      }
    }
    try{
      begin('setup')
      const size=Math.round(400*scale)
      view.resize(size,size,1)
      const camera={kind:'perspective',position:[0,.88,count===9?10:7],target:[0,.88,0],fov:.63}
      const views=[{camera,width:size,height:size}]
      const people=Array.from({length:count},(_,i)=>{
        const x=(i-(count-1)/2)*.67
        return {id:'cast'+i,x,screen:projectedDetail3D([x,.85,0],.9,views),motion:i===0?'live':'baked'}
      })
      function frame(swap,focus,live=true){
        const plan=scheduler.plan(.25,people,{profile,focus,maxSecondary:live?1:0})
        assert(plan.slice(1).every(d=>!d.secondary&&d.poseTime===.25),'Baked motion changed')
        assert(plan.find(d=>d.id===focus).castShadow,'Missing focus')
        if(live)assert(plan[0].resetSecondary,'Live motion was not re-anchored')
        return {camera,ambient:1.45,sun:{position:[3,4,5],intensity:1.9,shadows:true,shadowSize:512},
          nodes:[{shape:'box',id:'floor',position:[0,-.06,0],scale:[10,.1,4]}],
          actors:people.map(({id,x},i)=>({id,asset:swap?'next':'lead',position:[x,0,0],
            colors:{top:swap?0xff5533:0x3399ff},castShadow:plan[i].castShadow,
            motion:{clip:'walk',seconds:plan[i].poseTime+i*.09},
            portrait:{version:1,quality:plan[i].material,materials:{bodySkin:{role:'skin',thickness:.44,scattering:.67}}}}))}
      }
      end()
      const start=now()
      begin('fetch')
      const files=reverse?['rts','crowd']:['crowd','rts']
      const timings={}
      const downloads=files.map(async tier=>{
        const response=await fetch('/celia-leung.'+tier+'.glb')
        assert(response.ok,tier)
        const bytes=await response.arrayBuffer()
        timings[tier]={download:now()-start}
        return bytes
      })
      async function load(tier,data){
        timings[tier].decodeStart=now()-start
        await view.loadGLB(tier==='crowd'?'lead':'next',data)
        timings[tier].decoded=now()-start
      }
      let initial,next
      async function first(){
        end()
        initial=frame(false,people[0].id)
        next=frame(true,people.at(-1).id,false)
        frame(false,people[0].id)
        begin('first')
        if(prepare){
          const restore=earlyDepth?trialDepth(renderer,shadowOnly,matched):undefined
          try{stage.preparation=(await queue.first(initial)).timing}
          finally{
            if(restore&&smoke)stage.keys=[renderer.earlyKeys,renderer.info.programs.map(p=>p.cacheKey)]
            restore?.()
            if(smoke)stage.retained=renderer.info.programs.map(p=>p.cacheKey)
          }
        }else view.render(initial)
        end()
      }
      if(overlap){
        // Both assets must be ready before accepting input. The independent
        // load may overlap the first presentation, never the interactive draw.
        await Promise.all(files.map(async (tier,i)=>{
          await load(tier,await downloads[i])
          if(tier==='crowd')await first()
        }))
      }else{
        const data=await Promise.all(downloads)
        end()
        begin('decode')
        await Promise.all(files.map((tier,i)=>load(tier,data[i])))
        await first()
      }
      await tick()
      begin('interaction')
      view.render(initial)
      end()
      await tick()
      const interactiveMs=now()-start
      if(prepare){
        begin('optional')
        const [variant]=await queue.variants([{id:'swap',frame:next}])
        stage.preparation=variant.timing
        end()
      }
      const hashes=[]
      for(const [label,input] of [['swap',next],['repeat',next],['return',initial]]){
        begin(label)
        view.render(input)
        end()
        assert(stage.draws>0&&gl.getError()===gl.NO_ERROR,label)
        if(label==='repeat')assert(!stage.links,'Repeated view linked new programs')
        const pixels=new Uint8Array(size*size*4)
        gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        hashes.push(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels))).join('.'))
      }
      assert(hashes[0]===hashes[1]&&hashes[0]!==hashes[2],'Swap output')
      assert(prepare===phases.some(p=>p.hidden>0),'Incorrect hidden draw count')
      const transition=now()
      if(lifetime&&prepare){
        retain(outgoing)
        outgoing=undefined
      }
      if(handoff&&prepare){
        begin('before-bank')
        const [variant]=await queue.variants([{id:'camera outfit',frame:next}])
        stage.preparation=variant.timing
        end()
        assert(!stage.links&&stage.hidden>0,'Unexpected camera outfit preparation')
      }
      // Use the same fixed frame for every look. The preview scheduler has
      // already run and cannot change the sampling clock during a capture.
      const bank=createCameraBank(view)
      try{
        const sequence=['realistic','cel','anime','realistic']
        for(const [index,look] of sequence.entries()){
          const panels=[{...camera,id:'cast',rect:[0,0,1,1],settings:{look}}]
          begin('panel-'+look)
          if(prepare){
            const start=initializers.get(view)
            if(looks&&!index){
              const future=[...new Set(sequence)].slice(1).map(style=>({...panels[0],id:style,settings:{look:style}}))
              // Inject only in the synchronous compile callback. The actual
              // submission and all readbacks use the original single panel.
              initializers.set(view,(frame,signal,steps,measure)=>start(frame,signal,{
                ...steps,compile(scene,camera){
                  panels.push(...future)
                  try{steps.compile(scene,camera)}finally{panels.length=1}
                }
              },measure))
            }
            try{await bank.prepareFrameAsync(next,panels,{measure:{report:t=>stage.preparation=t},
              ...(integrated&&!index?{upcomingLooks:sequence.slice(1)}:{})})}
            finally{if(looks&&!index)initializers.set(view,start)}
          }
          else bank.render(next,panels)
          end()
          begin('repeat-'+look)
          bank.render(next,panels)
          end()
          assert(!stage.links&&stage.draws,'Unprepared repeat '+look)
          const bytes=bank.capture(next,panels,'beauty').rgba
          hashes.push(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('.'))
        }
        assert(hashes[3]===hashes[6]&&new Set(hashes.slice(3)).size===3,'Stale panel style')
      }finally{bank.dispose()}
      const row={count,profile,scale,prepare,interactiveMs,totalMs:now()-start,phases,timings,hashes}
      if(transmission)row.transmission=transmission.stats()
      if(trial||handoff||lifetime||integrated){
        begin('resume-after-bank')
        const draw=i=>{
          for(const [n,actor] of initial.actors.entries())actor.motion.seconds=i/60+n*.09
          view.render(initial)
        }
        for(let i=0;i<120;i++){
          draw(i)
          if(!i){
            if(lifetime&&prepare){
              row.retained=held.size
              assert(row.retained>0,'No materials retained')
              release()
              assert(!stage.links,'Gameplay return linked '+stage.links)
            }
            end()
            if(handoff&&prepare)assert(!stage.links,'Prepared gameplay return linked programs')
            begin('repeat-after-bank')
          }
          await tick()
          if(!i)row.transitionMs=now()-transition
          if(!trial)break
        }
        end()
        if(!trial){rows.push(row);return hashes}
        assert(!stage.links&&gl.getError()===gl.NO_ERROR,'Repeated gameplay view linked after camera bank')
        begin('steady')
        const samples=[]
        let last=now()
        const started=last
        do{
          draw(samples.length)
          await tick()
          const t=now()
          samples.push(t-last)
          last=t
        }while(last-started<60000)
        const error=gl.getError()
        assert(stage.links===0&&error===gl.NO_ERROR,'Steady replay links '+stage.links+' GL error '+error)
        Object.assign(row,{samples,durationMs:last-started})
      }
      rows.push(row)
      return hashes
    }finally{
      release()
      queue.dispose()
      view.dispose()
      if(transmission){
        const left=transmission.stats().live
        transmission.dispose()
        assert(!left,'Unreleased transmission owners '+left)
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
  if(trial){
    await run(6,'balanced',.8,true)
    return {reverse,overlap,earlyDepth,shadowOnly,share,matched,handoff,lifetime,dual,uniforms,looks,integrated,rows}
  }
  for(const count of smoke?[6]:[1,6,9])for(const profile of smoke?['balanced']:['performance','balanced','quality']){
    for(const scale of smoke?[.8]:[.65,.8,1]){
      const a=await run(count,profile,scale,reverse),b=await run(count,profile,scale,!reverse)
      assert(a.join()===b.join(),'Preparation changed pixels')
    }
  }
  return {reverse,rows}
}
