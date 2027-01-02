// Diagnostic-only replay. The aligned presentation remains mandatory in shipped code.
export async function check(aligned=true,sustained=false){
  const {createGraphicsSession3D}=await import('@morvillestudios/maverick/production')
  const {deviceClock}=await import('/dist/device-timestamps.js')
  const {WebGPURenderer}=await import('three/webgpu')
  const assert=(ok,why)=>{if(!ok)throw Error(why)}
  const host=document.createElement('div')
  const frame={
    camera:{kind:'orthographic',height:2,position:[0,0,4],target:[0,0,0]},
    background:0x0d152a,ambient:1.6,
    nodes:[{id:'card',shape:'box',position:[-.63,.19,0],scale:[.85,.45,.17],
      rotation:[0,.2,.34],color:0xeba24b}]
  }
  const open=(backend,requiredFeatures=[])=>createGraphicsSession3D(host,{backend,requiredFeatures})
  const proto=WebGPURenderer.prototype,init=proto.init
  const own=Object.hasOwn(proto,'init')
  let renderer,removeHook=false
  const tracked=new Set()
  const destroy=GPUTexture.prototype.destroy
  const encoder=GPUCommandEncoder.prototype,copy=encoder.copyTextureToTexture
  const pass=GPURenderPassEncoder.prototype,draw=pass.draw,indexed=pass.drawIndexed
  let session
  const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  try{
    proto.init=async function(...args){
      const result=await init.apply(this,args)
      renderer=this
      if(removeHook)this.backend.pipelineUtils._getPrimitiveState=undefined
      return result
    }
    // Exercise explicit failure and fallback through real graphics negotiation.
    if(!sustained){
      removeHook=true
      const fallback=await open('auto')
      try{
        assert(fallback.info.actual==='webgl2'&&fallback.info.reason?.includes('Unsupported WebGPU presentation pipeline'),
          'Silent backend substitution '+JSON.stringify(fallback.info))
        fallback.resize(160,90)
        assert(fallback.render(frame).draws,'No fallback image')
      }finally{fallback.dispose()}
      const message=await open('webgpu').then(s=>{s.dispose();return ''},e=>e.message)
      assert(message.includes('Unsupported WebGPU presentation pipeline'),'Explicit backend did not fail closed')
      removeHook=false
    }
    session=await open('webgpu',['timestamp-query']).catch(()=>open('webgpu'))
    assert(session.info.actual==='webgpu'&&typeof renderer.present==='function','Missing GPU renderer')
    if(!aligned)renderer.present=(_s,_camera,render)=>render()
    GPUTexture.prototype.destroy=function(...args){
      tracked.delete(this)
      return destroy.apply(this,args)
    }
    async function measure(width,height,seconds){
      session.resize(width,height)
      const start=performance.now()
      let draws=0,copies=0
      pass.draw=function(...args){draws++;return draw.apply(this,args)}
      pass.drawIndexed=function(...args){draws++;return indexed.apply(this,args)}
      encoder.copyTextureToTexture=function(...args){
        copies++
        tracked.add(args[1].texture)
        return copy.apply(this,args)
      }
      session.render(frame)
      const firstMs=performance.now()-start
      pass.draw=draw
      pass.drawIndexed=indexed
      encoder.copyTextureToTexture=copy
      const pixels=(await session.capture()).data
      const channel=(x,y,c)=>pixels[(Math.floor(y*height)*width+Math.floor(x*width))*4+c]
      assert(channel(.32,.405,0)>channel(.68,.405,0)+50,'Orientation mismatch')
      assert(draws===1+Number(aligned)&&copies===Number(aligned),'Unexpected draws or copies '+draws+'/'+copies)
      assert(tracked.size===copies,'Stale presentation texture after resize')
      let bytes=0
      for(const t of tracked){
        assert(t.width===width&&t.height===height&&t.depthOrArrayLayers===1&&t.sampleCount===1&&
          t.mipLevelCount===1&&/^(rgba|bgra)8unorm(-srgb)?$/.test(t.format),'Unexpected presentation footprint')
        bytes+=width*height*4
      }
      const render=()=>session.render(frame)
      for(let i=0;i<60;i++){await next();render()}
      const timer=deviceClock(session.view)
      let gpuMs=[]
      if(timer){
        try{
          for(let i=0;i<40;i++){
            await next()
            const begin=timer.index()
            render()
            timer.record(begin)
          }
        }finally{timer.stop()}
        gpuMs=await timer.resolve()
      }
      const cpuMs=[],intervalMs=[]
      let last=await next()
      const begin=last
      do{
        assert(!document.hidden,'Hidden tab')
        const before=performance.now()
        render()
        cpuMs.push(performance.now()-before)
        const now=await next()
        intervalMs.push(now-last)
        last=now
      }while(last-begin<seconds*1000||cpuMs.length<120)
      return {width,height,bytes,copies,draws,firstMs,cpuMs,intervalMs,gpuMs,durationMs:last-begin}
    }
    const full=await measure(1920,1080,sustained?60:0)
    const resized=await measure(1280,720,0)
    session.dispose()
    session=undefined
    assert(!tracked.size,'Leaked presentation texture after viewport disposal')
    return {aligned,missingHookChecked:!sustained,browser:navigator.userAgent,full,resized}
  }finally{
    if(own)proto.init=init
    else delete proto.init
    pass.draw=draw
    pass.drawIndexed=indexed
    encoder.copyTextureToTexture=copy
    GPUTexture.prototype.destroy=destroy
    session?.dispose()
  }
}
