import {Box3,Vector3,Camera,ExternalTexture,Mesh,MeshStandardMaterial,NoBlending,Object3D,
  PlaneGeometry,ShaderMaterial,type Scene,type WebGLRenderer} from 'three'
import {morphMask} from './actor-vertex.js'
import {studioFringe} from './studio.js'
import {omitPoseBranches} from './skin-cache.js'

// Immutable relative position targets only. Normal and color deltas have
// their own Three chunks and must not be skipped by a position-only mask.
export function sparsePreview(mesh:Mesh){
  const g=mesh.geometry,m=mesh.material
  if(!(m instanceof MeshStandardMaterial)||g.morphAttributes.normal||g.morphAttributes.color||
    !g.morphAttributes.position||m.transparent||studioFringe(mesh))return
  const position=g.getAttribute('position')
  if(!position||position.normalized||position.itemSize!==3||!(position.array instanceof Float32Array))return
  const mask=morphMask(g,15)
  if(!mask)return
  // Upload only the union of displaced bind positions. Extra vertices inside
  // it still use the original shader. The temporary mask never reaches the GPU.
  const box=new Box3(),v=new Vector3()
  for(let i=0;i<position.count;i++)if(mask.getX(i))box.expandByPoint(v.fromBufferAttribute(position,i))
  if(box.isEmpty()||![...box.min.toArray(),...box.max.toArray()].every(Number.isFinite))return
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-preview-bounds'
  m.onBeforeCompile=function(s,r){
    compile.call(this,s,r)
    s.uniforms.mavDeltaMin={value:box.min}
    s.uniforms.mavDeltaMax={value:box.max}
    s.vertexShader='uniform vec3 mavDeltaMin,mavDeltaMax;\n'+s.vertexShader.replace(
      '#include <morphtarget_vertex>','if(all(greaterThanEqual(position,mavDeltaMin))&&all(lessThanEqual(position,mavDeltaMax))){\n#include <morphtarget_vertex>\n}')
  }
}

type DisplayRecord={draws:number,restores:number,samples:number,bytes:number}
/** @internal Connection-local qualification counters. */
export const previewDisplays=new WeakMap<HTMLCanvasElement,DisplayRecord>()

function eligible(scene:Scene){
  let fringe=false,safe=true,transmission=false
  scene.traverseVisible(o=>{
    if(o===scene)return
    const tips=o.parent&&studioFringe(o.parent as Mesh)===o
    if(tips)fringe=true
    const m=(o as Mesh).material
    if(m&&'transmission' in m&&m.transmission)transmission=true
    if(o.castShadow&&'isLight' in o||
       !tips&&o.onBeforeRender!==Object3D.prototype.onBeforeRender||
       o.onAfterRender!==Object3D.prototype.onAfterRender||
       m&&!(m instanceof MeshStandardMaterial))safe=false
  })
  return fringe&&safe?{transmission}:undefined
}

// This is display-referred color only. Never clamp a linear camera target.
function storage(gl:WebGL2RenderingContext,w:number,h:number){
  const F=gl.FRAMEBUFFER,B=gl.RENDERBUFFER,C=gl.COLOR_ATTACHMENT0,T=gl.TEXTURE_2D
  const format=gl.getExtension('EXT_texture_norm16')?.RGBA16_EXT
  if(!format||w*h>1024*1024||gl.getParameter(gl.SAMPLES)!==4||
    !gl.getInternalformatParameter(B,format,gl.SAMPLES)?.includes(4))return
  const src=gl.createFramebuffer(),out=gl.createFramebuffer(),texture=gl.createTexture()
  const color=gl.createRenderbuffer(),depth=gl.createRenderbuffer()
  function release(){
    gl.deleteFramebuffer(src);gl.deleteFramebuffer(out);gl.deleteTexture(texture)
    gl.deleteRenderbuffer(color);gl.deleteRenderbuffer(depth)
  }
  const bound=gl.getParameter(gl.TEXTURE_BINDING_2D),rb=gl.getParameter(gl.RENDERBUFFER_BINDING)
  let ready=false
  try{
    if(!src||!out||!texture||!color||!depth)return
    gl.bindFramebuffer(F,src)
    for(const [buffer,type,slot] of [[color,format,C],[depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]] as const){
      gl.bindRenderbuffer(B,buffer)
      gl.renderbufferStorageMultisample(B,4,type,w,h)
      gl.framebufferRenderbuffer(F,slot,B,buffer)
    }
    if(gl.checkFramebufferStatus(F)!==gl.FRAMEBUFFER_COMPLETE||gl.getParameter(gl.SAMPLES)!==4)return
    gl.bindFramebuffer(F,out)
    gl.bindTexture(T,texture)
    gl.texStorage2D(T,1,format,w,h)
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
    gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
    gl.framebufferTexture2D(F,C,T,texture,0)
    if(gl.checkFramebufferStatus(F)!==gl.FRAMEBUFFER_COMPLETE)return
    ready=true
    return {src,out,texture,release}
  }finally{
    gl.bindTexture(T,bound);gl.bindRenderbuffer(B,rb);gl.bindFramebuffer(F,null)
    if(!ready)release()
  }
}

export function studioPreview(renderer:WebGLRenderer){
  const gl=renderer.getContext() as WebGL2RenderingContext
  const lens=new Camera(),image=new ExternalTexture()
  const quad=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
    uniforms:{image:{value:image}},blending:NoBlending,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform highp sampler2D image; void main(){gl_FragColor=texelFetch(image,ivec2(gl_FragCoord.xy),0);}'
  }))
  quad.frustumCulled=false
  let buffers:ReturnType<typeof storage>,attempted=false
  let width=0,height=0
  let record:DisplayRecord={draws:0,restores:0,samples:0,bytes:0}
  const select=renderer.setRenderTarget
  // Three restores its main target after transmission. Retain the normal
  // display color transform and route only that restore to our multisample FBO.
  const redirect:typeof select=function(target,face,level){
    select.call(renderer,target,face,level)
    if(!target&&buffers){
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffers.src)
      record.restores++
    }
  }
  function dispose(){
    previewDisplays.delete(renderer.domElement)
    buffers?.release();buffers=undefined;attempted=false
    record={draws:0,restores:0,samples:0,bytes:0}
    image.sourceTexture=null
    quad.geometry.dispose();quad.material.dispose()
  }
  function setup(scene:Scene){
    if(renderer.xr.isPresenting||renderer.getRenderTarget()||renderer.getScissorTest()||
       renderer.setRenderTarget!==select||!renderer.autoClear)return
    const mode=eligible(scene)
    if(!mode||gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)||gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING))return
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    if(!w||!h)return
    if(attempted&&(width!==w||height!==h))dispose()
    if(!attempted){
      width=w; height=h
      buffers=storage(gl,w,h)
      attempted=true
      if(buffers){
        image.sourceTexture=buffers.texture
        record.samples=4
        record.bytes=w*h*(4*(8+4)+8)
        previewDisplays.set(renderer.domElement,record)
      }
    }
    return buffers?mode:undefined
  }
  function prepare(scene:Scene){
    // Link the transfer program with the scene before any character draws.
    if(setup(scene))renderer.compile(quad,lens)
  }
  function render(scene:Scene,draw:()=>void){
    const mode=setup(scene)
    if(!mode||!buffers)return draw()
    const reset=renderer.info.autoReset
    try{
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffers.src)
      if(mode.transmission)renderer.setRenderTarget=redirect
      try{draw()}finally{
        renderer.setRenderTarget=select
        if(renderer.getRenderTarget())select.call(renderer,null)
      }
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,buffers.out)
      gl.blitFramebuffer(0,0,width,height,0,0,width,height,gl.COLOR_BUFFER_BIT,gl.NEAREST)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      renderer.info.autoReset=false
      renderer.autoClear=false
      renderer.render(quad,lens)
      record.draws++
    }finally{
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      renderer.autoClear=true
      renderer.info.autoReset=reset
    }
  }
  return {dispose,prepare,render(scene:Scene,draw:()=>void){
    const restore=omitPoseBranches(scene)
    try{return render(scene,draw)}finally{restore()}
  }}
}
