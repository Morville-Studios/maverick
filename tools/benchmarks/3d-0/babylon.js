function script(src){
  return new Promise((resolve,reject)=>{
    const s=document.createElement('script')
    s.src=src
    s.onload=resolve
    s.onerror=()=>reject(Error(src))
    document.head.appendChild(s)
  })
}
await script('./node_modules/babylonjs/babylon.js')
await script('./node_modules/babylonjs-loaders/babylon.glTFFileLoader.min.js')
const B=window.BABYLON
export async function create(canvas,bytes,clip){
  const engine=new B.Engine(canvas,false,{preserveDrawingBuffer:false,stencil:false})
  const scene=new B.Scene(engine)
  scene.useRightHandedSystem=true
  scene.clearColor=B.Color4.FromHexString('#202733ff')
  const camera=new B.FreeCamera('camera',new B.Vector3(0,.95,4.05),scene)
  camera.setTarget(new B.Vector3(0,.95,0))
  camera.minZ=.05
  camera.maxZ=50
  camera.fov=32*Math.PI/180
  const key=new B.DirectionalLight('key',new B.Vector3(-.4,-.8,-1).normalize(),scene)
  key.intensity=.82*Math.PI
  const fill=new B.HemisphericLight('fill',B.Vector3.Up(),scene)
  fill.groundColor=B.Color3.White()
  fill.specular=B.Color3.Black()
  fill.intensity=.38
  const model=await B.ImportMeshAsync(new Uint8Array(bytes),scene,{pluginExtension:'.glb'})
  scene.stopAllAnimations()
  const group=model.animationGroups.find(g=>g.name===clip)
  group.start(true)
  group.pause()
  const rate=group.targetedAnimations[0].animation.framePerSecond
  const bones=model.skeletons[0].bones
  await scene.whenReadyAsync()
  return {
    draw(t){group.goToFrame(group.from+(t*rate)%(group.to-group.from));scene.render()},
    joints(){return Object.fromEntries(bones.map(b=>[b.name,b.getTransformNode().getAbsolutePosition().asArray()]))},
    dispose(){scene.dispose();engine.dispose()}
  }
}
