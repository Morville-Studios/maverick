import {drawActors} from './actor-batches.js'
import type {PreparationMeasure3D,startPreparationTrace} from './preparation-timing.js'
import type {Camera,Scene,WebGLRenderer} from 'three'

import type { Stats, Viewport3D } from './index.js'

// Internal entry shared by plain frames and camera banks. Keep async work
// outside the mutable scene and renderer state used by each panel.
interface PanelPreparation {
  character?:'first'|'variant'
  compile(scene: Scene, camera: Camera): void
  present(submit: () => Stats): Stats
  check(): void
  capture?: boolean
}
type Prepare = (frame: import('./scene.js').Frame3D, signal?: AbortSignal, panels?: PanelPreparation, measure?:PreparationMeasure3D) => Promise<Stats>
export const initializers = new WeakMap<Viewport3D, Prepare>()

export function checkAbort(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException('Preparation cancelled', 'AbortError')
}

// Three's compileAsync continues polling disposed materials after cancellation.
// Queue with compile instead, then poll the renderer's own WebGL programs only
// while this frame still owns the viewport. Keep Three's diagnostics enabled.
export async function preparePrograms(renderer:WebGLRenderer,scene:Scene,camera:Camera,check:()=>void, panels?:PanelPreparation, trace?:ReturnType<typeof startPreparationTrace>,upload?:()=>Promise<void>,prepareExtra?:()=>void){
  const before=renderer.info.programs?.length??0
  if (panels) panels.compile(scene,camera)
  else drawActors(scene,camera,renderer,()=>renderer.compile(scene,camera))
  prepareExtra?.()
  trace?.compiled()
  const gl=renderer.getContext()
  const parallel=gl.getExtension('KHR_parallel_shader_compile')
  const pending=(renderer.info.programs??[]).map(p=>p.program as WebGLProgram)
  gl.flush()
  // Avoid driver synchronization between image transfers and pending links.
  // Reused programs still get checked, without a timer on the ready path.
  let warm=before>0&&before===pending.length
  do{
    if(warm)await Promise.resolve()
    else await new Promise<void>(resolve=>setTimeout(resolve,0))
    warm=false
    check()
    if(gl.isContextLost())throw Error('Context lost during shader preparation')
    for(let i=pending.length-1;i>=0;i--){
      const program=pending[i]
      if(parallel&&!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR))continue
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
        const logs=[gl.getProgramInfoLog(program),...(gl.getAttachedShaders(program)??[]).map(s=>gl.getShaderInfoLog(s))]
        throw Error('Shader link failed: '+logs.filter(Boolean).join('\n'))
      }
      pending.splice(i,1)
    }
  }while(pending.length)
  trace?.linked()
  if(upload)await upload()
}
