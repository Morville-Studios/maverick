import {WebGPURenderer,TSL,LinearSRGBColorSpace,PCFSoftShadowMap,MeshPhysicalNodeMaterial} from 'three/webgpu'
import type {WebGLRenderer,MeshPhysicalMaterial} from 'three'
import {createSceneViewport,type Frame3D,type Status} from './index.js'
import {ViewportError} from './viewport-error.js'
import {acquireDevice} from './gpu-device.js'
import {attachDeviceClock} from './device-timestamps.js'
import {webgpuPresentation} from './webgpu-presentation.js'
import {readGPUDisplay} from './display-read.js'
import type {GraphicsOptions3D} from './graphics-session.js'

// The screen already contains encoded RGB. For optically clear, thin covers,
// use Three's bicubic reconstruction at the original resolution before
// decoding. Coarser mips mix bright surfaces into very small dark features.
function clearCover(node:MeshPhysicalNodeMaterial,source:MeshPhysicalMaterial){
  if(!source.transparent||!(source.transmission>0)||source.roughness>.0525||
    source.roughnessMap||source.dispersion||Number.isFinite(source.attenuationDistance)||
    source.thicknessMap||source.thickness>.01)return
  const {vec2,vec3,vec4,refract,positionWorld,normalWorld,cameraPosition,modelWorldMatrix,
    cameraProjectionMatrix,cameraViewMatrix,materialIOR,materialThickness,viewportTexture,
    sRGBTransferEOTF,diffuseColor,materialTransmission}=TSL
  const incident=positionWorld.sub(cameraPosition).normalize()
  const ray=refract(incident,normalWorld.normalize(),materialIOR.reciprocal()).normalize()
  const scale=vec3(modelWorldMatrix.element(TSL.uint(0)).xyz.length(),modelWorldMatrix.element(TSL.uint(1)).xyz.length(),
    modelWorldMatrix.element(TSL.uint(2)).xyz.length())
  const exit=positionWorld.add(ray.mul(scale).mul(materialThickness))
  const clip=cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(exit,1)))
  const uv=clip.xy.div(clip.w).mul(vec2(.5,-.5)).add(.5)
  // Change only Three's converted node. Preserve the GLB and specular response.
  node.transmission=0
  node.backdropNode=sRGBTransferEOTF(TSL.textureBicubicLevel(viewportTexture(uv),TSL.float(0)).rgb).mul(diffuseColor.rgb)
  node.backdropAlphaNode=materialTransmission
}

function check(frame:Frame3D){
  const layers=[...frame.overlays??[],...frame.screens??[]]
  if(frame.reflectionProbe || frame.reflectionProbes?.length || frame.live || frame.liveGroups?.length ||
    frame.actors?.some(a=>a.shader||a.portrait) || frame.nodes.some(({materialProgram:p})=>p?.enabled!==false&&(p?.layers.length||p?.lighting||p?.shader)) ||
    layers.some(p=>p.effects || p.items.some(i=>i.circle || i.polygon || i.dynamic || i.masks?.length ||
      i.box || i.adjust || i.gradient || (i.image&&'kind' in i.image&&i.image.kind==='gpu-image'))))
    throw Error('This frame requires WebGL2. Request the compatible graphics features before opening the session.')
}

export async function openGPU(canvas:HTMLCanvasElement,options:GraphicsOptions3D,signal?:AbortSignal){
  const {device}=await acquireDevice((options.requiredFeatures??[]) as readonly GPUFeatureName[],signal)
  let renderer:WebGPURenderer|undefined
  try{
    const context=canvas.getContext('webgpu')
    if(!context)throw Error('WebGPU canvas unavailable')
    const gpu=renderer=new WebGPURenderer({canvas,context,device,alpha:true,antialias:true})
    // Match the existing framebuffer. Encode before blending transparent surfaces,
    // keeping intermediate texture targets linear.
    gpu.outputColorSpace=LinearSRGBColorSpace
    gpu.shadowMap.type=PCFSoftShadowMap
    // WebGL2 submits transmission before ordinary alpha surfaces. Three's
    // WebGPU path puts both into one list. Keep painter order within each.
    gpu.setTransparentSort((a,b)=>{
      const first=(a.material as MeshPhysicalMaterial).transmission>0
      const second=(b.material as MeshPhysicalMaterial).transmission>0
      return Number(second)-Number(first) || a.groupOrder! - b.groupOrder! ||
        a.renderOrder! - b.renderOrder! || b.z! - a.z! || a.id! - b.id!
    })
    await gpu.init()
    signal?.throwIfAborted()
    if(!('isWebGPUBackend' in gpu.backend))throw Error('Three.js could not initialize WebGPU')
    const screen=webgpuPresentation(gpu)
    const convert=gpu.library.fromMaterial.bind(gpu.library)
    gpu.library.fromMaterial=material=>{
      const node=convert(material)
      if(node&&'isNodeMaterial' in node&&node!==material)screen.normal(node,material as MeshPhysicalMaterial)
      if(node instanceof MeshPhysicalNodeMaterial&&!gpu.getRenderTarget())
        clearCover(node,material as MeshPhysicalMaterial)
      if(node && node!==material && 'outputNode' in node && !gpu.getRenderTarget() && !node.outputNode)
        node.outputNode=TSL.vec4(TSL.sRGBTransferOETF(TSL.output.rgb),TSL.output.a)
      return node
    }
    let lost=false,disposed=false,w=canvas.width,h=canvas.height
    gpu.onDeviceLost=()=>{lost=true}
    const ensureLive=()=>{if(disposed)throw new ViewportError('disposed')}
    const limit=device.limits.maxTextureDimension2D
    // Only the shared draw, sizing and target operations run on this bridge.
    // Never register it in the WebGL-only surface registry.
    const bridge=Object.assign(gpu,{capabilities:{maxTextureSize:limit},present:screen.present}) as unknown as WebGLRenderer
    const view=createSceneViewport(canvas,options,(_canvas,_retain,release)=>({
      renderer:bridge,ensureLive,
      get lost(){return lost},get disposed(){return disposed},get aspect(){return w/h},
      status:():Status=>disposed?'disposed':lost?'lost':w&&h?'ready':'suspended',
      resize(width,height,ratio=1){
        ensureLive()
        if(![width,height,ratio].every(Number.isFinite)||width<0||height<0||ratio<=0)throw RangeError('Invalid size')
        const x=Math.floor(width*ratio),y=Math.floor(height*ratio)
        if(x>limit||y>limit)throw RangeError('Size exceeds texture limit')
        if(w===x&&h===y)return
        if(x&&y&&!lost)gpu.setSize(x,y,false)
        w=x;h=y
        return true
      },
      dispose(cleanup){
        if(disposed)return
        disposed=true
        try{release();cleanup?.()}finally{try{screen.dispose();gpu.dispose()}finally{device.destroy()}}
      }
    }),{check(frame){
      check(frame)
      // The host may sample multiple absolute times within one browser frame.
      gpu._nodes?.nodeFrame.update()
    },compile:screen.compile})
    attachDeviceClock(view,device,gpu.backend)
    return {view,features:Array.from(device.features),maxTextureSize:limit,capture:()=>readGPUDisplay(device,context)}
  }catch(error){
    try{renderer?.dispose()}finally{device.destroy()}
    throw error
  }
}
