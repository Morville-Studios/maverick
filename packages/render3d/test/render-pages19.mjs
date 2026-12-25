// A bounded texture sub-budget in an existing world stream. Identical camera and pages.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {WorldStream3D,loadBasisTexture3D}=await import('/dist/production.js')
  const canvas=document.querySelector('canvas'),view=createViewport(canvas)
  const gl=canvas.getContext('webgl2'),report=[],page=4*1024*1024
  const chunks=['etc','uastc'].map((id,i)=>({id,bytes:page,min:[10*i,-1,-1],max:[10*i+1,1,1]}))
  try{
    view.resize(512,512,1)
    for(const limit of [2,1])for(const forceRGBA of [false,true]){
      let loaded=0,released=0,live=0,peak=0
      const stream=new WorldStream3D({chunks,budgetBytes:limit*page,concurrency:1,
        async load({id},signal){
          const bytes=new Uint8Array(await (await fetch('/'+id+'.ktx2',{signal})).arrayBuffer())
          const value=await loadBasisTexture3D(view,bytes,{availableBytes:page,decoderPath:'/basis/',signal,forceRGBA})
          loaded++
          live+=value.bytes
          peak=Math.max(peak,live)
          return {value,release(){released++;live-=value.bytes;value.dispose()}}
        }})
      const samples=[],hashes=new Map()
      try{
        for(const i of [0,0,1,1,0,1,0]){
          const start=performance.now()
          const region=await stream.update(chunks[i],chunks[1-i])
          const ready=performance.now()
          const x=10*i
          const frame={camera:{kind:'orthographic',height:2,position:[x,0,4],target:[x,0,0]},ambient:2,
            nodes:[{shape:'box',id:'panel',position:[x,0,0],scale:[2,2,.1],materialProgram:{
              layers:[],texture:region.get(chunks[i].id)}}]}
          const stats=view.render(frame)
          const pixels=new Uint8Array(512*512*4)
          gl.readPixels(0,0,512,512,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          const drawReadMs=performance.now()-ready
          const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels))).join('.')
          if(gl.getError()||!stats.triangles||hashes.has(i)&&hashes.get(i)!==digest)throw Error('Page mismatch')
          hashes.set(i,digest)
          samples.push({loadMs:ready-start,drawReadMs,live})
        }
        if(new Set(hashes.values()).size!==2||loaded!==(limit===1?5:2))throw Error('Unexpected reuse '+loaded)
      }finally{stream.dispose()}
      if(live||released!==loaded)throw Error('Lease leak')
      report.push({limit,forceRGBA,loaded,released,peak,samples})
    }
    return report
  }finally{view.dispose()}
}
