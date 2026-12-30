// Separate diagnostic. Readbacks can perturb GPU scheduling and do not measure speed.
export async function inspectSmoke(view,gl,bank,sample,panel,options){
  const {surfaces}=await import('/dist/passes.js')
  const renderer=surfaces.get(view),draw=renderer.renderBufferDirect
  const {drawingBufferWidth:w,drawingBufferHeight:h}=gl
  const bytes=()=>new Uint8Array(w*h*4)
  const read=a=>gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
  const frames=[]
  const current={before:bytes(),after:bytes(),final:bytes()}
  const first={before:bytes(),after:bytes(),final:bytes()}
  let draws,inputs
  renderer.renderBufferDirect=function(camera,scene,geometry,material,mesh){
    if(!mesh.userData.softSmoke||renderer.getRenderTarget())return draw.apply(this,arguments)
    draws++
    inputs=JSON.stringify([camera.projectionMatrix.elements,camera.matrixWorldInverse.elements,
      mesh.matrixWorld.elements,mesh.instanceMatrix.array,mesh.instanceColor.array,
      mesh.count,material.opacity,material.blending,scene.background])
    read(current.before)
    const result=draw.apply(this,arguments)
    read(current.after)
    return result
  }
  try{
    // Preserve the original six probes in order. The three later failures
    // were intermittent even with identical simulation and camera inputs.
    const probes=[[128,[18,40,47,103,3084,3701]],[512,[1192,213,1132]]]
    for(const [count,indices] of probes)for(const index of indices){
      const scene=sample(index)
      const row={index,count,before:0,after:0,final:0,maxDelta:0,firstDifference:null}
      let expected
      for(let i=0;i<count;i++){
        bank.resetHistory()
        draws=0
        bank.render(scene,[panel],options)
        if(draws!==1)throw Error('Expected one main smoke batch, got '+draws)
        read(current.final)
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Smoke readback failed')
        if(i===0)expected=inputs
        if(inputs!==expected)throw Error('Smoke draw inputs changed at '+index)
        for(const stage of ['before','after','final']){
          const a=first[stage],b=current[stage]
          if(!i){a.set(b);continue}
          let changed=false
          for(let j=0;j<a.length;j++){
            if(a[j]===b[j])continue
            row.firstDifference??={stage,repeat:i,x:(j>>2)%w,y:Math.floor(j/4/w),channel:j%4,expected:a[j],actual:b[j]}
            row.maxDelta=Math.max(row.maxDelta,Math.abs(a[j]-b[j]))
            changed=true
          }
          if(changed)row[stage]++
        }
      }
      frames.push(row)
    }
    return {frames}
  }finally{renderer.renderBufferDirect=draw}
}
