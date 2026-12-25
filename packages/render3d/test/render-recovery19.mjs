export async function check(){
  const {createGraphicsSession3D,GraphicsUnavailable3D,createCompute3D}=await import('/dist/production.js')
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
    await game.loadGLB('model',bytes)
    const frame={camera:{kind:'perspective',position:[1,1,4],target:[0,1,0],fov:.7},nodes:[],
      actors:[{id:state.player,asset:'model',motion:{clip:'walk',seconds:.5}}]}
    game.resize(360,240)
    game.render(frame)
    const joints=JSON.stringify(game.view.joints(state.player))
    const verify=()=>{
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
    game.dispose()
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
