// Compare the existing instancer and the public audit on the same immutable cell.
export async function check(){
  const T=await import('three')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {batchScenery3D}=await import('@morvillestudios/maverick/production')
  const {inspectScenery3D}=await import('@morvillestudios/maverick/analysis')
  const {surfaces}=await import('/dist/passes.js')
  const canvas=document.createElement('canvas'),view=createViewport(canvas)
  const renderer=surfaces.get(view),gl=canvas.getContext('webgl2')
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const camera=new T.OrthographicCamera(-10,10,10,-10,.1,50)
  camera.position.z=16
  const scene=new T.Scene(),cell=new T.Group(),geometry=new T.BoxGeometry()
  const material=new T.MeshStandardMaterial({color:0xba6733})
  const ground=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({color:0xeeeeee}))
  ground.position.z=-1
  ground.receiveShadow=true
  const light=new T.DirectionalLight(0xffffff,2)
  light.position.set(4,3,10)
  light.castShadow=true
  Object.assign(light.shadow.camera,{left:-15,right:15,top:15,bottom:-15})
  light.shadow.camera.updateProjectionMatrix()
  scene.add(cell,ground,light,new T.AmbientLight(0xffffff,.3))
  for(let i=0;i<100;i++){
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set((i%10)*2-9,Math.floor(i/10)*2-9,0)
    mesh.castShadow=true
    cell.add(mesh)
  }
  const sources=cell.children.slice(),audit=inspectScenery3D(cell)
  assert(audit.groups.length===1&&audit.groups[0].length===100&&!audit.excluded.length,'Scenery eligibility')
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  const target=new T.WebGLRenderTarget(320,320)
  function render(mode){
    renderer.shadowMap.enabled=mode==='shadow'
    renderer.shadowMap.needsUpdate=mode==='shadow'
    light.castShadow=mode==='shadow'
    scene.overrideMaterial=mode==='depth'?depth:null
    renderer.setRenderTarget(target)
    renderer.clear()
    renderer.info.reset()
    renderer.render(scene,camera)
    const {calls,triangles}=renderer.info.render
    const pixels=new Uint8Array(320*320*4)
    renderer.readRenderTargetPixels(target,0,0,320,320,pixels)
    renderer.setRenderTarget(null)
    assert(gl.getError()===gl.NO_ERROR,'Scenery GL error')
    return {pixels,calls,triangles}
  }
  function pick(){
    cell.updateMatrixWorld(true)
    return sources.map(source=>{
      const ray=new T.Raycaster(new T.Vector3(source.position.x,source.position.y,16),new T.Vector3(0,0,-1))
      const hit=ray.intersectObject(cell)[0]
      const id=hit.instanceId===undefined?hit.object.uuid:audit.groups[0][hit.instanceId]
      assert(id===source.uuid,'Unexpected source ID')
      return hit.distance
    })
  }
  let batch
  try{
    view.resize(320,320)
    const modes=['color','depth','shadow']
    const original=modes.map(render),hits=pick()
    assert(original[0].pixels.some((v,k)=>v!==original[2].pixels[k]),'Missing shadow '+JSON.stringify(original.map(p=>[p.calls,p.triangles,new Set(p.pixels).size])))
    batch=batchScenery3D(cell)
    const next=pick()
    assert(next.every((d,i)=>d===hits[i]),'Depth changed')
    const passes=modes.map((mode,i)=>{
      const a=original[i],b=render(mode)
      assert(a.triangles===b.triangles&&a.calls>b.calls,mode+' counts')
      assert(a.pixels.every((v,k)=>v===b.pixels[k]),mode+' changed')
      return {mode,calls:[a.calls,b.calls],triangles:a.triangles}
    })
    return {passes,ids:hits.length,instanceBytes:cell.children[0].instanceMatrix.array.byteLength,
      multiDraw:!!gl.getExtension('WEBGL_multi_draw'),arrayLayers:gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS)}
  }finally{
    batch?.dispose()
    light.shadow.dispose()
    for(const item of [geometry,material,ground.geometry,ground.material,target,depth,view])item.dispose()
  }
}
