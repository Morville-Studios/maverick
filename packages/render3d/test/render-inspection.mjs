export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {inspectFrame3D}=await import('/dist/production.js')
  const {surfaces}=await import('/dist/passes.js')
  const T=await import('three')
  const view=createViewport(document.querySelector('canvas')),renderer=surfaces.get(view)
  const targets=[new T.WebGLRenderTarget(64,64),new T.WebGLRenderTarget(64,64),null]
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z=2
  const plane=new T.PlaneGeometry(.2,.2),scenes=targets.map(()=>new T.Scene())
  for(let i=0;i<100;i++){
    const m=new T.Mesh(plane,new T.MeshBasicMaterial({color:(i+1)*123457,map:i>=70?targets[1].texture:i>=40?targets[0].texture:null}))
    m.position.set((i%10-4.5)*.2,(Math.floor(i/10)-4.5)*.2,0)
    m.renderOrder=i
    scenes[i<40?0:i<70?1:2].add(m)
  }
  function render(limit=100){
    for(let i=0;i<3;i++){
      if(limit<=0)break
      const s=scenes[i]
      s.children.forEach((m,j)=>m.visible=j<limit)
      renderer.setRenderTarget(targets[i])
      renderer.setClearColor(0xffffff)
      renderer.render(s,camera)
      limit-=s.children.length
    }
  }
  function read(n){
    const target=targets[n<=40?0:n<=70?1:2]
    const w=target?.width??renderer.domElement.width,h=target?.height??renderer.domElement.height
    const pixels=new Uint8Array(w*h*4)
    if(target)renderer.readRenderTargetPixels(target,0,0,w,h,pixels)
    else{
      const gl=renderer.getContext()
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    }
    return pixels
  }
  try{
    const frame=JSON.parse(JSON.stringify(inspectFrame3D(view,()=>render())))
    if(frame.draws.length!==100||frame.draws.at(-1).pass!==3||Object.keys(frame.targets).length!==2||
      frame.draws.some((d,i)=>!d.uniforms.diffuse||!d.attributes.includes('position')||!frame.shaders[d.shader]?.length||(i>=40&&!d.textures.map)))
      throw Error('Incomplete frame inspection')
    for(const n of [1,9,31,40,41,66,70,71,87,100]){
      render(n)
      const expected=read(n)
      renderer.setRenderTarget(null)
      const result=inspectFrame3D(view,()=>render(),n)
      const actual=read(n)
      if(result.draws.length!==n||!expected.some((v,i)=>i%4!==3&&v!==255)||actual.some((v,i)=>expected[i]!==v))throw Error('Prefix '+n)
    }
    return {draws:frame.draws.length,shaders:frame.shaders.length,prefixes:10}
  }finally{
    for(const s of scenes)s.children.forEach(m=>m.material.dispose())
    targets.forEach(t=>t?.dispose())
    plane.dispose()
    view.dispose()
  }
}
