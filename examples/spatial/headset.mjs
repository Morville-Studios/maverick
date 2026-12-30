// Injected by the browser test only. Two views share a real WebGL2 color/depth target.
export function emulateHeadset(){
  const result=window.stereo={frames:0}
  const position={x:.95,y:1.55,z:-.35}
  const views=[-.032,.032].map((x,i)=>({
    eye:i?'right':'left',
    projectionMatrix:[1,0,0,0,0,1,0,0,0,0,-1.002,-1,0,0,-.2,0],
    transform:{matrix:[1,0,0,0,0,1,0,0,0,0,1,0,x+position.x,position.y,position.z,1]}
  }))
  let gl,layer
  delete window.XRWebGLBinding
  WebGL2RenderingContext.prototype.makeXRCompatible=async()=>{}
  const fxaaShaders=new WeakSet(),resolved=new WeakSet()
  const shader=WebGL2RenderingContext.prototype.shaderSource
  WebGL2RenderingContext.prototype.shaderSource=function(program,source){
    if(source.includes('ApplyFXAA('))fxaaShaders.add(program)
    return shader.call(this,program,source)
  }
  const storage=WebGL2RenderingContext.prototype.renderbufferStorageMultisample
  WebGL2RenderingContext.prototype.renderbufferStorageMultisample=function(type,samples,...args){
    result.maxAllocatedSamples=Math.max(result.maxAllocatedSamples||0,samples)
    return storage.call(this,type,samples,...args)
  }
  // Three also allocates a multisample refraction texture for Celia's
  // corneas. Trace resolves to the texture sampled by the FXAA eye quad.
  const api=WebGL2RenderingContext.prototype
  const blit=api.blitFramebuffer,draw=api.drawElements
  api.blitFramebuffer=function(...args){
    if(layer && this===gl && (args[8]&gl.COLOR_BUFFER_BIT) && gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)){
      const attachment=gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME)
      if(attachment instanceof WebGLTexture)resolved.add(attachment)
    }
    return blit.apply(this,args)
  }
  api.drawElements=function(...args){
    if(this===gl && layer && args[1]===6 && result.frames<=3 && gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)===layer.framebuffer){
      const program=gl.getParameter(gl.CURRENT_PROGRAM)
      if(gl.getAttachedShaders(program).some(shader=>fxaaShaders.has(shader))){
        const unit=gl.getUniform(program,gl.getUniformLocation(program,'tDiffuse'))
        const previous=gl.getParameter(gl.ACTIVE_TEXTURE)
        gl.activeTexture(gl.TEXTURE0+unit)
        const input=gl.getParameter(gl.TEXTURE_BINDING_2D)
        gl.activeTexture(previous)
        if(input)result.fxaaEyes++
        if(resolved.has(input))result.resolvedEye=true
      }
    }
    return draw.apply(this,args)
  }
  const viewport=WebGL2RenderingContext.prototype.viewport
  WebGL2RenderingContext.prototype.viewport=function(x,y,w,h){
    if(result.widths && !result.widths.includes(w))result.widths.push(w)
    return viewport.call(this,x,y,w,h)
  }
  window.XRWebGLLayer=class {
    constructor(session,context,options){
      if(options.framebufferScaleFactor!==1)throw Error('Unsupported XR layer scale')
      result.maxAllocatedSamples=0
      result.fxaaEyes=0
      result.resolvedEye=false
      result.frames=0
      result.widths=[]
      delete result.eyes
      layer=this;gl=context
      this.buffers=[]
      session.addEventListener('end',()=>{
        context.deleteFramebuffer(this.framebuffer)
        for(const buffer of this.buffers)context.deleteRenderbuffer(buffer)
      },{once:true})
      this.framebufferWidth=512;this.framebufferHeight=256
      this.framebuffer=gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.framebuffer)
      for(const [type,attachment] of [[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT16,gl.DEPTH_ATTACHMENT]]){
        const buffer=gl.createRenderbuffer()
        this.buffers.push(buffer)
        gl.bindRenderbuffer(gl.RENDERBUFFER,buffer)
        gl.renderbufferStorage(gl.RENDERBUFFER,type,512,256)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,buffer)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    getViewport(view){return {x:view.eye==='left'?0:256,y:0,width:256,height:256}}
  }
  class Session extends EventTarget{
    frameRate=90
    constructor(){
      super()
      window.setHeadsetVisibility=value=>{
        this.visibilityState=value
        this.dispatchEvent(new Event('visibilitychange'))
      }
      const controllers=this.inputSources
      const hand=['wrist','index-finger-tip','thumb-tip'].map(jointName=>({jointName}))
      window.switchInput=mode=>{
        this.inputSources=mode==='hand'?[{hand,handedness:'left',targetRayMode:'tracked-pointer',targetRaySpace:{}}]:
          mode==='none'?[]:controllers
        this.dispatchEvent(new Event('inputsourceschange'))
      }
      window.aimAtPanel=(row,column)=>{
        const matrix=views[0].transform.matrix.slice()
        matrix[12]=position.x+(column?.405:-.405)
        matrix[13]=1.55+.34-row*.17
        const frame={session:this,getPose:()=>({transform:{matrix}})}
        for(const type of ['selectstart','selectend']){
          this.dispatchEvent(Object.assign(new Event(type),{inputSource:this.inputSources[0],frame}))
        }
      }
    }
    inputSources=['left','right'].map(handedness=>({handedness,targetRayMode:'tracked-pointer',targetRaySpace:{}}))
    renderState={}
    visibilityState=result.initialVisibility??'visible'
    environmentBlendMode='opaque'
    updateRenderState(state){Object.assign(this.renderState,state)}
    async requestReferenceSpace(){
      if(result.holdSpace)await new Promise(resolve=>{window.resumeSpace=resolve})
      return {}
    }
    cancelAnimationFrame(id){clearTimeout(id)}
    requestAnimationFrame(callback){
      if(result.stall)return 0
      // XR presentation has its own clock. A queued desktop canvas swap
      // must not prevent the next session from receiving tracking callbacks.
      return setTimeout(()=>{
        const ms=performance.now()
        if(this.ended)return
        result.frames++
        callback(ms,{session:this,getPose:()=>this.inputSources[0]?.hand?null:views[0],
          getJointPose:({jointName})=>{
            if(result.lost)return null
            const matrix=views[0].transform.matrix.slice()
            matrix[12]=position.x-.405+(jointName==='thumb-tip'&&!result.pinch?.05:0)
            matrix[13]=1.89
            matrix[14]=position.z+(jointName==='wrist'?.12:0)
            return {transform:{matrix},radius:.01}
          },
          getViewerPose:()=>result.frames===1||this.visibilityState==='hidden'?null:{views,transform:{position,orientation:{x:0,y:0,z:0,w:1}}}})
        if(result.frames!==3)return
        gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer)
        result.eyes=views.map(v=>{
          const data=new Uint8Array(256*256*4)
          gl.readPixels(layer.getViewport(v).x,0,256,256,gl.RGBA,gl.UNSIGNED_BYTE,data)
          return new Set(new Uint32Array(data.buffer)).size
        })
        result.error=gl.getError()
      },1000/this.frameRate)
    }
    async end(){this.ended=true;this.dispatchEvent(new Event('end'))}
  }
  Object.defineProperty(navigator,'xr',{value:{isSessionSupported:async()=>true,requestSession:async()=>new Session()}})
}
