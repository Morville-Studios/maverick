import {ColorManagement, FrontSide, HalfFloatType, LinearMipmapLinearFilter,
  Material, MeshPhysicalMaterial, Object3D, RGBAFormat, WebGLRenderTarget} from 'three'

const resolved=new WeakSet()
export function isResolvedColor(material){return resolved.has(material)}

// Resolve the current four-sample HDR buffer immediately before the first
// refractive draw. The engine owns both targets. No cross-frame image reuse.
function resolve(renderer,source,target){
  const gl=renderer.getContext()
  const read=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)
  const oldRead=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)
  const clipped=gl.isEnabled(gl.SCISSOR_TEST)
  try{
    renderer.setRenderTarget(target)
    const texture=gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,read)
    gl.disable(gl.SCISSOR_TEST)
    const {width:w,height:h}=source
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST)
    const bound=gl.getParameter(gl.TEXTURE_BINDING_2D)
    try{
      gl.bindTexture(gl.TEXTURE_2D,texture)
      gl.generateMipmap(gl.TEXTURE_2D)
    }finally{gl.bindTexture(gl.TEXTURE_2D,bound)}
  }finally{
    renderer.setRenderTarget(source)
    if(oldRead!==read)gl.bindFramebuffer(gl.READ_FRAMEBUFFER,oldRead)
    if(clipped)gl.enable(gl.SCISSOR_TEST)
    else gl.disable(gl.SCISSOR_TEST)
  }
}

function replacement(source,target){
  const copy=new MeshPhysicalMaterial()
  copy.customProgramCacheKey=()=>source.customProgramCacheKey()+'-resolved-color'
  copy.onBeforeCompile=function(shader,renderer){
    source.onBeforeCompile.call(this,shader,renderer)
    const u=shader.uniforms
    for(const key of ['transmission','thickness','attenuationDistance','attenuationColor']){
      u[key]={get value(){return source[key]}}
    }
    u.transmissionSamplerMap.value=target.texture
    u.transmissionSamplerSize.value.set(target.width,target.height)
  }
  resolved.add(copy)
  // Let Three refresh the complete physical surface without switching the
  // transmission flag on/off (which would invalidate the program twice).
  const values=Object.create(source,{transmission:{value:0},userData:{value:{}}})
  return {copy,version:source.version,values}
}

function buffer(source,retire){
  const target=new WebGLRenderTarget(source.width,source.height,{generateMipmaps:true,
    type:HalfFloatType,minFilter:LinearMipmapLinearFilter,depthBuffer:false,
    colorSpace:ColorManagement.workingColorSpace})
  const copies=new Map()
  function remove({target:material}){
    material.removeEventListener('dispose',remove)
    const entry=copies.get(material)
    copies.delete(material)
    entry?.copy.dispose()
  }
  function dispose(){
    source.removeEventListener('dispose',dispose)
    retire(source)
    for(const material of copies.keys())remove({target:material})
    target.dispose()
  }
  source.addEventListener('dispose',dispose)
  function retain(parts){
    const visible=new Set(parts.map(({m})=>m))
    for(const m of copies.keys())if(!visible.has(m))remove({target:m})
  }
  return {target,dispose,retain,material(m){
    let entry=copies.get(m)
    if(entry&&entry.version!==m.version){remove({target:m});entry=null}
    if(!entry){
      copies.set(m,entry=replacement(m,target))
      m.addEventListener('dispose',remove)
    }
    const {copy}=entry
    copy.copy(entry.values)
    copy.defines={...m.defines,USE_TRANSMISSION:''}
    return copy
  }}
}

function compatible(renderer,scene,source){
  if(!source||source.samples!==4||!source.depthTexture||source.textures.length!==1||
    source.texture.type!==HalfFloatType||source.texture.format!==RGBAFormat||
    source.scissorTest||source.stencilBuffer||source.viewport.x||source.viewport.y||
    (source.texture.colorSpace&&source.texture.colorSpace!==ColorManagement.workingColorSpace)||
    source.viewport.z!==source.width||source.viewport.w!==source.height||
    renderer.transmissionResolutionScale!==1||!renderer.autoClear||!renderer.sortObjects||
    renderer.xr.isPresenting||!scene.background?.isColor||scene.overrideMaterial||
    renderer.extensions.has('WEBGL_multisampled_render_to_texture'))return false
  return true
}

export function resolvedColor(renderer){
  const buffers=new Map()
  function draw(scene,submit,surfaces){
    const source=renderer.getRenderTarget()
    if(!compatible(renderer,scene,source))return submit()
    const parts=[]
    let safe=true
    function inspect(o){
      if(o.isGroup&&o.renderOrder)safe=false
      const m=o.material
      if(!m)return
      if(Array.isArray(m)||m.transparent&&o.renderOrder<0){safe=false;return}
      if(!(m.transmission>0))return
      if(!o.isMesh||!m.isMeshPhysicalMaterial||m.constructor!==MeshPhysicalMaterial||
        m.clippingPlanes||m.stencilWrite||m.dispersion||
        o.renderOrder||!m.transparent||m.side!==FrontSide||m.transmissionMap||m.thicknessMap||
        o.onBeforeRender!==Object3D.prototype.onBeforeRender||
        o.onAfterRender!==Object3D.prototype.onAfterRender||
        m.onBeforeRender!==Material.prototype.onBeforeRender||parts.length>=64)safe=false
      else parts.push({o,m,own:Object.hasOwn(o,'onBeforeRender')})
    }
    if(surfaces)surfaces.forEach(inspect)
    else scene.traverseVisible(inspect)
    let slot=buffers.get(source)
    if(!safe||!parts.length){slot?.dispose();return submit()}
    if(!slot){
      if(buffers.size>=3)buffers.values().next().value.dispose()
      buffers.set(source,slot=buffer(source,key=>buffers.delete(key)))
    }
    slot.retain(parts)
    let copied=false
    const before=()=>{
      if(!copied){resolve(renderer,source,slot.target);copied=true}
    }
    try{
      for(const {o,m} of parts){
        o.material=slot.material(m)
        // Three draws the transmission list ahead of the transparent list.
        // Common group order preserves the original depth and tie ordering.
        o.renderOrder=-1
        o.onBeforeRender=before
      }
      return submit()
    }finally{
      for(const {o,m,own} of parts){
        o.material=m
        o.renderOrder=0
        if(own)o.onBeforeRender=Object3D.prototype.onBeforeRender
        else delete o.onBeforeRender
      }
    }
  }
  return {draw,dispose(){for(const slot of buffers.values())slot.dispose()}}
}
