// R13-02. Supply an authorized rigged GLB via MAVERICK_SPEECH_FIXTURE.
// Keep the seven reference poses separate from the sustained draw loop.
export async function check({passes=false,short=false,stable=false,replay=false}={}){
  const {createViewport,prepareFrameAsync}=await import('@morvillestudios/maverick/render3d')
  const {FrameProfiler3D}=await import('@morvillestudios/maverick/production')
  const response=await fetch('/speech.glb')
  if(!response.ok)throw Error('Missing preview GLB')
  const bytes=await response.arrayBuffer()
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
    b=>b.toString(16).padStart(2,'0')).join('')
  const digest=await hash(bytes)
  const canvas=document.createElement('canvas')
  const display=stable?(await import('/dist/studio-preview.js')).previewDisplays:undefined
  if(stable&&!display)throw Error('Missing preview diagnostics')
  const evidence=()=>display?.get(canvas)
  const now=()=>performance.now(),start=now()
  const view=createViewport(canvas,{studio:true,prepareCharacterPasses:passes,stableStudioPreview:stable})
  const meter=new FrameProfiler3D(view,10000)
  try{
    view.resize(432,432,1)
    const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
    const gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
    const info=await view.loadGLB('asset',bytes)
    const mesh=info.meshes.findIndex(m=>m.morphs.includes('upperLipCover'))
    if(mesh===-1)throw Error('Missing control channel')
    const actor={id:'review',asset:'asset',motion:{clip:'face_concertProbe',seconds:0,loop:false}}
    const camera={kind:'orthographic',height:2.35,position:[0,1,4],target:[0,1,0]}
    const scene={actors:[actor],nodes:[],camera,ambient:1.35,sun:{position:[4,3,5],intensity:1.8,shadows:false}}
    const loaded=now()
    await prepareFrameAsync(view,scene)
    const ready=now(),prepared=evidence()?.draws??0
    const draw=()=>{view.render(scene);gl.finish()}
    draw()
    const first=now()
    const pose=view.readPose(actor.id,mesh),eye=pose.joints.indexOf('eye_l')
    if(eye<0)throw Error('Missing eye landmark')
    const pixels=[],geometry=[],rgba=new Uint8Array(432*432*4)
    // Keep the first close-up only until both returns, outside the timed loop.
    // No extra draw or GPU readback. Pixel coordinates use a top-left origin.
    let closeUp
    const differences=[]
    async function capture(){
      draw()
      gl.readPixels(0,0,432,432,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
      if(new Set(rgba).size<40)throw Error('Empty preview')
      pixels.push(await hash(rgba))
      const index=pixels.length-1
      if(index===1)closeUp=rgba.slice()
      if((index===4||index===6)&&pixels[index]!==pixels[1]){
        let count=0,peak=0,first
        for(let i=0;i<rgba.length;i++){
          const delta=Math.abs(rgba[i]-closeUp[i])
          if(!delta)continue
          count++
          peak=Math.max(peak,delta)
          first??={x:(i>>2)%432,y:431-Math.floor(i/1728),channel:'RGBA'[i%4],expected:closeUp[i],actual:rgba[i]}
        }
        differences.push({index,count,peak,first})
      }
      if(index===6)closeUp=undefined
      geometry.push(await hash(view.readGeometry(actor.id,mesh).positions))
    }
    await capture()
    camera.height=.31
    camera.position[1]=camera.target[1]=pose.worldMatrices[eye*16+13]-.03
    for(const t of [.25,2,2.8,.25]){
      actor.motion.seconds=t
      await capture()
    }
    actor.colors=Object.fromEntries(info.materials.map(m=>[m,0xb98592]))
    await capture()
    delete actor.colors
    await capture()
    if(geometry[1]!==geometry[4]||geometry[1]!==geometry[6])throw Error('Geometry did not restore')
    const restored=pixels[1]===pixels[4]&&pixels[1]===pixels[6]
    if(short&&!restored)throw Error('Pixels did not restore '+JSON.stringify(differences))
    if(pixels[4]===pixels[5])throw Error('No tint response')
    if(replay){
      const history=[],mismatches=[]
      for(let i=0;i<288;i++){
        const frame=i<96?i:i<192?191-i:(19*i)%96
        actor.motion.seconds=frame/24
        draw()
        gl.readPixels(0,0,432,432,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
        const current=await hash(rgba)
        if(i<96)history.push(current)
        else if(current!==history[frame])mismatches.push(i)
      }
      if(gl.getError()||gl.isContextLost())throw Error('Interrupted preview replay')
      if(stable&&(!restored||mismatches.length))throw Error('Unstable preview at '+(mismatches[0]??'restore')+' '+JSON.stringify({display:evidence(),differences}))
      const actual=evidence()
      if(stable&&(actual?.draws-prepared!==296||actual.samples!==4))throw Error('Preview display inactive '+JSON.stringify(actual))
      return {digest,gpu,passes,stable,display:actual,pixels,geometry,history,mismatches,restored}
    }
    const tick=()=>new Promise(requestAnimationFrame)
    const raw=[]
    let last=await tick(),initial=last
    do{
      const i=raw.length
      actor.motion.seconds=i%24/24
      const before=now()
      meter.measure(i,()=>view.render(scene))
      gl.finish()
      const elapsed=now()-before,stamp=await tick()
      raw.push([stamp-last,elapsed])
      last=stamp
      if(document.hidden||gl.isContextLost())throw Error('Interrupted preview')
    }while(last-initial<(short?1000:60000))
    if(stable&&(!evidence()||evidence().draws-prepared!==8+raw.length||evidence().samples!==4))throw Error('Preview display skipped a draw')
    const samples=meter.report().samples
    if(samples.length!==raw.length)throw Error('Missing samples')
    samples.forEach((s,i)=>raw[i].push(s.submitMs,s.gpuMs,s.draws,s.programs))
    return {digest,gpu,display:evidence(),ua:navigator.userAgent,passes,short,stable,pixels,geometry,restored,differences,duration:last-initial,
      load:loaded-start,prepare:ready-loaded,first:first-ready,total:first-start,
      memory:meter.memory(),copies:meter.characterPasses?.()??null,raw}
  }finally{meter.dispose();view.dispose()}
}
