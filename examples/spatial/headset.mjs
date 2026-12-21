// Injected by the browser test only. Two views share a real WebGL2 color/depth target.
export function emulateHeadset(){
  const result=window.stereo={frames:0}
  const views=[-.032,.032].map((x,i)=>({
    eye:i?'right':'left',
    projectionMatrix:[1,0,0,0,0,1,0,0,0,0,-1.002,-1,0,0,-.2,0],
    transform:{matrix:[1,0,0,0,0,1,0,0,0,0,1,0,x,1.62,0,1]}
  }))
  let gl,layer
  delete window.XRWebGLBinding
  WebGL2RenderingContext.prototype.makeXRCompatible=async()=>{}
  const storage=WebGL2RenderingContext.prototype.renderbufferStorageMultisample
  WebGL2RenderingContext.prototype.renderbufferStorageMultisample=function(type,samples,...args){
    result.samples=Math.max(result.samples||0,samples)
    return storage.call(this,type,samples,...args)
  }
  const viewport=WebGL2RenderingContext.prototype.viewport
  WebGL2RenderingContext.prototype.viewport=function(x,y,w,h){
    if(result.widths && !result.widths.includes(w))result.widths.push(w)
    return viewport.call(this,x,y,w,h)
  }
  window.XRWebGLLayer=class {
    constructor(session,context,options){
      if(options.framebufferScaleFactor!==1)throw Error('Unsupported XR layer scale')
      result.samples=0
      result.frames=0
      result.widths=[]
      delete result.eyes
      layer=this;gl=context
      this.framebufferWidth=512;this.framebufferHeight=256
      this.framebuffer=gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.framebuffer)
      for(const [type,attachment] of [[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT16,gl.DEPTH_ATTACHMENT]]){
        const buffer=gl.createRenderbuffer()
        gl.bindRenderbuffer(gl.RENDERBUFFER,buffer)
        gl.renderbufferStorage(gl.RENDERBUFFER,type,512,256)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,buffer)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    getViewport(view){return {x:view.eye==='left'?0:256,y:0,width:256,height:256}}
  }
  class Session extends EventTarget{
    inputSources=['left','right'].map(handedness=>({handedness,targetRayMode:'tracked-pointer',targetRaySpace:{}}))
    renderState={}
    visibilityState='visible'
    environmentBlendMode='opaque'
    updateRenderState(state){Object.assign(this.renderState,state)}
    async requestReferenceSpace(){return {}}
    cancelAnimationFrame(id){cancelAnimationFrame(id)}
    requestAnimationFrame(callback){
      if(result.stall)return 0
      return requestAnimationFrame(ms=>{
        if(this.ended)return
        result.frames++
        callback(ms,{session:this,getPose:()=>views[0],getViewerPose:()=>result.frames===1?null:{views,transform:{orientation:{x:0,y:0,z:0,w:1}}}})
        if(result.frames!==3)return
        gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer)
        result.eyes=views.map(v=>{
          const data=new Uint8Array(256*256*4)
          gl.readPixels(layer.getViewport(v).x,0,256,256,gl.RGBA,gl.UNSIGNED_BYTE,data)
          return new Set(new Uint32Array(data.buffer)).size
        })
        result.error=gl.getError()
      })
    }
    async end(){this.ended=true;this.dispatchEvent(new Event('end'))}
  }
  Object.defineProperty(navigator,'xr',{value:{isSessionSupported:async()=>true,requestSession:async()=>new Session()}})
}
