// Diagnostic fixture for the renderer's own Office GLB. No application harness required.
export async function checkCelDiagnostics({createViewport,createCameraBank},url){
  const canvas=document.createElement('canvas')
  const view=createViewport(canvas,{studio:true})
  const gl=canvas.getContext('webgl2'),link=gl.linkProgram.bind(gl)
  const bank=createCameraBank(view)
  const logs=[],linked={}
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
  let phase
  gl.linkProgram=program=>{
    link(program)
    linked[phase]=(linked[phase]??0)+1
    const diagnostics=[gl.getProgramInfoLog(program),...gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s))]
    for(const log of diagnostics)if(log?.trim())logs.push({phase,log})
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Link failure '+JSON.stringify(logs))
  }
  try{
    view.resize(1320,860,1)
    const asset=await view.loadGLB('rowan',await (await fetch(url)).arrayBuffer())
    const seconds=asset.clips.find(clip=>clip.name==='walk').duration*.25
    const camera={kind:'perspective',position:[0,1,3],target:[0,1,0],fov:.8}
    const frame={camera,actors:[{id:'hero',asset:'rowan',motion:{clip:'walk',seconds}}],
      ambient:1.5,sun:{position:[1,3,2],intensity:2,shadows:true},nodes:[]}
    const hashes={}
    for(const [name,look,settings] of [['material','realistic'],['cel','cel'],['return','realistic'],['repeat','cel'],['optics','cel',{outline:.5}]]){
      phase=name
      const image=bank.capture(frame,[{...camera,id:'main',rect:[0,0,1,1],look,settings}])
      hashes[name]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',image.rgba)),n=>n.toString(16).padStart(2,'0')).join('')
    }
    if(hashes.material!==hashes.return||hashes.cel!==hashes.repeat||hashes.cel===hashes.material)throw Error('Cel comparison changed')
    return {renderer,seconds,logs,linked,hashes}
  }finally{bank.dispose();view.dispose()}
}
