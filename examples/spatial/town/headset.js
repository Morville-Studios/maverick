import {WebGLRenderTarget,PerspectiveCamera,Quaternion} from 'three'
import {WebXRController} from 'three/src/renderers/webxr/WebXRController.js'

// Use the core WebXR layer even when the browser advertises projection layers.
// One projection per eye, one world update per XRFrame. The browser owns the framebuffer.
export function headset(renderer,rig){
  const gl=renderer.getContext()
  const eye=new PerspectiveCamera()
  rig.add(eye)
  const slots=[new WebXRController(),new WebXRController()]
  const sources=new Map(), head={quaternion:new Quaternion()}
  let target,layer,views,events
  function disconnect(source){
    sources.get(source)?.disconnect(source)
    sources.delete(source)
  }
  function sync(session){
    const inputs=Array.from(session.inputSources)
    for(const source of sources.keys())if(!inputs.includes(source))disconnect(source)
    for(const source of inputs){
      if(sources.has(source)||source.targetRayMode!=='tracked-pointer')continue
      const slot=slots.find(s=>![...sources.values()].includes(s))
      if(slot){sources.set(source,slot);slot.connect(source)}
    }
  }
  return {
    getController:i=>slots[i].getTargetRaySpace(),
    getHand:i=>slots[i].getHandSpace(),
    getCamera:()=>head,
    start(session,scale,space){
      layer=new XRWebGLLayer(session,gl,{alpha:false,depth:true,antialias:false,framebufferScaleFactor:scale})
      const {framebufferWidth:w,framebufferHeight:h}=layer
      if(!w||!h)throw Error('Empty headset framebuffer')
      session.updateRenderState({baseLayer:layer,depthNear:.04,depthFar:80})
      target=new WebGLRenderTarget(w,h,{colorSpace:renderer.outputColorSpace})
      target.isXRRenderTarget=true
      target.scissorTest=true
      events=new AbortController()
      const options={signal:events.signal}
      session.addEventListener('inputsourceschange',()=>sync(session),options)
      sync(session)
      for(const type of ['selectstart','selectend','squeezestart','squeezeend']){
        session.addEventListener(type,e=>{
          const slot=sources.get(e.inputSource)
          if(!slot)return
          slot.update(e.inputSource,e.frame,space)
          slot.dispatchEvent({type,data:e.inputSource})
        },options)
      }
      return [w,h]
    },
    prepare(frame,space){
      const pose=frame.getViewerPose(space)
      views=pose?.views
      if(!views?.length)return false
      const {x,y,z,w}=pose.transform.orientation
      head.quaternion.set(x,y,z,w)
      for(const [source,slot] of sources)slot.update(source,frame,space)
      return true
    },
    draw(render){
      if(!layer.framebuffer)throw Error('No headset framebuffer')
      renderer.setRenderTargetFramebuffer(target,layer.framebuffer)
      try{
        for(const view of views){
          const v=layer.getViewport(view)
          if(!v?.width||!v.height)throw Error('No headset viewport')
          target.viewport.set(v.x,v.y,v.width,v.height)
          target.scissor.copy(target.viewport)
          renderer.setRenderTarget(target)
          eye.matrix.fromArray(view.transform.matrix)
          eye.matrix.decompose(eye.position,eye.quaternion,eye.scale)
          eye.projectionMatrix.fromArray(view.projectionMatrix)
          eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
          render(eye)
        }
      }finally{renderer.setRenderTarget(null)}
    },
    stop(){
      events?.abort()
      for(const source of sources.keys())disconnect(source)
      if(target){
        renderer.setRenderTargetFramebuffer(target,null)
        target.dispose()
      }
      target=layer=views=events=null
    }
  }
}
