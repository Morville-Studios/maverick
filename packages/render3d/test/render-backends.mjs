export async function check(){
  const {createGraphicsSession3D}=await import('/dist/production.js')
  const host=document.createElement('div')
  document.body.append(host)
  const key='qa-backend'
  const session=await createGraphicsSession3D(host,{backend:'auto',storageKey:key})
  const status=session.info
  if(status.actual!=='webgpu')throw Error('WebGPU required in hardware test: '+status.reason)
  const frame={camera:{kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.8},
    ambient:1.3,background:0x334466,nodes:[{id:'cube',shape:'box',color:0xc45443}],
    overlays:[{width:1920,height:1080,items:[{x:0,y:0,width:100,height:80,color:0xff6600}]}]}
  const capture=()=>{
    const canvas=document.createElement('canvas')
    canvas.width=1920;canvas.height=1080
    const ctx=canvas.getContext('2d')
    const start=performance.now()
    const stats=session.render(frame)
    ctx.drawImage(session.canvas,0,0)
    const data=ctx.getImageData(0,0,1920,1080).data
    if(!stats.triangles||data[0]<240||data[4*(960+540*1920)]<100)throw Error('Missing overlay or object '+JSON.stringify([stats,data[0],data[4*(960+540*1920)]]))
    return {stats,data,ms:performance.now()-start}
  }
  try{
    session.resize(1920,1080)
    const gpu=capture()
    await session.switchBackend('webgl2')
    const gl=capture()
    let sum=0,large=0
    for(let i=0;i<gpu.data.length;i+=4){
      let high=0
      for(let j=0;j<3;j++){const d=Math.abs(gpu.data[i+j]-gl.data[i+j]);sum+=d;high=Math.max(high,d)}
      if(high>12)large++
    }
    const mean=sum/(1920*1080*3),fraction=large/(1920*1080)
    if(mean>2||fraction>.01)throw Error('Parity '+mean+' '+fraction)
    const cancelled=AbortSignal.abort()
    await session.switchBackend('auto',cancelled).then(()=>{throw Error('Aborted switch')},e=>{if(e.name!=='AbortError')throw e})
    await session.switchBackend('webgpu')
    if(host.childElementCount!==1||session.info.actual!=='webgpu')throw Error('Switch leaked a canvas')
    const fallback=await createGraphicsSession3D(host,{requires:['xr']})
    if(fallback.info.actual!=='webgl2'||!fallback.info.reason.includes('xr'))throw Error('XR fallback')
    fallback.dispose()
    return {mean,fraction,gpu:gpu.stats,gl:gl.stats,gpuFirst:gpu.ms,glFirst:gl.ms}
  }finally{session.dispose();if(host.childElementCount)throw Error('Host leak');host.remove()}
}
