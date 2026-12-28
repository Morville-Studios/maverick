// Diagnostic round trips intentionally synchronize. Never report them as game FPS.
export async function check(onFrame){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {ScreenQuality3D}=await import('@morvillestudios/maverick/production')
  const {surfaces}=await import('/dist/passes.js')
  const {DataTexture,LinearFilter,WebGLRenderTarget}=await import('three')
  const canvas=document.createElement('canvas'),view=createViewport(canvas,{studio:true})
  const renderer=surfaces.get(view),gl=canvas.getContext('webgl2')
  const width=480,height=270,bytes=width*height*4
  const spatial=new ScreenQuality3D(view,width,height),temporal=new ScreenQuality3D(view,width,height)
  const read=target=>{
    const result=new Uint8Array(bytes)
    renderer.readRenderTargetPixels(target,0,0,width,height,result)
    return result
  }
  const assert=(ok,label)=>{if(!ok)throw Error(label)}
  const rows=[]
  function diff(a,b){
    let sum=0,above=0,max=0
    for(let k=0;k<bytes;k+=4){
      let channel=0
      for(let j=k;j<k+3;j++){
        const d=Math.abs(a[j]-b[j])
        sum+=d
        channel=Math.max(d,channel)
      }
      if(channel>12)above++
      max=Math.max(max,channel)
    }
    return {mean:sum/(width*height*3),above:above/(width*height),max}
  }
  function draw(frame,w,h){
    view.resize(w,h,1)
    view.render(frame)
    assert(canvas.width===w&&canvas.height===h,'Incorrect resolution')
    const pixels=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    assert(gl.getError()===gl.NO_ERROR,'Invalid canvas read')
    return pixels
  }
  const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  function scene(i){
      const camera={kind:'perspective',position:[i<24?-.16:.16,1.52,.94],target:[0,1.5,0],fov:.68}
      return {camera,ambient:1.6,sun:{position:[3,4,5],intensity:2},
        actors:[{id:'subject',asset:'lead',rotation:[0,.25*Math.sin(i*.2),0],motion:{clip:'idle',seconds:i/60}}],
        nodes:[{shape:'box',id:'glass',position:[-.46+i*.02,1.52,.34],scale:[.10,.6,.03],opacity:.5,color:0x409eff}]}
  }
  // Measure one mode per sequence. No pixel reads or other modes in the loop.
  async function pacing(mode){
    const target=new WebGLRenderTarget(width,height),samples=[]
    try{
      temporal.reset()
      let start=await next()
      for(let i=-8;i<48;i++){
        const reduced=mode!=='native'&&i<40
        const w=reduced?320:width,h=reduced?180:height
        target.setSize(w,h)
        view.resize(w,h,1)
        renderer.setRenderTarget(target)
        view.render(scene(Math.max(0,i)))
        assert(renderer.getRenderTarget()===target&&canvas.width===w&&canvas.height===h,'Unexpected timing target')
        renderer.setRenderTarget(null)
        const output=reduced?temporal.reconstruct(target.texture,{
          cut:i===0||i===24,weight:mode==='spatial'?0:.85
        }):target
        assert(output.width===width&&output.height===height,'Incorrect timing output')
        const end=await next()
        if(i>=0)samples.push({i,w,h,intervalMs:end-start})
        start=end
      }
      assert(gl.getError()===gl.NO_ERROR,'Invalid timing draw')
      return {mode,samples,returnIntervalMs:mode==='native'?null:samples[40].intervalMs}
    }finally{renderer.setRenderTarget(null);target.dispose()}
  }
  try{
    await view.loadGLB('lead',await (await fetch('/celia-leung.crowd.glb')).arrayBuffer())
    let previous
    for(let i=0;i<48;i++){
      const time=await next()
      const frame=scene(i)
      const original=draw(frame,width,height)
      const scale=i<40?2/3:1,w=width*scale,h=height*scale
      const source=draw(frame,w,h)
      const input=new DataTexture(source,w,h)
      try{
        input.minFilter=input.magFilter=LinearFilter
        input.needsUpdate=true
        const cut=i===24||i===40
        const plain=read(spatial.reconstruct(input,{weight:0}))
        const smooth=read(temporal.reconstruct(input,{cut}))
        if(cut)assert(!diff(plain,smooth).max,'History survived cut')
        if(i===40)assert(diff(original,smooth).max<=1,'Native restoration')
        // Keep the old always-blended trace for comparison. When native is
        // explicitly selected, present the new source without history.
        const presented=i>=40?source:smooth
        if(i>=40)assert(!diff(original,presented).max&&!diff(original,plain).max,'Native output drift')
        onFrame?.({i,w,h,original,plain,smooth:presented})
        rows.push({i,w,h,diagnosticIntervalMs:previous===undefined?null:time-previous,
          spatial:diff(original,plain),temporal:diff(original,smooth),presented:diff(original,presented)})
        previous=time
      }finally{input.dispose()}
    }
    assert(rows.some(r=>r.temporal.mean!==r.spatial.mean),'Missing temporal contribution')
    const timings=[]
    if(!onFrame)for(const mode of ['native','spatial','temporal'])timings.push(await pacing(mode))
    return {width,height,rows,timings}
  }finally{temporal.dispose();spatial.dispose();view.dispose()}
}
