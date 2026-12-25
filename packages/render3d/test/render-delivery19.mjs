export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {FrameProfiler3D,resolveGLBVariant3D}=await import('/dist/production.js')
  const canvas=document.querySelector('canvas')
  const view=createViewport(canvas),meter=new FrameProfiler3D(view)
  const gl=canvas.getContext('webgl2')
  const report=[]
  try{
    for(const [width,height] of [[1920,1080],[960,540]]){
      view.resize(width,height,1)
      const references=[]
      for(const file of ['amara','encoded']){
        const start=performance.now()
        const source=await (await fetch('/'+file+'.glb',{cache:'no-store'})).arrayBuffer()
        const received=performance.now()
        const {bytes,codec}=await resolveGLBVariant3D('actor',async()=>source,
          file==='amara'?{}:{meshopt:async()=>source})
        if(codec!==(file==='amara'?'ordinary':'meshopt'))throw Error('Unexpected model variant')
        const ready=performance.now()
        for(let cycle=0;cycle<2;cycle++){
          const before=performance.now()
          await view.loadGLB('actor',bytes)
          const loaded=performance.now()
          const samples=[]
          for(let t=0;t<6;t++){
            const frame={camera:{kind:'perspective',position:[0,1.4,4],target:[0,1,0],fov:.75},
              nodes:[],actors:[{id:'walker',asset:'actor',position:[Math.sin(t)*.3,0,0],motion:{clip:'walk',seconds:t/12}}],
              ambient:1.25,sun:{position:[2,4,3],intensity:2}}
            const pixels=new Uint8Array(width*height*4)
            const begin=performance.now()
            const {triangles}=view.render(frame)
            const submitMs=performance.now()-begin
            gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels))).join('.')
            if(!triangles||gl.getError())throw Error('Missing actor')
            if(!references[t])references[t]={digest,triangles}
            if(references[t].digest!==digest||references[t].triangles!==triangles)throw Error('Fidelity changed '+t)
            samples.push({submitMs,triangles})
          }
          if(references[0].digest===references[5].digest)throw Error('Frozen motion')
          const resident=meter.memory()
          view.unloadGLB('actor')
          view.render({nodes:[],camera:{kind:'perspective',position:[0,1,4],target:[0,1,0],fov:1}})
          const released=meter.memory()
          if(released.geometryBytes||released.textureBytesRGBA8)throw Error('Stale model')
          report.push({width,height,file,cycle,encoded:source.byteLength,fetchMs:cycle?null:received-start,
            decodeMs:cycle?null:ready-received,loadMs:loaded-before,resident,released,samples})
        }
      }
    }
    return report
  }finally{meter.dispose();view.dispose()}
}
