// Diagnostic only. Count exact cache keys, never substitute cached frames in P16.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {worlds,surfaces}=await import('/dist/passes.js')
  const view=createViewport(document.querySelector('canvas'),{studio:true,batchActorSkins:true})
  const renderer=surfaces.get(view),scene=worlds.get(view).scene,render=renderer.render
  const report=[]
  try{
    view.resize(1920,1080,1)
    for(const name of ['rowan','amara']){
      const bytes=await (await fetch('/'+name+'.glb')).arrayBuffer()
      await view.loadGLB(name,bytes)
    }
    for(const repeated of [false,true]){
      const actors=Array.from({length:200},(_,i)=>({id:'person'+i,asset:repeated||i%2===0?'rowan':'amara',
        position:[(i%15-7)*2,0,(Math.floor(i/15)-6.5)*2],motion:{clip:'idle',seconds:i/24}}))
      const frame={actors,nodes:[],camera:{kind:'perspective',position:[0,15.95,29],target:[0,1,0],fov:1}}
      renderer.render=render
      view.render(frame)
      const records=[]
      for(const root of scene.children){
        if(!root.userData.actorId)continue
        const actor=actors.find(a=>a.id===root.userData.actorId)
        const parts=[]
        root.traverseVisible(mesh=>{if(mesh.isSkinnedMesh)parts.push(mesh)})
        const vertices=parts.reduce((n,p)=>n+p.geometry.attributes.position.count,0)
        records.push({actor,parts,vertices})
      }
      if(records.length!==200)throw Error('Incomplete cast')
      // Execute the actual batch preparation. Omit the final GPU draw while
      // measuring only the inputs, with no claim about frame time or quality.
      renderer.render=()=>{}
      const poses=new Map(),exact=new Map()
      let poseHits=0,exactHits=0,bytes=0,vertices=0
      for(let i=0;i<360;i++){
        actors.forEach((a,k)=>{a.motion.seconds=(k+i)/24})
        view.render(frame)
        for(const r of records){
          const mesh=r.parts[0],bones=mesh.skeleton.boneMatrices
          const weights=r.parts.flatMap(m=>m.morphTargetInfluences??[])
          const key=new Float32Array(mesh.skeleton.bones.length*16+16+weights.length)
          key.set(bones.subarray(0,mesh.skeleton.bones.length*16))
          key.set(mesh.bindMatrixInverse.elements,mesh.skeleton.bones.length*16)
          key.set(weights,key.length-weights.length)
          const signature=r.actor.asset+String.fromCharCode(...new Uint16Array(key.buffer))
          const pose=r.actor.asset+'/'+r.actor.motion.seconds
          if(i>=60){
            if(poses.has(pose))poseHits++
            if(exact.has(signature))exactHits++
          }
          poses.set(pose,true)
          if(!exact.has(signature))bytes+=r.vertices*24
          exact.set(signature,true)
          if(i===0)vertices+=r.vertices
        }
        if(i%30===0)await new Promise(done=>setTimeout(done,0))
      }
      // Would moving a prior local-space pose to another actor preserve the
      // reference? Pair the same animation instant at two world positions.
      renderer.render=render
      const gl=renderer.getContext()
      function capture(){
        const stats=view.render(frame)
        const rgba=new Uint8Array(1920*1080*4)
        gl.readPixels(0,0,1920,1080,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
        if(gl.getError()||stats.triangles!==(repeated?11355200:10794800))throw Error('Bad replay')
        return rgba
      }
      const step=repeated?1:2
      actors.forEach((a,i)=>{a.motion.seconds=i/24})
      capture()
      const posesAtStart=new Map(records.map(({actor,parts})=>[actor.asset+actor.motion.seconds,{
        palette:parts[0].skeleton.boneMatrices.slice(),
        inverse:parts[0].bindMatrixInverse.clone()
      }]))
      actors.forEach((a,i)=>{a.motion.seconds=(i+step)/24})
      const reference=capture()
      const undo=[]
      let changed=0,maxError=0
      try{
        for(const {actor,parts} of records){
          const previous=posesAtStart.get(actor.asset+actor.motion.seconds)
          if(!previous)continue
          const {palette,inverse}=previous
          const skin=parts[0].skeleton,update=skin.update
          undo.push(()=>{skin.update=update})
          skin.update=()=>{
            skin.boneMatrices.set(palette)
            for(const p of parts)p.bindMatrixInverse.copy(inverse)
          }
        }
        if(undo.length!==actors.length-step)throw Error('Missing replay poses')
        const replay=capture()
        for(let i=0;i<reference.length;i+=4){
          let delta=0
          for(let c=0;c<4;c++)delta=Math.max(delta,Math.abs(reference[i+c]-replay[i+c]))
          if(delta)changed++
          maxError=Math.max(maxError,delta)
        }
      }finally{
        for(const reset of undo)reset()
      }
      const restored=capture()
      if(reference.some((v,i)=>v!==restored[i]))throw Error('Replay failed to restore')
      report.push({repeated,vertices,requests:60000,poseHits,exactHits,unique:exact.size,bytes,changed,maxError})
    }
    return report
  }finally{
    renderer.render=render
    view.dispose()
  }
}
