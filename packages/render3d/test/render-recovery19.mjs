export async function check(){
  const {createGraphicsSession3D,GraphicsUnavailable3D,createCompute3D,evaluatePose3D,bindLoadedMotion3D}=await import('/dist/production.js')
  const host=document.createElement('div')
  document.body.append(host)
  const ok=(condition,label)=>{if(!condition)throw Error(label)}
  const original=GPUAdapter.prototype.requestDevice
  let device
  const waitFor=async predicate=>{
    for(let i=0;i<120;i++){if(predicate())return;await new Promise(resolve=>setTimeout(resolve,16))}
    throw Error('Loss not detected')
  }
  const intercept=GPUAdapter.prototype.requestDevice=async function(...args){
    device=await original.apply(this,args)
    return device
  }
  const state={score:19,mode:'balanced',player:'kept'}
  let inputs=0
  host.addEventListener('click',()=>inputs++)
  let game,compute
  try{
    const key='recovery'
    game=await createGraphicsSession3D(host,{storageKey:key,backend:'auto'})
    const bytes=await (await fetch('/rowan.glb')).arrayBuffer()
    const info=await game.loadGLB('model',bytes)
    const frame={camera:{kind:'perspective',position:[1,1,4],target:[0,1,0],fov:.7},nodes:[],
      actors:[{id:state.player,asset:'model',motion:{clip:'walk',seconds:.5}}]}
    game.resize(360,240)
    game.render(frame)
    const joints=JSON.stringify(game.view.joints(state.player))
    // The retained session handle must remain usable with the current view.
    const inspect=()=>{
      const seek=(seconds,head=false,reserved=false)=>{
        const source={id:state.player,asset:'model',motion:{clip:'walk',seconds},bakedJoints:reserved?['head']:[]}
        const result=evaluatePose3D(info,source,actor=>{
          game.render({...frame,actors:[actor,{id:'fixed',asset:'model',motion:{clip:'walk',seconds:.23}}]})
          return game.view.readPose(actor.id)
        },{seconds,diagnostics:true,layers:head?[{id:'turn',mode:'additive',weight:.5,offsets:{head:[0,.1,0]}}]:[]})
        ok(result.diagnostics.writers.length>0,'Lost clip writers')
        if(head)ok(result.diagnostics.overlaps.some(o=>o.channel==='head.quaternion'),'Lost overlap')
        return [result.pose,game.view.readPose('fixed')].map(p=>JSON.stringify(p.worldMatrices))
      }
      const [a,b,c]=[.32,.67,.32].map(t=>seek(t))
      ok(a[0]===c[0]&&a[0]!==b[0]&&a[1]===b[1],'Seek or independent clock')
      seek(.32,true)
      let rejected=false
      try{seek(.32,true,true)}catch(error){rejected=error.message.includes('Conflicting joint owner head')}
      ok(rejected,'Reserved joint')
      bindLoadedMotion3D(info,{clip:'walk'})
      game.render(frame)
      return a
    }
    const expected=inspect()
    const verify=()=>{
      ok(JSON.stringify(inspect())===JSON.stringify(expected),'Pose replay changed')
      ok(game.canvas.width===360&&game.canvas.height===240&&host.childElementCount===1,'Canvas state')
      ok(JSON.stringify(game.view.joints(state.player))===joints,'Actor identity or pose')
      game.canvas.click()
    }
    verify()
    device.destroy()
    await waitFor(()=>game.view.status==='lost')
    await game.recover()
    verify()
    const old=game.canvas
    GPUAdapter.prototype.requestDevice=async()=>{throw Error('QA denied device')}
    await game.switchBackend('webgpu').then(()=>{throw Error('Forced switch succeeded')},error=>{
      ok(error instanceof GraphicsUnavailable3D&&error.fallback==='webgl2'&&error.message.includes('denied'),'Failure details')
    })
    ok(game.canvas===old,'Rejected switch replaced live state')
    inspect()
    await game.switchBackend('auto')
    ok(game.info.actual==='webgl2'&&game.info.reason.includes('denied'),'Auto did not fall back')
    verify()
    const switched=await game.switchBackend('webgl2')
    switched.requested='webgpu'
    switched.features.push('mutated')
    ok(game.info.requested==='webgl2'&&!game.info.features.includes('mutated'),'Mutable switch result')
    const restored=await game.recover()
    ok(restored.requested==='webgl2'&&restored.actual==='webgl2','Recovery used a mutated preference')
    verify()
    game.unloadGLB('model')
    const stale=asset=>{
      try{bindLoadedMotion3D(asset,{clip:'walk'})}catch(error){return error.message.includes('Missing loaded clip')}
      return false
    }
    ok(stale(info),'Unloaded handle still bound')
    const replacement=await game.loadGLB('model',bytes)
    await game.recover()
    bindLoadedMotion3D(replacement,{clip:'walk'})
    ok(stale(info),'ID reuse rebound obsolete handle')
    game.dispose()
    ok(stale(replacement),'Disposed handle still bound')
    game=await createGraphicsSession3D(host,{storageKey:key})
    ok(game.info.requested==='webgl2'&&inputs===4,'Preference or controls')
    compute=await createCompute3D()
    ok(compute.backend==='cpu'&&compute.reason.includes('denied'),'CPU recovery')
    GPUAdapter.prototype.requestDevice=intercept
    await compute.recover()
    ok(compute.backend==='webgpu','Compute restoration')
    device.destroy()
    await waitFor(()=>compute.backend==='cpu')
    await compute.recover()
    ok(compute.backend==='webgpu','Compute loss')
    return {inputs,actor:state.player,recovered:true,quality:state.mode,score:state.score}
  }finally{
    GPUAdapter.prototype.requestDevice=original
    game?.dispose();compute?.dispose()
    ok(host.childElementCount===0,'Leaked canvas')
    host.remove()
  }
}
