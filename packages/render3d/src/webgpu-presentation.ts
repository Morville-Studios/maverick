import {FramebufferTexture,NodeMaterial,QuadMesh,TangentSpaceNormalMap,TSL,type WebGPURenderer} from 'three/webgpu'
import type {MeshStandardMaterial,OrthographicCamera,PerspectiveCamera,Scene} from 'three'

// Three r180 does not expose winding separately from material.side. Keep the
// adapter local to this renderer. Shadows and offscreen passes retain their
// own winding, as do mirrored models relative to the rest of the world.
type Pipeline={_getPrimitiveState(...args:unknown[]):GPUPrimitiveState}

export function webgpuPresentation(gpu:WebGPURenderer){
  const utils=(gpu.backend as unknown as {pipelineUtils:Pipeline}).pipelineUtils
  if(typeof utils?._getPrimitiveState!=='function')throw Error('Unsupported WebGPU presentation pipeline')
  const primitive=utils._getPrimitiveState
  let world=false
  const aligned=()=>world&&!gpu.getRenderTarget()
  utils._getPrimitiveState=function(...args){
    const state=primitive.apply(this,args)
    if(aligned())state.frontFace=state.frontFace==='cw'?'ccw':'cw'
    return state
  }

  const copy=new FramebufferTexture(1,1)
  const output=new NodeMaterial()
  const uv=TSL.viewportUV
  output.fragmentNode=TSL.viewportTexture(TSL.vec2(uv.x.oneMinus(),uv.y),null,copy)
  output.depthTest=output.depthWrite=false
  const quad=new QuadMesh(output)

  type Lens=OrthographicCamera|PerspectiveCamera
  function present(_scene:Scene,camera:Lens,draw:()=>void){
    // A horizontal reflection aligns the rotated four-sample pattern.
    // Set the coordinate system first so Three doesn't replace our projection.
    if(camera.coordinateSystem!==gpu.coordinateSystem){
      camera.coordinateSystem=gpu.coordinateSystem
      camera.updateProjectionMatrix()
    }
    const projection=camera.projectionMatrix
    const reflect=()=>{
      for(let i=0;i<16;i+=4)projection.elements[i]*=-1
      camera.projectionMatrixInverse.copy(projection).invert()
    }
    world=true
    reflect()
    try{draw()}finally{reflect();world=false}
    const clear=gpu.autoClear
    gpu.autoClear=false
    try{quad.render(gpu)}finally{gpu.autoClear=clear}
  }

  function normal(node:NodeMaterial,source:MeshStandardMaterial){
    if(!aligned()||!source.normalMap||source.normalMapType!==TangentSpaceNormalMap)return
    // The derivative frame flips both axes. Explicit tangent attributes
    // already describe the correct frame and must never be inverted.
    const setup=node.setup.bind(node)
    node.setup=builder=>{
      if(!builder.hasGeometryAttribute('tangent')){
        node.normalNode=TSL.normalMap(TSL.materialReference('normalMap','texture'),
          TSL.materialReference('normalScale','vec2').negate())
      }
      setup(builder)
    }
  }
  return {present,normal,
    compile(scene:Scene,camera:Lens){
      world=true
      // Three constructs the pipeline descriptors before waiting for the device.
      // Do not leave the winding override active during that wait.
      try{return gpu.compileAsync(scene,camera)}finally{world=false}
    },
    dispose(){
      utils._getPrimitiveState=primitive
      copy.dispose()
      output.dispose()
    }
  }
}
