import { Mesh, Texture, type Scene, type WebGLRenderer } from 'three'

/** Host-clock milliseconds, including driver waits. Presentation means submission,
 * not display scanout. Use FrameProfiler3D for GPU query samples on normal frames. */
export interface PreparationTiming3D {
  setupMs:number
  compileMs:number
  linkWaitMs:number
  textureUploadMs:number
  /** Number of distinct source textures visited. A warm texture may already be resident. */
  texturesVisited:number
  presentationMs:number
  readbackMs:number|null
  totalMs:number
  newPrograms:number
}
export interface PreparationMeasure3D {
  report(timing:PreparationTiming3D):void
  /** Optional synchronous readback after presentation. This may wait for GPU completion. */
  readback?():void
}

/** Measure the actual single preparation, never a second draw. Explicit map
 * initialization isolates source uploads. Render targets, video and internal
 * allocations remain in the stage that uses them. */
/** @internal */
export function startPreparationTrace(renderer:WebGLRenderer,measure:PreparationMeasure3D){
  if(typeof measure.report!=='function'||(measure.readback!==undefined&&typeof measure.readback!=='function'))
    throw TypeError('Invalid preparation measurement')
  const start=performance.now(), programs=renderer.info.programs?.length??0
  let setupMs=0,compileMs=0,linkWaitMs=0,textureUploadMs=0,texturesVisited=0
  let previous=start
  const elapsed=()=>{
    const now=performance.now(),ms=now-previous
    previous=now
    return ms
  }
  return {
    setup(){setupMs=elapsed()},
    compiled(){compileMs=elapsed()},
    linked(scene:Scene){
      linkWaitMs=elapsed()
      const textures=new Set<Texture>()
      scene.traverse(object=>{
        if(!(object instanceof Mesh))return
        for(const m of Array.isArray(object.material)?object.material:[object.material]){
          for(const v of Object.values(m)){
            if(v instanceof Texture&&!v.isRenderTargetTexture&&!('isVideoTexture' in v)&&v.image)
              textures.add(v)
          }
        }
      })
      for(const texture of textures)renderer.initTexture(texture)
      texturesVisited=textures.size
      textureUploadMs=elapsed()
    },
    presented(){
      const presentationMs=elapsed()
      let readbackMs=null
      if(measure.readback){
        measure.readback()
        readbackMs=elapsed()
      }
      measure.report({setupMs,compileMs,linkWaitMs,textureUploadMs,texturesVisited,
        presentationMs,readbackMs,totalMs:previous-start,
        newPrograms:Math.max(0,(renderer.info.programs?.length??0)-programs)})
    }
  }
}
