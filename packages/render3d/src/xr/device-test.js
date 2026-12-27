import {Group} from 'three'
import {createViewport} from '../index.js'
import {measureDevice} from '../device-benchmark.js'
import {createHeadset} from './index.js'

/** Start from a user gesture. Never substitute a desktop frame or a guessed cadence. */
export async function testHeadset3D(options={}){
  const {signal}=options
  signal?.throwIfAborted()
  if(!navigator.xr)throw Error('Immersive VR unavailable')
  const session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']})
  const controller=new AbortController()
  let view,headset,ended=false
  const cancel=()=>controller.abort()
  const end=()=>{ended=true;cancel()}
  const visibility=()=>{if(session.visibilityState!=='visible')cancel()}
  const timeout=setTimeout(cancel,15000)
  const stop=controller.signal
  const interrupted=new Promise((_,reject)=>stop.addEventListener('abort',()=>reject(stop.reason),{once:true}))
  try{
    signal?.addEventListener('abort',cancel,{once:true})
    session.addEventListener('end',end)
    session.addEventListener('visibilitychange',visibility)
    session.addEventListener('select',cancel)
    signal?.throwIfAborted()
    const hz=session.frameRate
    if(!Number.isFinite(hz)||hz<=0)throw Error('Headset refresh rate unavailable')
    const canvas=document.createElement('canvas')
    const gl=canvas.getContext('webgl2',{xrCompatible:true,alpha:false,antialias:false})
    if(!gl)throw Error('WebGL2 unavailable')
    if(!gl.getContextAttributes()?.xrCompatible)await Promise.race([gl.makeXRCompatible(),interrupted])
    const space=await Promise.race([session.requestReferenceSpace('local-floor'),interrupted])
    stop.throwIfAborted()
    clearTimeout(timeout)
    view=createViewport(canvas)
    const rig=new Group()
    rig.updateMatrixWorld()
    headset=createHeadset(view,rig)
    const [width,height]=headset.start(session,1,space,true)
    return await measureDevice(view,{mode:'vr',backend:'webgl2',width,height,hz},{
      request:fn=>session.requestAnimationFrame(fn),
      cancel:id=>session.cancelAnimationFrame(id),
      ready(frame){
        if(session.frameRate!==hz||session.visibilityState!=='visible')throw Error('Headset settings changed')
        if(!headset.prepare(frame,space))return false
        if(headset.views.length!==2)throw Error('Expected two tracked views')
        return true
      }
    },{...options,signal:stop})
  }finally{
    clearTimeout(timeout)
    signal?.removeEventListener('abort',cancel)
    session.removeEventListener('end',end)
    session.removeEventListener('visibilitychange',visibility)
    session.removeEventListener('select',cancel)
    headset?.dispose()
    view?.dispose()
    if(!ended)await session.end()
  }
}
