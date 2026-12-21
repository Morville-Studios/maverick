import * as T from 'three'

// Explicit prior sample, never implicit frame history. Positions include morphs and bones.
function positions(mesh){
  const data=new Float32Array(mesh.geometry.attributes.position.count*3)
  const p=new T.Vector3()
  for(let i=0;i<data.length/3;i++)
    mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld).toArray(data,i*3)
  return data
}
export function snapshot(scene,lens){
  scene.updateMatrixWorld(true);lens.updateMatrixWorld(true)
  const meshes=new Map()
  scene.traverseVisible(obj=>{
    if(obj.isMesh)meshes.set(obj.uuid,{geometry:obj.geometry.uuid,points:positions(obj)})
  })
  return {meshes,projection:new T.Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)}
}

export function vectors(renderer,scene,lens,previous,draw){
  if(!previous)throw Error('Capture a motion reference for this view first')
  const stage=new T.Scene()
  const material=new T.ShaderMaterial({
    uniforms:{prior:{value:previous.projection}},
    vertexShader:`attribute vec3 previousPosition;
      uniform mat4 prior;
      varying vec4 before,after;
      void main(){
        after=projectionMatrix*viewMatrix*vec4(position,1.);
        before=prior*vec4(previousPosition,1.);
        gl_Position=after;
      }`,
    fragmentShader:`varying vec4 before,after;
      void main(){
        vec2 delta=before.w>0.?after.xy/after.w-before.xy/before.w:vec2(0.);
        gl_FragColor=vec4(.5+delta*vec2(.25,-.25),0.,1.);
      }`,
    side:T.DoubleSide
  })
  const color=renderer.getClearColor(new T.Color()),opacity=renderer.getClearAlpha()
  try{
    scene.updateMatrixWorld(true)
    scene.traverseVisible(obj=>{
      if(!obj.isMesh)return
      const old=previous.meshes.get(obj.uuid)
      if(!old||old.geometry!==obj.geometry.uuid)return
      const geometry=new T.BufferGeometry()
      geometry.setAttribute('position',new T.BufferAttribute(positions(obj),3))
      geometry.setAttribute('previousPosition',new T.BufferAttribute(old.points,3))
      if(obj.geometry.index)geometry.setIndex(obj.geometry.index.clone())
      const mesh=new T.Mesh(geometry,material)
      mesh.frustumCulled=false;stage.add(mesh)
    })
    renderer.setClearColor(0x808000,0)
    draw(lens,stage)
  }finally{
    for(const child of stage.children)child.geometry.dispose()
    material.dispose()
    renderer.setClearColor(color,opacity)
  }
}
