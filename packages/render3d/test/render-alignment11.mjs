export async function check(){
  const {createGraphicsSession3D}=await import('@morvillestudios/maverick/production')
  const {worlds}=await import('/dist/passes.js')
  const T=await import('three')
  const s=await createGraphicsSession3D(document.createElement('div'),{backend:'webgl2'})
  const width=320,height=240
  const geo=new T.PlaneGeometry(1.35,.018)
  const mat=new T.MeshBasicMaterial({color:0xffffff})
  const cover=new T.MeshPhysicalMaterial({transmission:1,transparent:true,depthWrite:false,roughness:.04})
  const glass=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.5,color:0x883344})
  const frame={camera:{kind:'orthographic',height:2,position:[0,0,2],target:[0,0,0]},background:0,nodes:[]}
  try{
    s.resize(width,height)
    async function capture(){
      const scene=worlds.get(s.view).scene
      const strip=new T.Mesh(geo,mat)
      scene.add(strip)
      const samples=[]
      for(const angle of [.51,-.51,0]){
        strip.rotation.z=angle
        s.render(frame)
        samples.push((await s.capture()).data)
      }
      scene.remove(strip)
      // Force the regular alpha layers to sort first by distance alone.
      // Both eyes must see the transmission pass first, then back-to-front alpha.
      const layers=[cover,glass,glass].map((material,i)=>{
        const mesh=new T.Mesh(geo,material)
        mesh.position.z=[.2,0,-.2][i]
        mesh.scale.y=10
        scene.add(mesh)
        return mesh
      })
      for(const x of [-.032,.032,-.032]){
        const order=[]
        layers.forEach((mesh,i)=>mesh.onBeforeRender=renderer=>{
          if(!renderer.getRenderTarget())order.push(i)
        })
        s.render({...frame,camera:{...frame.camera,position:[x,0,2]}})
        if(order.join()!=='0,2,1')throw Error(s.info.actual+' surface order '+order)
      }
      scene.remove(...layers)
      return samples
    }
    const gl=s.canvas.getContext('webgl2')
    const a=await capture(),samples=gl.getParameter(gl.SAMPLES)
    await s.switchBackend('webgpu')
    if(s.info.actual!=='webgpu')throw Error('WebGPU required')
    const b=await capture()
    function stats(A,B){
      let n=0,err=0
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const offset=(y*width+x)*4
        const v=Math.abs(A[offset]-B[offset])
        if(v>12)n++
        err+=v
      }
      const visible=data=>data.some((v,i)=>i%4===0&&v===255)
      if(!visible(A)||!visible(B)||n||err>width)throw Error('Misaligned coverage '+n+' / '+err)
      return {above12:n,totalError:err}
    }
    s.resize(161,123)
    const resized=await capture()
    if(resized[0].length!==161*123*4||!resized[0].some((v,i)=>i%4===0&&v>0))throw Error('Empty resized pass')
    return {samples,edges:a.map((image,i)=>stats(image,b[i]))}
  }finally{geo.dispose();mat.dispose();cover.dispose();glass.dispose();s.dispose()}
}
