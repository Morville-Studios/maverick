import type {WebGLRenderer,WebGLRenderTarget} from 'three'

/** Three r180 restores the resolved surface after a read inside an MSAA pass. */
export function readTarget(renderer:WebGLRenderer,target:WebGLRenderTarget,pixels:Uint8Array|Float32Array){
  const active=renderer.getRenderTarget()
  const gl=active?.samples?renderer.getContext():undefined
  const binding=gl?.getParameter(gl.FRAMEBUFFER_BINDING)
  try{
    renderer.readRenderTargetPixels(target,0,0,target.width,target.height,pixels)
  }finally{
    // Rebinding the entire target would reset the caller's viewport and scissor.
    if(gl&&!gl.isContextLost())renderer.state.bindFramebuffer(gl.FRAMEBUFFER,binding)
  }
}
