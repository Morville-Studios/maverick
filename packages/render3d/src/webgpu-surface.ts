import {WebGPURenderer,TSL,LinearSRGBColorSpace,PCFSoftShadowMap} from 'three/webgpu'
import type {WebGLRenderer} from 'three'
import {createSceneViewport,type Frame3D,type Status} from './index.js'
import {ViewportError} from './viewport-error.js'
import {acquireDevice} from './gpu-device.js'
import type {GraphicsOptions3D} from './graphics-session.js'

function check(frame:Frame3D){
  const layers=[...frame.overlays??[],...frame.screens??[]]
  if(frame.reflectionProbe || frame.reflectionProbes?.length || frame.live || frame.liveGroups?.length ||
    frame.actors?.some(a=>a.shader) || frame.nodes.some(({materialProgram:p})=>p?.enabled!==false&&(p?.layers.length||p?.lighting||p?.shader)) ||
    layers.some(p=>p.effects || p.items.some(i=>i.circle || i.polygon || i.dynamic || i.masks?.length)))
    throw Error('This frame requires WebGL2. Request the compatible graphics features before opening the session.')
}

export async function openGPU(canvas:HTMLCanvasElement,options:GraphicsOptions3D,signal?:AbortSignal){
  const {device}=await acquireDevice((options.requiredFeatures??[]) as readonly GPUFeatureName[],signal)
  let renderer:WebGPURenderer|undefined
  try{
    const gpu=renderer=new WebGPURenderer({canvas,device,alpha:true,antialias:true})
    // Match the existing framebuffer. Encode before blending transparent surfaces,
    // keeping intermediate texture targets linear.
    gpu.outputColorSpace=LinearSRGBColorSpace
    gpu.shadowMap.type=PCFSoftShadowMap
    const convert=gpu.library.fromMaterial.bind(gpu.library)
    gpu.library.fromMaterial=material=>{
      const node=convert(material)
      if(node && 'outputNode' in node && !gpu.getRenderTarget() && !node.outputNode)
        node.outputNode=TSL.vec4(TSL.sRGBTransferOETF(TSL.output.rgb),TSL.output.a)
      return node
    }
    await gpu.init()
    signal?.throwIfAborted()
    if(!('isWebGPUBackend' in gpu.backend))throw Error('Three.js could not initialize WebGPU')
    let lost=false,disposed=false,w=canvas.width,h=canvas.height
    gpu.onDeviceLost=()=>{lost=true}
    const ensureLive=()=>{if(disposed)throw new ViewportError('disposed')}
    const limit=device.limits.maxTextureDimension2D
    // Only the shared draw, sizing and target operations run on this bridge.
    // Never register it in the WebGL-only surface registry.
    const bridge=Object.assign(gpu,{capabilities:{maxTextureSize:limit}}) as unknown as WebGLRenderer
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
        try{release();cleanup?.()}finally{try{gpu.dispose()}finally{device.destroy()}}
      }
    }),{check(frame){
      check(frame)
      // The host may sample multiple absolute times within one browser frame.
      gpu._nodes?.nodeFrame.update()
    },compile:(scene,camera)=>gpu.compileAsync(scene,camera)})
    return {view,features:Array.from(device.features),maxTextureSize:limit}
  }catch(error){
    try{renderer?.dispose()}finally{device.destroy()}
    throw error
  }
}
