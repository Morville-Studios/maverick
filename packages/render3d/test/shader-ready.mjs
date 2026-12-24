// Executed by the browser harness using the same public entry as the example.
export async function checkPreparation(){
  const {createViewport,prepareFrameAsync}=await import('/dist/index.js')
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const view=createViewport(canvas)
  const gl=canvas.getContext('webgl2')
  const frame={nodes:[{id:'cube',shape:'box',color:0xcc6622}],camera:{kind:'perspective',position:[0,0,2],target:[0,0,0],fov:1},
    background:0xaa0000,overlays:[{width:64,height:64,items:[{x:0,y:0,width:64,height:64,color:0x00ff00}]}]}
  const pixel=()=>{
    const rgba=new Uint8Array(4)
    gl.readPixels(32,32,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
    return rgba.join(',')
  }
  async function interrupted(action){
    const controller=new AbortController()
    const pending=prepareFrameAsync(view,frame,{signal:controller.signal,
      measure:{report(){throw Error('Interrupted preparation reported a complete image')}}})
    action(controller)
    try{await pending}catch(error){if(error.name==='AbortError')return;throw error}
    throw Error('Interrupted frame submitted')
  }
  try{
    let sample
    const result=await prepareFrameAsync(view,frame,{measure:{report:t=>{sample=t}}})
    if(!sample||sample.readbackMs!==null||sample.texturesVisited!==0)throw Error('Unexpected preparation stages')
    const prepared=pixel()
    view.render(frame)
    if(result.status!=='ready'||prepared!==pixel()||!prepared.startsWith('0,255,0,'))throw Error('Prepared frame differed: '+prepared)
    const world={...frame,overlays:[]}
    await prepareFrameAsync(view,world)
    const lit=pixel()
    view.render(world)
    if(lit!==pixel()||lit===prepared)throw Error('Prepared world differed')
    await interrupted(c=>c.abort())
    await interrupted(()=>view.render({...frame,nodes:[],overlays:[],background:0x0000ff}))
    if(!pixel().startsWith('0,0,255,'))throw Error('Stale frame replaced the later draw')
    await interrupted(()=>view.resize(50,50))
    await interrupted(()=>view.dispose())
    return true
  }finally{view.dispose()}
}
