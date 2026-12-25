// Check the same Three.js poses with and without renderable float textures.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {surfaces}=await import('/dist/passes.js')
  const {shapeBytes,shapeBudget}=await import('/dist/actor-shape-pass.js')
  const {FrameProfiler3D}=await import('/dist/production.js')
  const bytes=await (await fetch('/rowan.glb')).arrayBuffer()
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const sessions=[]
  try{
    for(const enabled of [false,true]){
      const canvas=document.createElement('canvas')
      canvas.width=480;canvas.height=270
      const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
      const extension=gl.getExtension.bind(gl)
      if(!enabled)gl.getExtension=name=>name==='EXT_color_buffer_float'?null:extension(name)
      const view=createViewport(canvas,{studio:true,batchActorSkins:true})
      sessions.push({view,gl,canvas,renderer:surfaces.get(view),meter:new FrameProfiler3D(view)})
      await view.loadGLB('actor',bytes.slice(0))
    }
    const actors=Array.from({length:80},(_,i)=>({id:'a'+i,asset:'actor',
      position:[(i%10-4.5)*1.3,0,(Math.floor(i/10)-3.5)*1.4]}))
    const [control,trial]=sessions
    const frame={actors,nodes:[],ambient:1.5,sun:{position:[1,3,4],intensity:2}}
    let peak=0,maxError=0
    let fills=0
    const draw=trial.gl.drawArraysInstanced.bind(trial.gl)
    trial.gl.drawArraysInstanced=(...args)=>{
      if(args[0]===trial.gl.POINTS)fills++
      draw(...args)
    }
    const once=event=>new Promise(resolve=>trial.canvas.addEventListener(event,resolve,{once:true}))
    for(let t=0;t<28;t++){
      if(t===16){
        const ext=trial.gl.getExtension('WEBGL_lose_context')
        const lost=once('webglcontextlost')
        ext.loseContext()
        await lost
        check(!shapeBytes(trial.renderer)&&trial.view.status==='lost','Loss retained cache')
        await new Promise(resolve=>setTimeout(resolve,100))
        const restored=once('webglcontextrestored')
        ext.restoreContext()
        await restored
        check(trial.view.status==='ready','Failed to recover')
      }
      frame.camera={kind:'perspective',position:[.08*t,5,13],target:[0,1,0],fov:.8}
      actors.forEach((a,i)=>{
        a.motion={clip:t<9?'idle':'walk',seconds:(i+t)/24}
        a.rotation=t===22?[0,.4,0]:undefined
      })
      fills=0
      const [a,b]=sessions.map(({view,meter,gl})=>{
        const stats=t%2?meter.measure(t,()=>view.render(frame)):view.render(frame)
        const pixels=new Uint8Array(480*270*4)
        gl.readPixels(0,0,480,270,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        check(!gl.getError()&&pixels.some(v=>v),'Empty or invalid frame '+t)
        return {stats,pixels}
      })
      const used=shapeBytes(trial.renderer)
      peak=Math.max(peak,used)
      check(!shapeBytes(control.renderer)&&used<=shapeBudget,'Unsupported target or budget')
      if([5,12,20,27].includes(t))check(used>0&&fills===1,'Missing fill at '+[t,used,a.stats.draws,b.stats.draws])
      if(t===22)check(!used,'Nontranslation fallback')
      check(a.stats.triangles===b.stats.triangles,'Geometry changed')
      for(let i=0;i<a.pixels.length;i++)maxError=Math.max(maxError,Math.abs(a.pixels[i]-b.pixels[i]))
      check(maxError===0,'Shape image changed at '+t+' by '+maxError)
    }
    trial.view.unloadGLB('actor')
    check(shapeBytes(trial.renderer)===0,'Unload retained cache')
    return {frames:28,peak,maxError}
  }finally{
    for(const {meter,view,renderer} of sessions){
      meter.dispose()
      view.dispose()
      check(!shapeBytes(renderer),'Disposed view retained cache')
    }
  }
}
