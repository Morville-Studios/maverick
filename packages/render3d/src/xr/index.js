import {FXAAShader} from 'three/addons/shaders/FXAAShader.js'
import {createCelPass} from '../cinematic/views.js'
import {createOptics} from '../cinematic/optics.js'
import {ShaderMaterial,UniformsUtils,Vector3} from 'three'
import {surfaces} from '../passes.js'
import {inspectSession,hasStereoPair} from './diagnostics.js'
import {drawStereo} from './stereo.js'
import {WebGLRenderTarget,PerspectiveCamera,Quaternion,OrthographicCamera,Mesh,MeshBasicMaterial,PlaneGeometry,Scene} from 'three'
import {WebXRController} from 'three/src/renderers/webxr/WebXRController.js'
export {pickScene3D} from './pick.js'
export {attachXRInput} from './input.js'
export {testHeadset3D} from './device-test.js'
export {supportsVR3D,startXRSession3D} from './session.js'

// Use the core WebXR layer even when the browser advertises projection layers.
// One projection per eye, one world update per XRFrame. The browser owns the framebuffer.
export function createHeadset(viewport,rig,beforeDraw){
  const renderer=surfaces.get(viewport)
  if(!renderer)throw Error('Expected a live Maverick viewport')
  if(renderer.present)throw Error('Surface occupied')
  let disposed=false
  const gl=renderer.getContext()
  const eye=new PerspectiveCamera()
  eye.near=.04;eye.far=80
  rig.add(eye)
  const slots=[new WebXRController(),new WebXRController()]
  const sources=new Map(), head={quaternion:new Quaternion(),height:1.55,x:0,z:0}
  let sessionInfo,stereoDrawn=false
  let target,layer,views,events,pass,cel,optics
  const eyes=[]
  let look='realistic',quality
  function paint(scene,render,w,h){
    if(look==='cel')return (cel??=createCelPass(viewport.authoredCel)).draw(scene,eye,render)
    if(look==='anime')return (optics??=createOptics(renderer)).apply(scene,eye,{look,lights:[]},w,h,()=>render(eye),render)
    return render(eye)
  }
  // Keep the browser's XR layer at its default size. Scale only the scene
  // and present each eye into its full, browser-supplied viewport.
  function scaledPass(scale){
    // Avoid a large multisampled color/depth allocation on mobile GPUs.
    // Full and Sharp antialias in the existing eye presentation pass.
    const aa=scale>=1
    const buffer=new WebGLRenderTarget(1,1,{
      samples:0,resolveDepthBuffer:false,colorSpace:renderer.outputColorSpace
    })
    const camera=new OrthographicCamera(-1,1,1,-1,0,1)
    const scene=new Scene()
    const uniforms=UniformsUtils.clone(FXAAShader.uniforms)
    uniforms.tDiffuse.value=buffer.texture
    const quad=new Mesh(new PlaneGeometry(2,2),aa?new ShaderMaterial({
      uniforms,vertexShader:FXAAShader.vertexShader,
      fragmentShader:FXAAShader.fragmentShader.replace(/}\s*$/, '\n#include <colorspace_fragment>\n}'),
      depthTest:false,depthWrite:false,toneMapped:false
    }):new MeshBasicMaterial({
      map:buffer.texture,depthTest:false,depthWrite:false,toneMapped:false
    }))
    quad.frustumCulled=false
    scene.add(quad)
    return {
      draw(world,render,v){
        buffer.setSize(Math.max(1,Math.round(v.width*scale)),Math.max(1,Math.round(v.height*scale)))
        uniforms.resolution.value.set(1/buffer.width,1/buffer.height)
        renderer.setRenderTarget(buffer)
        paint(world,render,buffer.width,buffer.height)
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
  const forward=new Vector3(0,0,-1),direction=new Vector3()
  function track(slot,source,frame,space){
    slot.update(source,frame,space)
    if(!source.hand)return
    const hand=slot.getHandSpace(),ray=slot.getTargetRaySpace()
    const tip=hand.joints['index-finger-tip'],base=hand.joints['index-finger-metacarpal']??hand.joints.wrist
    if(!hand.visible||!tip?.visible||!hand.joints['thumb-tip']?.visible){
      hand.inputState.pinching=false
      ray.visible=false
      return
    }
    if(ray.visible||!base?.visible)return
    // Some browsers supply joints without a target ray. Aim along the index finger.
    direction.subVectors(tip.position,base.position)
    if(direction.lengthSq()<1e-6)return
    ray.position.copy(tip.position)
    ray.quaternion.setFromUnitVectors(forward,direction.normalize())
    ray.updateMatrix()
    ray.visible=true
  }
  function disconnect(source){
    sources.get(source)?.disconnect(source)
    sources.delete(source)
  }
  function sync(session){
    const inputs=Array.from(session.inputSources)
    for(const source of sources.keys())if(!inputs.includes(source))disconnect(source)
    for(const source of inputs){
      if(sources.has(source)||(!source.hand&&source.targetRayMode!=='tracked-pointer'))continue
      const slot=slots.find(s=>![...sources.values()].includes(s))
      if(slot){sources.set(source,slot);slot.connect(source)}
    }
  }
  renderer.present=(scene,camera,draw)=>{
    const restore=beforeDraw?.(scene,camera)
    try{
      if(layer && views?.length)headset.draw(draw,scene)
      else draw(camera)
    }finally{restore?.()}
  }
  renderer.releaseBank=dispose=>{
    if(dispose)headset.dispose()
    else if(viewport.status==='lost')headset.stop()
  }
  const headset={
    getController:i=>slots[i].getTargetRaySpace(),
    getGrip:i=>slots[i].getGripSpace(),
    get views(){return views??[]},
    get capabilities(){
      return sessionInfo&&{...sessionInfo,frameRatesHz:sessionInfo.frameRatesHz?.slice()??null}
    },
    get stereoDrawn(){return stereoDrawn},
    get eyes(){return eyes.map(v=>({...v}))},
    get quality(){return quality&&{...quality}},
    setLook(value){
      if(!['realistic','cel','anime'].includes(value))throw RangeError('Invalid headset look')
      look=value
    },
    setQuality(scale,direct=false){
      if(!layer)throw Error('Headset inactive')
      if(!Number.isFinite(scale)||scale<=0||scale>2)throw RangeError('Invalid headset scale')
      const next=direct?null:scaledPass(scale)
      pass?.dispose()
      pass=next
      quality={scale:direct?1:scale,direct,samples:0,antialias:!direct&&scale>=1?'fxaa':'none',
        width:layer.framebufferWidth,height:layer.framebufferHeight}
    },
    getHand:i=>slots[i].getHandSpace(),
    getCamera:()=>head,
    start(session,scale,space,direct){
      if(disposed||layer)throw Error('Headset unavailable')
      layer=new XRWebGLLayer(session,gl,{alpha:false,depth:true,antialias:false,framebufferScaleFactor:1})
      const {framebufferWidth:w,framebufferHeight:h}=layer
      if(!w||!h)throw Error('Empty headset framebuffer')
      sessionInfo=inspectSession(session,gl,layer)
      session.updateRenderState({baseLayer:layer,depthNear:.04,depthFar:80})
      target=new WebGLRenderTarget(w,h,{colorSpace:renderer.outputColorSpace})
      target.isXRRenderTarget=true
      target.scissorTest=true
      headset.setQuality(scale,direct)
      events=new AbortController()
      const options={signal:events.signal}
      session.addEventListener('inputsourceschange',()=>sync(session),options)
      sync(session)
      for(const type of ['selectstart','selectend','squeezestart','squeezeend']){
        session.addEventListener(type,e=>{
          const slot=sources.get(e.inputSource)
          if(!slot)return
          track(slot,e.inputSource,e.frame,space)
          slot.dispatchEvent({type,data:e.inputSource})
        },options)
      }
      return [w,h]
    },
    prepare(frame,space){
      stereoDrawn=false
      const pose=frame.getViewerPose(space)
      views=pose?.views
      if(!views?.length)return false
      const {x,y,z,w}=pose.transform.orientation
      head.quaternion.set(x,y,z,w)
      head.height=pose.transform.position?.y??1.55
      head.x=pose.transform.position?.x??0
      head.z=pose.transform.position?.z??0
      for(const [source,slot] of sources)track(slot,source,frame,space)
      return true
    },
    draw(render,scene){
      if(!layer.framebuffer)throw Error('No headset framebuffer')
      renderer.setRenderTargetFramebuffer(target,layer.framebuffer)
      try{
        eyes.length=views.length
        drawStereo(renderer,views,(view,index)=>{
          const v=layer.getViewport(view)
          if(!v?.width||!v.height)throw Error('No headset viewport')
          const dims=eyes[index]??={}
          dims.eye=view.eye
          dims.width=v.width
          dims.height=v.height
          dims.renderWidth=Math.max(1,Math.round(v.width*quality.scale))
          dims.renderHeight=Math.max(1,Math.round(v.height*quality.scale))
          target.viewport.set(v.x,v.y,v.width,v.height)
          target.scissor.copy(target.viewport)
          eye.matrix.fromArray(view.transform.matrix)
          eye.matrix.decompose(eye.position,eye.quaternion,eye.scale)
          eye.projectionMatrix.fromArray(view.projectionMatrix)
          eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
          if(pass)pass.draw(scene,render,v)
          else{renderer.setRenderTarget(target);paint(scene,render,v.width,v.height)}
        })
        stereoDrawn=hasStereoPair(eyes)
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
      sessionInfo=undefined
      stereoDrawn=false
      eyes.length=0
      pass=quality=undefined
      cel?.dispose();optics?.dispose()
      cel=optics=undefined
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
