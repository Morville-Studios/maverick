export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {loadBasisTexture3D}=await import('/dist/production.js')
  const {worlds,surfaces}=await import('/dist/passes.js')
  const {textureHandles}=await import('/dist/material-program.js')
  const T=await import('three')
  const view=createViewport(document.querySelector('canvas'))
  const world=worlds.get(view),renderer=surfaces.get(view),base=world.leases.size
  const report=[]
  function pixels(handle){
    const {width:w,height:h}=handle
    const target=new T.WebGLRenderTarget(w,h)
    const map=textureHandles.get(handle)
    const plane=new T.PlaneGeometry(2,2)
    const material=new T.MeshBasicMaterial({map})
    const scene=new T.Scene()
    scene.add(new T.Mesh(plane,material))
    const result=new Uint8Array(4*w*h)
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,new T.OrthographicCamera(-1,1,1,-1,0,2))
      renderer.readRenderTargetPixels(target,0,0,w,h,result)
      return result
    }finally{
      renderer.setRenderTarget(null)
      target.dispose()
      material.dispose()
      plane.dispose()
    }
  }
  try{
    for(const id of ['etc','uastc']){
      const bytes=new Uint8Array(await (await fetch('/'+id+'.ktx2')).arrayBuffer())
      const options={availableBytes:32*1024*1024,decoderPath:'/basis/'}
      const start=performance.now()
      const compressed=await loadBasisTexture3D(view,bytes,options)
      const transcoded=performance.now()
      const raw=await loadBasisTexture3D(view,bytes,{...options,forceRGBA:true})
      const fallback=performance.now()
      const a=pixels(compressed),b=pixels(raw)
      if(compressed.format===T.RGBAFormat||raw.format!==T.RGBAFormat||!a.some((n,i)=>i%4!==3&&n>10))throw Error('Expected live compressed and RGBA results')
      let error=0
      for(let i=0;i<a.length;i++)if(i%4!==3)error+=Math.abs(a[i]-b[i])
      error/=a.length*.75
      if(error>3)throw Error('RGB MAE '+error)
      report.push({id,error,encoded:bytes.byteLength,transcodeMs:transcoded-start,rgbaMs:fallback-transcoded,rgbaBytes:raw.bytes,bytes:compressed.bytes,format:compressed.format})
      compressed.dispose()
      raw.dispose()
      const abort=new AbortController()
      const pending=loadBasisTexture3D(view,bytes,{...options,signal:abort.signal})
      abort.abort()
      for(const attempt of [pending,loadBasisTexture3D(view,bytes,{...options,availableBytes:1})]){
        if(!await attempt.then(()=>false,e=>e.name==='AbortError'||e instanceof RangeError))throw Error('Invalid failure')
      }
      if(world.leases.size!==base)throw Error('Texture leak')
    }
    return report
  }finally{view.dispose()}
}
