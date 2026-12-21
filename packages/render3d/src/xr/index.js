import {surfaces} from '../passes.js'
import {WebGLRenderTarget,PerspectiveCamera,Quaternion,OrthographicCamera,Mesh,MeshBasicMaterial,PlaneGeometry,Scene} from 'three'
import {WebXRController} from 'three/src/renderers/webxr/WebXRController.js'
export {attachXRInput} from './input.js'

// Use the core WebXR layer even when the browser advertises projection layers.
// One projection per eye, one world update per XRFrame. The browser owns the framebuffer.
export function createHeadset(viewport,rig,beforeDraw){
  const renderer=surfaces.get(viewport)
  if(!renderer)throw Error('Expected a live Maverick viewport')
  if(renderer.present)throw Error('Surface occupied')
  let disposed=false
  const gl=renderer.getContext()
  const eye=new PerspectiveCamera()
  rig.add(eye)
  const slots=[new WebXRController(),new WebXRController()]
  const sources=new Map(), head={quaternion:new Quaternion()}
  let target,layer,views,events,pass
  // Keep the browser's XR layer at its default size. Scale only the scene
  // and present each eye into its full, browser-supplied viewport.
  function scaledPass(scale){
    const samples=scale>=1?Math.min(renderer.capabilities.maxSamples,scale>1?2:4):0
    const buffer=new WebGLRenderTarget(1,1,{
      samples,resolveDepthBuffer:false,colorSpace:renderer.outputColorSpace
    })
    const camera=new OrthographicCamera(-1,1,1,-1,0,1)
    const scene=new Scene()
    const quad=new Mesh(new PlaneGeometry(2,2),new MeshBasicMaterial({
      map:buffer.texture,depthTest:false,depthWrite:false,toneMapped:false
    }))
    quad.frustumCulled=false
    scene.add(quad)
    return {
      draw(render,v){
        buffer.setSize(Math.max(1,Math.round(v.width*scale)),Math.max(1,Math.round(v.height*scale)))
        renderer.setRenderTarget(buffer)
        render(eye)
        renderer.setRenderTarget(target)
        render(camera,scene)
      },
      dispose(){
        buffer.dispose()
        quad.material.dispose()
        quad.geometry.dispose()
      }
    }
  }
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
  renderer.present=(scene,camera,draw)=>{
    const restore=beforeDraw?.(scene,camera)
    try{
      if(layer && views?.length)headset.draw(draw)
      else draw(camera)
    }finally{restore?.()}
  }
  renderer.releaseBank=dispose=>{
    if(dispose)headset.dispose()
    else if(viewport.status==='lost')headset.stop()
  }
  const headset={
    getController:i=>slots[i].getTargetRaySpace(),
    getHand:i=>slots[i].getHandSpace(),
    getCamera:()=>head,
    start(session,scale,space,direct){
      if(disposed||layer)throw Error('Headset unavailable')
      layer=new XRWebGLLayer(session,gl,{alpha:false,depth:true,antialias:false,framebufferScaleFactor:1})
      const {framebufferWidth:w,framebufferHeight:h}=layer
      if(!w||!h)throw Error('Empty headset framebuffer')
      session.updateRenderState({baseLayer:layer,depthNear:.04,depthFar:80})
      target=new WebGLRenderTarget(w,h,{colorSpace:renderer.outputColorSpace})
      target.isXRRenderTarget=true
      target.scissorTest=true
      if(!direct)pass=scaledPass(scale)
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
          eye.matrix.fromArray(view.transform.matrix)
          eye.matrix.decompose(eye.position,eye.quaternion,eye.scale)
          eye.projectionMatrix.fromArray(view.projectionMatrix)
          eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
          if(pass)pass.draw(render,v)
          else{renderer.setRenderTarget(target);render(eye)}
        }
      }finally{renderer.setRenderTarget(null)}
    },
    dispose(){
      if(disposed)return
      disposed=true
      delete renderer.present
      delete renderer.releaseBank
      rig.remove(eye)
      headset.stop()
    },
    stop(){
      events?.abort()
      pass?.dispose()
      pass=undefined
      for(const source of sources.keys())disconnect(source)
      if(target){
        renderer.setRenderTargetFramebuffer(target,null)
        target.dispose()
      }
      target=layer=views=events=null
    }
  }
  return headset
}
