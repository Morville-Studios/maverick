// R13-02. Supply an authorized rigged GLB via MAVERICK_SPEECH_FIXTURE.
// Keep the seven reference poses separate from the sustained draw loop.
export async function check({passes=false,short=false}={}){
  const {createViewport,prepareFrameAsync}=await import('@morvillestudios/maverick/render3d')
  const {FrameProfiler3D}=await import('@morvillestudios/maverick/production')
  const response=await fetch('/speech.glb')
  if(!response.ok)throw Error('Missing preview GLB')
  const bytes=await response.arrayBuffer()
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
    b=>b.toString(16).padStart(2,'0')).join('')
  const digest=await hash(bytes)
  const canvas=document.createElement('canvas')
  const now=()=>performance.now(),start=now()
  const view=createViewport(canvas,{studio:true,prepareCharacterPasses:passes})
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
    const ready=now()
    const draw=()=>{view.render(scene);gl.finish()}
    draw()
    const first=now()
    const pose=view.readPose(actor.id,mesh),eye=pose.joints.indexOf('eye_l')
    if(eye<0)throw Error('Missing eye landmark')
    const pixels=[],geometry=[],rgba=new Uint8Array(432*432*4)
    async function capture(){
      draw()
      gl.readPixels(0,0,432,432,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
      if(new Set(rgba).size<40)throw Error('Empty preview')
      pixels.push(await hash(rgba))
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
    if(short&&!restored)throw Error('Pixels did not restore')
    if(pixels[4]===pixels[5])throw Error('No tint response')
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
    const samples=meter.report().samples
    if(samples.length!==raw.length)throw Error('Missing samples')
    samples.forEach((s,i)=>raw[i].push(s.submitMs,s.gpuMs,s.draws,s.programs))
    return {digest,gpu,ua:navigator.userAgent,passes,short,pixels,geometry,restored,duration:last-initial,
      load:loaded-start,prepare:ready-loaded,first:first-ready,total:first-start,
      memory:meter.memory(),copies:meter.characterPasses?.()??null,raw}
  }finally{meter.dispose();view.dispose()}
}
