export async function check(nativeOnly=false,brotli=false){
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
    if(nativeOnly){
      const {loadKTX2Texture3D,selectTexture3D}=await import('/dist/production.js')
      const k=await import('three/addons/libs/ktx-parse.module.js')
      // A single opaque red 4x4 block in each native format. ETC2's minimum
      // positive modifier adds two levels to green and blue.
      const variants=[
        ['bc3','WEBGL_compressed_texture_s3tc',k.VK_FORMAT_BC3_UNORM_BLOCK,[255,0,0,0,0,0,0,0,0,248,0,0,0,0,0,0]],
        ['etc2-rgba','WEBGL_compressed_texture_etc',k.VK_FORMAT_ETC2_R8G8B8A8_UNORM_BLOCK,[255,0,0,0,0,0,0,0,255,0,0,0,0,0,0,0]],
        ['astc-4x4','WEBGL_compressed_texture_astc',k.VK_FORMAT_ASTC_4x4_UNORM_BLOCK,[252,253,255,255,255,255,255,255,255,255,0,0,0,0,255,255]]
      ]
      const gl=renderer.getContext()
      for(const [format,extension,vkFormat,block] of variants){
        const c=k.createDefaultContainer()
        c.pixelWidth=c.pixelHeight=4
        c.vkFormat=vkFormat
        c.levels=[{levelData:Uint8Array.from(block),uncompressedByteLength:16}]
        const bytes=k.write(c)
        const supported=!!gl.getExtension(extension)
        const choices=[format,'rgba8'].map(id=>({id,width:4,height:4,format:id,mipmaps:false}))
        const limits={maxTextureSize:4096,availableBytes:64}
        const selected=selectTexture3D(choices,{...limits,formats:supported?[format]:[]})
        if(selected.variant.id!==(supported?format:'rgba8')||selected.bytes!==(supported?16:64)||
          selectTexture3D(choices,limits).variant.id!=='rgba8')throw Error('Wrong fallback '+format)
        if(!supported){
          const rejected=await loadKTX2Texture3D(view,bytes,limits).then(()=>false,e=>e.message.includes('Unsupported GPU texture format'))
          if(!rejected)throw Error('Expected unsupported format '+format)
          report.push({format,supported,selected:selected.variant.id,bytes:selected.bytes})
          continue
        }
        const start=performance.now()
        const handle=await loadKTX2Texture3D(view,bytes,{availableBytes:16})
        const parseMs=performance.now()-start
        try{
          const data=pixels(handle)
          const uploadAndReadbackMs=performance.now()-start-parseMs
          const errors=Array.from(data,(value,i)=>Math.abs(value-[255,0,0,255][i%4]))
          const maxError=Math.max(...errors)
          if(handle.bytes!==16||data.length!==64||maxError>2||gl.getError()!==gl.NO_ERROR)
            throw Error('Unexpected '+format+' pixels '+data.slice(0,4))
          report.push({format,supported,encoded:bytes.length,bytes:handle.bytes,maxError,parseMs,uploadAndReadbackMs})
        }finally{handle.dispose()}
        if(world.leases.size!==base)throw Error('Native texture leak')
      }
      return report
    }
    for(const id of ['etc','uastc']){
      const url='/'+id+'.ktx2'
      const bytes=new Uint8Array(await (await fetch(url)).arrayBuffer())
      const transport={}
      if(brotli){
        const response=await fetch(url+'?br')
        const actual=new Uint8Array(await response.arrayBuffer())
        if(response.headers.get('Content-Encoding')!=='br'||bytes.length!==actual.length||
          actual.some((v,i)=>v!==bytes[i]))throw Error('Brotli delivery mismatch')
        const resource=performance.getEntriesByName(response.url).at(-1)
        if(!resource?.encodedBodySize||resource.encodedBodySize!==Number(response.headers.get('Content-Length'))||
          resource.decodedBodySize!==bytes.length)throw Error('Missing Brotli resource timing')
        transport.brBytes=resource.encodedBodySize
        transport.brTransferBytes=resource.transferSize
      }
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
      report.push({id,error,encoded:bytes.byteLength,...transport,transcodeMs:transcoded-start,rgbaMs:fallback-transcoded,rgbaBytes:raw.bytes,bytes:compressed.bytes,format:compressed.format})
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
