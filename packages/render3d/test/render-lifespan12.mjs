// Browser lifecycle and ownership checks. The callback clock is controlled, not timed.
export async function check(){
  const {Game,Scene,SaveManager,GameAssetDelivery,contentDigest}=await import('/esm/index.js')
  const {createGraphicsSession3D,ParticleEmitter3D}=await import('@morvillestudios/maverick/production')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  const wait=async(test,label)=>{
    for(let i=0;i<1000;i++){
      if(test())return
      await new Promise(resolve=>setTimeout(resolve,10))
    }
    throw Error('Timeout '+label)
  }
  const report={cycles:0,suspends:0,manual:0,retries:0,restarts:0,banks:0,stale:0,failed:0,recovered:0}
  const counters={jobs:0,leases:0,bytes:0,handles:0}
  const real={requestAnimationFrame,cancelAnimationFrame,hidden:Object.getOwnPropertyDescriptor(document,'hidden')}
  const pending=new Map(),listeners=[]
  const add=EventTarget.prototype.addEventListener,remove=EventTarget.prototype.removeEventListener
  const observed=new Set(['visibilitychange','freeze','resume','pageshow','pagehide','blur','keyup','keydown',
    'webglcontextlost','webglcontextrestored'])
  let next=0,now=performance.now(),hidden=false,network=true,game,canvas,session,bank,emitter
  const host=document.body.appendChild(document.createElement('div'))
  const panels=document.body.appendChild(document.createElement('div'))
  const saved=new SaveManager('test-travel',1)
  const bytes=new Uint8Array(256)
  const sha256=await contentDigest(bytes)
  const delivery=new GameAssetDelivery({gameId:'test-travel',currentVersion:'1',
    fetcher:async()=>{
      if(!network)throw Error('connection lost')
      return new Response(bytes,{headers:{'cache-control':'no-store'}})
    }})
  const frame=ms=>{
    assert(pending.size===1,'Expected one animation loop, got '+pending.size)
    const [[id,callback]]=[...pending]
    pending.delete(id)
    callback(now+=ms)
    assert(pending.size===1,'Duplicate or lost loop')
  }
  class Travel extends Game{
    ticks=0
    elapsed=0
    position=0
    presses=0
    onReady(){this.Input.bindAction('move',['d'])}
    onDisengaged(){}
    onDraw(){this.Viewport.clear()}
    onKeyDown(){this.presses++}
    onUpdate(dt){
      this.ticks++
      this.elapsed+=dt
      if(this.Input.isActionPressed('move'))this.position++
    }
  }
  function audit(){
    return {...counters,bytes:counters.bytes+(session?.retainedBytes??0),loops:pending.size,listeners:listeners.length}
  }
  async function start(){
    game=new Travel({name:'travel',autoResumeOnFocus:true,viewport:{width:64,height:64,fps:60}})
    for(const id of ['east','west']){
      const scene=new Scene(game.Logger,{id})
      scene.onPreload=batch=>batch.task(id,async signal=>{
        counters.jobs++
        try{
          const value=await delivery.readAsset({url:location.origin+'/'+id,sha256},signal)
          counters.leases++
          counters.bytes+=value.byteLength
          return value
        }finally{counters.jobs--}
      },false,value=>{
        counters.leases--
        counters.bytes-=value.byteLength
      })
      game.Scenes.add(scene)
    }
    canvas=game.mount(host,{deferStart:true,shell:false})
    await game.launch('east',{quickPlay:true}).ready
    frame(0)
    const ctx=game.Sounds.outputContext
    assert(ctx,'Missing audio context')
    await game.Sounds.unlock()
    await wait(()=>ctx.state==='running','audio start')
    assert(game.Sounds.schedule(ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),{at:ctx.currentTime+120}),'Audio job missing')
    const last=saved.load('route')
    if(last)game.position=last.data.position
  }
  function stop(){
    game.terminate()
    game.unmount()
    assert(!host.querySelector('canvas')&&!game.IsLoopActive&&!game.Loading&&!game.Sounds.outputContext,'Stale game')
  }
  function hide(){
    hidden=true
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('pagehide'))
    document.dispatchEvent(new Event('freeze'))
  }
  function show(){
    document.dispatchEvent(new Event('resume'))
    hidden=false
    document.dispatchEvent(new Event('visibilitychange'))
    assert(game.IsPaused,'Resumed while still in page cache')
    window.dispatchEvent(new Event('pageshow'))
  }
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:1}
  const image={camera,nodes:[{shape:'box',id:'cube'}],ambient:1}
  const views=[{...camera,id:'one',rect:[0,0,1,1]}]
  function retire(automatic=false){
    if(!bank)return
    if(!automatic){
      emitter.dispose()
      bank.dispose()
    }
    counters.handles-=2
    let stale=false
    try{bank.render(image,views)}catch{stale=true}
    assert(stale,'Disposed camera bank rendered')
    stale=false
    try{emitter.attach(session.view)}catch{stale=true}
    assert(stale,'Disposed particle lease rebound')
    report.stale++
    bank=emitter=undefined
  }
  async function replace(lose){
    if(lose){
      const old=session.canvas,view=session.view
      const lost=new Promise(resolve=>add.call(old,'webglcontextlost',resolve,{once:true}))
      old.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
      await lost
      const replace=old.replaceWith
      let rejected=false,failedCanvas
      old.replaceWith=next=>{failedCanvas=next;throw Error('Interrupted replacement')}
      try{await session.recover()}catch(e){rejected=e.message==='Interrupted replacement'}
      finally{old.replaceWith=replace}
      assert(rejected&&failedCanvas&&!failedCanvas.isConnected&&session.canvas===old&&panels.children.length===1,'Failed recovery leaked')
      assert(!listeners.some(item=>item.target===failedCanvas),'Listeners retained by failed recovery')
      report.failed++
      await session.recover()
      assert(view.status==='disposed'&&!old.isConnected&&session.view.status==='ready','Stale view after recovery')
      report.recovered++
    }
    retire(lose)
    bank=createCameraBank(session.view)
    emitter=new ParticleEmitter3D({count:4,preset:'smoke',seed:17}).attach(session.view)
    counters.handles+=2
    emitter.update(.25,[0,0,0])
    bank.render(image,views)
    report.banks++
    assert(panels.children.length===1&&counters.handles===2,'Bank ownership')
  }
  try{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden})
    window.requestAnimationFrame=callback=>{pending.set(++next,callback);return next}
    window.cancelAnimationFrame=id=>pending.delete(id)
    EventTarget.prototype.addEventListener=function(t,f,o){
      if(observed.has(t)&&!listeners.some(x=>x.target===this&&x.t===t&&x.f===f))listeners.push({target:this,t,f})
      return add.call(this,t,f,o)
    }
    EventTarget.prototype.removeEventListener=function(t,f,o){
      const i=listeners.findIndex(x=>x.target===this&&x.t===t&&x.f===f)
      if(i!==-1)listeners.splice(i,1)
      return remove.call(this,t,f,o)
    }
    session=await createGraphicsSession3D(panels,{requires:['cinematic']})
    session.resize(64,64)
    await start()
    await replace(false)
    report.warm=audit()
    for(let i=1;i<=100;i++){
      const before=game.presses
      canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'d',code:'KeyD'}))
      assert(game.presses===before+1&&game.isKeyDown('d'),'Keyboard event missing or duplicated')
      const origin=game.position
      frame(20)
      assert(game.position>origin,'Motion stopped')
      const ctx=game.Sounds.outputContext
      const manual=i%5===0
      if(manual){game.pause();report.manual++}
      const snapshot=[game.elapsed,game.position,game.ticks].join()
      const target=game.Scenes.Current.Id==='east'?'west':'east'
      network=i%10!==0
      let request
      if(i<=20&&i%2===0)request=game.Scenes.loadTo(target,game)
      if(i<=20){
        hide()
        await wait(()=>ctx.state==='suspended','suspend')
        assert(!game.isKeyDown('d')&&!game.Input.isActionPressed('move'),'Stuck input')
        report.suspends++
      }else canvas.dispatchEvent(new KeyboardEvent('keyup',{key:'d',code:'KeyD'}))
      const clock=ctx.currentTime
      if(!request)request=game.Scenes.loadTo(target,game)
      assert(game.IsLoading,'Loading gate absent')
      frame(30000)
      if(!network){
        await request.ready.then(()=>{throw Error('Expected interrupted load')},error=>assert(error.stage==='asset','Wrong error'))
        network=true
        request=request.retry()
        report.retries++
      }
      await request.ready
      assert(game.Scenes.Current.Id===target,'Scene not committed')
      if(i<=20){
        frame(30000)
        assert(ctx.currentTime===clock,'Audio clock drift')
        show()
        await wait(()=>ctx.state==='running','resume '+i)
      }
      frame(10000)
      assert(game.IsPaused===manual&&[game.elapsed,game.position,game.ticks].join()===snapshot,'Clock drift '+i)
      if(manual)game.pause()
      const tick=game.ticks,afterMove=game.position
      frame(10000)
      assert(game.ticks-tick===5&&game.position===afterMove,'Catch-up policy')
      await replace(i%50===0)
      saved.save('route',{position:game.position})
      if(i%25===0){
        const position=game.position
        stop()
        assert(!counters.leases&&!counters.jobs&&!pending.size,'Orphaned loading work')
        await start()
        assert(game.position===position,'Progress lost')
        report.restarts++
      }
      assert(JSON.stringify(report.warm)===JSON.stringify(audit()),'Retained state '+i+': '+JSON.stringify(audit()))
      report.cycles++
    }
    stop()
    retire()
    session.dispose()
    report.after=audit()
    assert(Object.values(report.after).every(n=>n===0),'Orphans '+JSON.stringify(report.after))
    return report
  }finally{
    if(game?.IsLoopActive)stop()
    retire()
    session?.dispose()
    host.remove()
    panels.remove()
    delivery.dispose()
    window.requestAnimationFrame=real.requestAnimationFrame
    window.cancelAnimationFrame=real.cancelAnimationFrame
    if(real.hidden)Object.defineProperty(document,'hidden',real.hidden)
    else delete document.hidden
    EventTarget.prototype.addEventListener=add
    EventTarget.prototype.removeEventListener=remove
  }
}
