// A nested GPU read must preserve the active multisample framebuffer.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {ScreenQuality3D}=await import('/dist/production.js')
  const {surfaces}=await import('/dist/passes.js')
  const T=await import('three')
  const view=createViewport(document.createElement('canvas')),r=surfaces.get(view)
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const ao=new ScreenQuality3D(view,4,4)
  const color=new T.DataTexture(new Uint8Array(64).fill(255),4,4)
  color.needsUpdate=true
  try{
    const {GridPass}=await import('/dist/runtime-grid.js')
    const gl=r.getContext(),prior=r.getRenderTarget()
    const active=new T.WebGLRenderTarget(16,16,{samples:4})
    const grid=gl.getExtension('EXT_color_buffer_float')&&new GridPass(r,1,1,
      new Float32Array([1,0,0,1]),'void main(){gl_FragColor=texture2D(source,vec2(.5));}')
    try{
      const target=ao.occlude(color,color,3)
      if(grid)grid.step()
      r.setRenderTarget(active)
      const binding=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)
      assert(binding&&gl.getParameter(gl.SAMPLES)>0,'Missing multisample target')
      const viewport=r.getViewport(new T.Vector4()),scissor=r.getScissor(new T.Vector4())
      const readPixels=r.readRenderTargetPixels
      const checkBinding=label=>{
        assert(r.getRenderTarget()===active&&gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)===binding&&
          gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)===binding,'Lost multisampling after '+label)
        assert(String(gl.getParameter(gl.VIEWPORT))===expectedViewport&&
          String(gl.getParameter(gl.SCISSOR_BOX))===expectedScissor,'Changed region after '+label)
      }
      r.setViewport(1,2,10,8)
      r.setScissor(2,1,7,6)
      const expectedViewport=String(gl.getParameter(gl.VIEWPORT))
      const expectedScissor=String(gl.getParameter(gl.SCISSOR_BOX))
      try{
        assert(ao.read(target)[0]===255,'Invalid screen readback')
        checkBinding('screen read')
        if(grid){
          assert(grid.read()[0]===1,'Invalid grid readback')
          checkBinding('grid read')
        }
        const failure=new Error('Injected read failure')
        r.readRenderTargetPixels=function(...args){readPixels.apply(this,args);throw failure}
        let caught
        try{ao.read(target)}catch(error){caught=error}
        assert(caught===failure,'Lost read error')
        checkBinding('failed read')
        return {screen:true,grid:!!grid,rejected:true}
      }finally{
        r.readRenderTargetPixels=readPixels
        r.setViewport(viewport)
        r.setScissor(scissor)
      }
    }finally{
      r.setRenderTarget(prior)
      active.dispose()
      if(grid)grid.dispose()
    }
  }finally{
    color.dispose()
    ao.dispose()
    view.dispose()
  }
}
