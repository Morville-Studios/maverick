import {crowdPositions,requireCrowdData} from './crowd.js'
import * as T from 'three'
import {portraitPass} from '../portrait-binding.js'

// Explicit prior sample, never implicit frame history. Positions include morphs and bones.
function positions(mesh){
  requireCrowdData(mesh,'liveInstances')
  if(mesh.userData.liveInstances)return crowdPositions(mesh)
  const source=mesh.userData.particleReference?.()??mesh
  const count=mesh.geometry.attributes.position.count
  const instances=mesh.isInstancedMesh?mesh.count:1
  const data=new Float32Array(count*instances*3)
  const p=new T.Vector3(),matrix=new T.Matrix4()
  for(let j=0;j<instances;j++){
    if(mesh.isInstancedMesh)source.getMatrixAt(j,matrix)
    for(let i=0;i<count;i++)
      mesh.getVertexPosition(i,p).applyMatrix4(matrix).applyMatrix4(mesh.matrixWorld).toArray(data,(j*count+i)*3)
  }
  return data
}
export function snapshot(scene,lens){
  scene.updateMatrixWorld(true);lens.updateMatrixWorld(true)
  const meshes=new Map()
  scene.traverseVisible(obj=>{
    if(obj.isMesh)meshes.set(obj.uuid,{geometry:obj.geometry.uuid,points:positions(obj),
      start:obj.userData.particleStart??0,cycles:obj.userData.particleCycle?.slice()})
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
      requireCrowdData(obj,'liveInstances')
      const old=previous.meshes.get(obj.uuid)
      if(!old||old.geometry!==obj.geometry.uuid)return
      const points=positions(obj)
      if(!points.length||points.length!==old.points.length)return
      const geometry=new T.BufferGeometry()
      geometry.setAttribute('position',new T.BufferAttribute(points,3))
      // A respawned slot has no preceding particle. Never streak from death to birth.
      let prior=old.points
      if(old.cycles){
        const stride=obj.geometry.attributes.position.count*3
        for(let i=0;i<obj.count;i++)if((obj.userData.particleStart??0)!==old.start||obj.userData.particleCycle[i]!==old.cycles[i]){
          if(prior===old.points)prior=prior.slice()
          prior.set(points.subarray(i*stride,(i+1)*stride),i*stride)
        }
      }
      geometry.setAttribute('previousPosition',new T.BufferAttribute(prior,3))
      if(obj.geometry.index){
        const index=obj.geometry.index
        if(obj.isInstancedMesh||obj.userData.liveInstances){
          const instances=obj.userData.liveInstances?.length??obj.count
          const ids=new Uint32Array(index.count*instances)
          const count=obj.geometry.attributes.position.count
          for(let j=0;j<instances;j++)for(let i=0;i<index.count;i++)
            ids[j*index.count+i]=j*count+index.getX(i)
          geometry.setIndex(new T.BufferAttribute(ids,1))
        }else geometry.setIndex(index.clone())
      }
      const surface=portraitPass(obj.material,material)
      if(surface!==material&&obj.geometry.attributes.uv)geometry.setAttribute('uv',obj.geometry.attributes.uv.clone())
      const mesh=new T.Mesh(geometry,surface)
      // These positions already include morphs, bones and world transforms.
      // Keep conservative fallback when the source has no trusted bounds.
      mesh.frustumCulled=obj.frustumCulled
      stage.add(mesh)
    })
    renderer.setClearColor(0x808000,0)
    draw(lens,stage)
  }finally{
    for(const child of stage.children){
      child.geometry.dispose()
      if(child.material!==material)child.material.dispose()
    }
    material.dispose()
    renderer.setClearColor(color,opacity)
  }
}
