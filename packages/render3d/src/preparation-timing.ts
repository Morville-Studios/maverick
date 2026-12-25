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
  /** CPU wall time in initTexture, excluding cooperative waits. */
  uploadSubmitMs?:number
  uploadYields?:number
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
  let uploadSubmitMs=0,uploadYields=0
  let previous=start
  const elapsed=()=>{
    const now=performance.now(),ms=now-previous
    previous=now
    return ms
  }
  return {
    setup(){setupMs=elapsed()},
    compiled(){compileMs=elapsed()},
    uploaded(count:number,submit:number,yields:number){
      texturesVisited=count
      uploadSubmitMs=submit
      uploadYields=yields
      textureUploadMs=elapsed()
    },
    linked(){linkWaitMs=elapsed()},
    presented(){
      const presentationMs=elapsed()
      let readbackMs=null
      if(measure.readback){
        measure.readback()
        readbackMs=elapsed()
      }
      measure.report({setupMs,compileMs,linkWaitMs,textureUploadMs,texturesVisited,uploadSubmitMs,uploadYields,
        presentationMs,readbackMs,totalMs:previous-start,
        newPrograms:Math.max(0,(renderer.info.programs?.length??0)-programs)})
    }
  }
}

/** @internal Prime a shared texture only once per preparation, including offscreen actors. */
export async function uploadTextures(renderer:WebGLRenderer,scene:Scene,check:()=>void,
  trace?:ReturnType<typeof startPreparationTrace>){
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
  let slice=performance.now(),submit=0,yields=0,count=0
  for(const texture of textures){
    check()
    const start=performance.now()
    renderer.initTexture(texture)
    const now=performance.now()
    submit+=now-start
    if(++count<textures.size&&now-slice>=4){
      yields++
      await new Promise<void>(resolve=>setTimeout(resolve,0))
      slice=performance.now()
    }
  }
  trace?.uploaded(textures.size,submit,yields)
}
