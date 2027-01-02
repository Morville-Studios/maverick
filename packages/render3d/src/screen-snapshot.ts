import {
  Camera,FramebufferTexture,LinearFilter,LinearMipmapLinearFilter,Mesh,NoBlending,PlaneGeometry,
  Scene,ShaderMaterial,Vector2,WebGLRenderTarget,type WebGLRenderer,type Texture
} from 'three'
import type {SnapshotOptions} from './gpu-image-types.js'

export function snapshotSize(options:SnapshotOptions,w:number,h:number,limit:number){
  const {width=w,height=h,blur=0,grayscale=false,mipmaps=false,premultiplied=false}=options
  if(![width,height].every(n=>Number.isSafeInteger(n)&&n>0&&n<=limit)||
    !Number.isFinite(blur)||blur<0||blur>8||typeof grayscale!=='boolean'||typeof mipmaps!=='boolean')
    throw RangeError('Invalid snapshot dimensions or filter')
  if(typeof premultiplied!=='boolean'||premultiplied&&(width!==w||height!==h||grayscale||blur||mipmaps))
    throw RangeError('Reusable capture requires an unfiltered full-size framebuffer')
  return {width,height,blur,grayscale,mipmaps,premultiplied}
}

export function refreshTarget(renderer:WebGLRenderer,source:Texture){
  const gl=renderer.getContext()
  if(!(source instanceof FramebufferTexture))throw Error('Only premultiplied snapshots can be refreshed')
  if(gl.isContextLost()||renderer.getRenderTarget())throw Error('Cannot capture outside a live presentation')
  if(gl.drawingBufferWidth!==source.image.width||gl.drawingBufferHeight!==source.image.height)
    throw RangeError('Display size changed. Dispose and capture a new snapshot.')
  renderer.state.activeTexture(gl.TEXTURE0)
  renderer.copyFramebufferToTexture(source)
  if(gl.isContextLost())throw Error('Context lost during snapshot')
}

/** Freeze the current presentation without CPU readback. The captured target remains
 * in the same context. Filtered copies keep premultiplied alpha until the final pass. */
export function captureTarget(renderer:WebGLRenderer,options:SnapshotOptions){
  const gl=renderer.getContext()
  if(gl.isContextLost()||renderer.getRenderTarget())throw Error('Cannot capture outside a live presentation')
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const {width,height,blur,grayscale,mipmaps,premultiplied}=snapshotSize(options,w,h,renderer.capabilities.maxTextureSize)
  const source=new FramebufferTexture(w,h)
  source.minFilter=source.magFilter=LinearFilter
  if(premultiplied){
    try{
      refreshTarget(renderer,source)
      return {width,height,texture:source,dispose:()=>source.dispose()}
    }catch(error){source.dispose();throw error}
  }
  const target=new WebGLRenderTarget(width,height,{depthBuffer:false,generateMipmaps:mipmaps,
    minFilter:mipmaps?LinearMipmapLinearFilter:LinearFilter})
  const scratch=blur?new WebGLRenderTarget(width,height,{depthBuffer:false}):undefined
  const uniforms={
    inputImage:{value:source as Texture},stepSize:{value:new Vector2()},
    sigma:{value:blur},radius:{value:Math.ceil(3*blur)},gray:{value:grayscale},finalPass:{value:!blur}
  }
  const mesh=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
    uniforms,blending:NoBlending,depthWrite:false,depthTest:false,toneMapped:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 coord;
      uniform sampler2D inputImage;
      uniform vec2 stepSize;
      uniform float sigma;
      uniform int radius;
      uniform bool gray,finalPass;
      void main(){
        vec4 c=texture2D(inputImage,coord);
        float weight=1.;
        for(int i=1;i<=radius;i++){
          float d=float(i);
          float w=exp(-.5*d*d/(sigma*sigma));
          c+=w*(texture2D(inputImage,coord-d*stepSize)+texture2D(inputImage,coord+d*stepSize));
          weight+=2.*w;
        }
        c/=weight;
        if(finalPass){
          if(c.a>0.)c.rgb/=c.a;
          if(gray)c.rgb=vec3(dot(c.rgb,vec3(.30,.59,.11)));
        }
        gl_FragColor=c;
      }`
  }))
  mesh.frustumCulled=false
  const scene=new Scene(),camera=new Camera()
  scene.add(mesh)
  const auto=renderer.autoClear
  try{
    renderer.autoClear=false
    refreshTarget(renderer,source)
    if(scratch){
      uniforms.stepSize.value.set(1/width,0)
      renderer.setRenderTarget(scratch)
      renderer.render(scene,camera)
      uniforms.inputImage.value=scratch.texture
      uniforms.stepSize.value.set(0,1/height)
      uniforms.finalPass.value=true
    }
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    if(gl.isContextLost())throw Error('Context lost during snapshot')
    return target
  }catch(error){
    target.dispose()
    throw error
  }finally{
    renderer.setRenderTarget(null)
    renderer.autoClear=auto
    scratch?.dispose()
    source.dispose()
    mesh.material.dispose()
    mesh.geometry.dispose()
  }
}
