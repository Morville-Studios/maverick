export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {ParticleEmitter3D,FrameProfiler3D,particlePresets3D}=await import('/dist/production.js')
  const canvas=document.querySelector('canvas')
  const w=canvas.width=128,h=canvas.height=96
  const view=createViewport(canvas),gl=canvas.getContext('webgl2')
  const wait=ms=>new Promise(done=>setTimeout(done,ms))
  const event=name=>new Promise(done=>canvas.addEventListener(name,done,{once:true}))
  const meter=new FrameProfiler3D(view,128)
  const p95=values=>values.sort((a,b)=>a-b)[Math.ceil(values.length*.95)-1]??null
  const rows=[]
  const frame={background:0,nodes:[],camera:{kind:'perspective',position:[0,3,6],target:[0,.3,0],fov:1}}
  const pixels=[new Uint8Array(w*h*4),new Uint8Array(w*h*4)]
  const upload=gl.bufferSubData.bind(gl)
  let uploads=0
  gl.bufferSubData=(...args)=>{uploads++;return upload(...args)}
  try{
    for(const preset of particlePresets3D)for(const count of [128,2048,8192]){
      const opts={preset,count,wind:[.4,0,.1],seed:42,loop:true}
      const init=[],emitters=['cpu','gpu'].map(mode=>{
        const start=performance.now()
        const emitter=new ParticleEmitter3D(opts,undefined,mode)
        if(emitter.simulation!==mode)throw Error('Wrong simulation')
        emitter.attach(view)
        view.render(frame)
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels[0])
        emitter.detach()
        init.push(performance.now()-start)
        return emitter
      })
      const readings=[],readbacks=[]
      let error=0,nonzero=false
      for(let i=0;i<60;i++){
        if(i===30){
          const ext=gl.getExtension('WEBGL_lose_context')
          const lost=event('webglcontextlost')
          ext.loseContext()
          await lost
          await wait(100)
          const restored=event('webglcontextrestored')
          ext.restoreContext()
          await restored
        }
        const time=1+(i<45?i:60-i)*.031
        for(const [k,e] of emitters.entries()){
          e.attach(view)
          if(i===15)e.restart(1)
          uploads=0
          meter.measure(i,()=>{
            e.update(time)
            return view.render(frame)
          })
          readings.push(meter.latest())
          const start=performance.now()
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels[k])
          readbacks.push(performance.now()-start)
          if(k&&uploads)throw Error(preset+' uploaded instance data')
          e.detach()
          const status=gl.getError();if(status)throw Error('Render '+i+' '+k+' '+status)
        }
        const [a,b]=pixels
        let n=0
        for(let j=0;j<a.length;j++)if(j%4!==3){
          n+=Math.abs(a[j]-b[j])
          if(b[j])nonzero=true
        }
        error=Math.max(error,n/(w*h*3*255))
        const index=i*77%count
        if(JSON.stringify(emitters[0].sampleAt(index))!==JSON.stringify(emitters[1].sampleAt(index)))throw Error('Gameplay query')
        const code=gl.getError(); if(error>.05||code)throw Error(code+' '+preset+' '+count+' frame '+i+' '+error)
        if(i%2)await wait(1)
      }
      if(!nonzero)throw Error('Blank '+preset)
      meter.latest()
      for(const e of emitters)e.dispose()
      const status=gl.getError();if(status)throw Error('Dispose '+status)
      const pair=f=>[0,1].map(k=>p95(f.filter((v,i)=>i%2===k&&v!=null)))
      rows.push({preset,count,error,init,submit:pair(readings.map(r=>r.submitMs)),gpu:pair(readings.map(r=>r.gpuMs)),readback:pair(readbacks)})
      console.log('[actor-test] '+preset+' '+count+' '+error)
    }
    return rows
  }finally{view.dispose()}
}
