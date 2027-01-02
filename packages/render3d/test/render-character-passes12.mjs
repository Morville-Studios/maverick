// Packed WebGL2 recovery check. Use the public switch without any launch probes.
export async function check(){
  const {createGraphicsSession3D,CharacterPreparation3D}=await import('@morvillestudios/maverick/production')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const {prepareFrameAsync}=await import('@morvillestudios/maverick/render3d')
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const session=await createGraphicsSession3D(document.createElement('div'),{
    backend:'webgl2',studio:true,prepareCharacterPasses:true
  })
  const camera={kind:'perspective',position:[0,.88,4],target:[0,.88,0],fov:.63}
  const frame={camera,nodes:[],ambient:1.45,sun:{position:[3,4,5],intensity:1.9,shadows:true,shadowSize:512},
    actors:[{id:'lead',asset:'speaker',motion:{clip:'walk',seconds:.25}}]}
  const panels=[{...camera,id:'main',rect:[0,0,1,1],settings:{look:'realistic'}}]
  const input=JSON.stringify(panels)
  const hashes=[]
  let referenceShadow
  function shadowRetry(bank){
    // Unequal panels exercise target resize, scissor and recovery on a shared surface.
    const views=[{...camera,id:'left',rect:[0,0,.6,1]},
      {...camera,id:'right',position:[1,1.4,4],rect:[.6,0,.4,1]}]
    const input={...frame,nodes:[{id:'receiver',shape:'box',position:[0,.8,-.5],
      scale:[10,10,.04],castShadow:false,receiveShadow:true}]}
    const bytes=bank.capture(input,views,'shadow').rgba.slice()
    assert(bytes.some((x,i)=>i%4!==3&&x>0),'Empty shadow')
    referenceShadow??=bytes
    assert(bytes.every((x,i)=>x===referenceShadow[i]),'Shadow changed across panel resize or recovery')
  }
  async function capture(bank){
    const bytes=bank.capture(frame,panels,'beauty').rgba
    assert(bytes.some((x,i)=>i%4!==3&&x!==0),'Empty character image')
    hashes.push(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('.'))
  }
  function verifySolverSamples(view,bank,direct){
    const gl=session.canvas.getContext('webgl2')
    function screen(){
      const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
      gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data)
      assert(gl.getError()===gl.NO_ERROR,'Canvas read failed')
      return data
    }
    const moved={...frame,actors:[{...frame.actors[0],rotation:[0,.4,0],motion:{clip:'walk',seconds:.75}}]}
    const expected=bank.capture(moved,direct,'depth').rgba.slice()
    const pose=view.readPose('lead')
    view.render(frame)
    const base=screen()
    assert(base.some((v,i)=>i%4!==3&&v>0),'Missing reference draw')
    assert(view.readPose('lead').worldMatrices.some((v,i)=>v!==pose.worldMatrices[i]),'No motion in control')
    for(const input of [moved,frame,moved]){
      const stats=view.render(input,{evaluateOnly:true})
      assert(stats.status==='ready'&&stats.draws===0&&stats.triangles===0,'Intermediate pose drew geometry')
      assert(screen().every((v,i)=>v===base[i]),'Intermediate pose changed the canvas')
    }
    const sampled=view.readPose('lead')
    for(const [key,values] of Object.entries(pose))if(ArrayBuffer.isView(values))
      assert(values.every((v,i)=>Number.isFinite(v)&&v===sampled[key][i]),'Changed pose '+key)
    const first=bank.capture(moved,direct,'depth').rgba
    assert(first.every((v,i)=>v===expected[i]),'First draw after solver changed')
  }
  async function exercise(){
    const view=session.view
    const queue=new CharacterPreparation3D(view)
    try{
      await queue.first(frame)
      const bank=createCameraBank(view)
      try{
        await capture(bank)
        shadowRetry(bank)
        for(const upcomingLooks of [['unknown'],'cel']){
          let rejected=false
          try{await bank.prepareFrameAsync(frame,panels,{upcomingLooks})}catch{rejected=true}
          assert(rejected,'Invalid upcoming look accepted')
        }
        const signal=AbortSignal.abort()
        let cancelled=false
        try{await bank.prepareFrameAsync(frame,panels,{upcomingLooks:['anime'],signal})}
        catch(e){cancelled=e.name==='AbortError'}
        assert(cancelled,'Aborted preparation continued')
        await bank.prepareFrameAsync(frame,panels,{upcomingLooks:['cel','anime','cel','realistic']})
        assert(JSON.stringify(panels)===input,'Look hints changed the visible panel')
        await capture(bank)
        const direct=[{...camera,id:'display',rect:[0,0,1,1],look:'realistic'}]
        verifySolverSamples(view,bank,direct)
        shadowRetry(bank)
        await bank.prepareFrameAsync(frame,direct,{upcomingLooks:['cel','anime']})
        const programs=bank.diagnostics().programs
        for(const look of ['cel','realistic','cel']){
          const requested=[{...direct[0],look}]
          await bank.prepareFrameAsync(frame,requested)
          bank.render(frame,requested)
          assert(bank.diagnostics().programs===programs,'Added display program after preparation')
        }
        const unshadowed={...frame,sun:{...frame.sun,shadows:false}}
        const expected=bank.capture(unshadowed,direct).rgba.slice()
        bank.render({...frame,actors:[{...frame.actors[0],rotation:[0,.4,0]}]},direct)
        const first=bank.capture({...unshadowed},direct).rgba
        assert(first.every((v,i)=>v===expected[i]),'Stale skin pose after disabling shadows')
        const moved={...frame,actors:[{...frame.actors[0],rotation:[0,.4,0],castShadow:false}]}
        for(const pass of ['depth','normal','id']){
          bank.render(frame,direct)
          const transition=bank.capture(moved,direct,pass).rgba.slice()
          const settled=bank.capture(moved,direct,pass).rgba
          assert(transition.every((v,i)=>v===settled[i]),'Stale '+pass+' after disabling actor shadows')
        }
      }finally{bank.dispose()}
      await prepareFrameAsync(view,frame)
      assert(view.render(frame).draws>0,'No draw on return')
    }finally{queue.dispose()}
  }
  try{
    session.resize(320,320)
    const response=await fetch('/celia-leung.crowd.glb')
    await session.loadGLB('speaker',await response.arrayBuffer())
    await exercise()
    const canvas=session.canvas
    const lost=new Promise(resolve=>canvas.addEventListener('webglcontextlost',resolve,{once:true}))
    canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
    await lost
    await session.recover()
    assert(session.canvas!==canvas,'Stale canvas')
    await exercise()
    assert(new Set(hashes).size===1,'Image changed across preparation or recovery')
    return {captures:hashes.length,hash:hashes[0]}
  }finally{session.dispose()}
}
