import {
  FloatType, Mesh, NearestFilter, NoBlending, OrthographicCamera, PlaneGeometry,
  Scene, ShaderMaterial, Vector4, WebGLRenderTarget
} from 'three'

// Keep transparent receiver accumulation at full precision until the display
// resolve. Four-sample hardware must retain all four samples. The default
// framebuffer is still the destination for overlays and the final readback.
export function shadowCapture(renderer) {
  let buffer, scene, camera, quad, registry, supported, samples
  const viewport=new Vector4(),scissor=new Vector4()
  function dispose(){
    buffer?.dispose()
    quad?.material.dispose()
    quad?.geometry.dispose()
    registry=buffer=scene=camera=quad=undefined
  }
  function draw(paint) {
    const previous=renderer.getRenderTarget()
    if(previous)return paint()
    const gl=renderer.getContext()
    if(registry!==renderer.extensions){
      dispose()
      registry=renderer.extensions
      samples=gl.getParameter(gl.SAMPLES)
      supported=renderer.extensions.has('EXT_color_buffer_float')&&
        renderer.extensions.has('EXT_float_blend')&&
        (!samples||gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA32F,gl.SAMPLES)?.includes(samples))
    }
    if(!supported)return paint()
    renderer.getViewport(viewport)
    renderer.getScissor(scissor)
    const {z:w,w:h}=viewport
    if(!buffer){
      buffer=new WebGLRenderTarget(w,h,{
        samples,type:FloatType,minFilter:NearestFilter,magFilter:NearestFilter
      })
      const material=new ShaderMaterial({
        uniforms:{source:{value:buffer.texture}},
        vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:'uniform sampler2D source; varying vec2 st; void main(){gl_FragColor=texture2D(source,st);}',
        blending:NoBlending,depthWrite:false,depthTest:false,toneMapped:false
      })
      scene=new Scene()
      camera=new OrthographicCamera()
      quad=new Mesh(new PlaneGeometry(2,2),material)
      quad.frustumCulled=false
      scene.add(quad)
    }
    buffer.setSize(w,h)
    const enabled=renderer.getScissorTest()
    try{
      renderer.setRenderTarget(buffer)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)supported=false
      else paint()
    }finally{
      renderer.setRenderTarget(previous)
      renderer.setViewport(viewport)
      renderer.setScissor(scissor)
      renderer.setScissorTest(enabled)
    }
    if(!supported)return paint()
    renderer.render(scene,camera)
  }
  return {draw,dispose}
}
