import type {Camera,Scene,WebGLRenderer} from 'three'

// Three's compileAsync continues polling disposed materials after cancellation.
// Queue with compile instead, then poll the renderer's own WebGL programs only
// while this frame still owns the viewport. Keep Three's diagnostics enabled.
export async function preparePrograms(renderer:WebGLRenderer,scene:Scene,camera:Camera,check:()=>void){
  renderer.compile(scene,camera)
  const gl=renderer.getContext()
  const parallel=gl.getExtension('KHR_parallel_shader_compile')
  const pending=(renderer.info.programs??[]).map(p=>p.program as WebGLProgram)
  gl.flush()
  do{
    await new Promise<void>(resolve=>setTimeout(resolve,8))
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
}
