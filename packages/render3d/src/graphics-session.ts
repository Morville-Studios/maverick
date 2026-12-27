import {createViewport,type ActorRenderOptions3D,type Frame3D,type SamplingViewport3D} from './index.js'
import {forgetClips,rebindClips} from './clip-layers.js'
import type {AssetInfo} from './scene.js'
import {surfaces} from './passes.js'

export type Backend3D='auto'|'webgpu'|'webgl2'
export type GraphicsFeature3D='xr'|'cinematic'|'probes'|'shaderGraphs'|'liveSkins'|'screenEffects'|'batching'|'portrait'
export interface GraphicsOptions3D extends ActorRenderOptions3D {
  backend?:Backend3D
  storageKey?:string
  requires?:readonly GraphicsFeature3D[]
  requiredFeatures?:readonly string[]
}
export class GraphicsUnavailable3D extends Error {
  readonly fallback='webgl2'
}
const preferences=['auto','webgpu','webgl2']
const message=(e:unknown)=>e instanceof Error?e.message:String(e)
async function negotiate(doc:Document,requested:Backend3D,options:GraphicsOptions3D,signal?:AbortSignal){
  if(!preferences.includes(requested))throw RangeError('Invalid graphics backend')
  signal?.throwIfAborted()
  let reason:string|undefined
  if(requested!=='webgl2'){
    try{
      const needs=[...options.requires??[]]
      if(options.batchActorSkins||options.shareActorMaterials)needs.push('batching')
      if(options.studio)needs.push('cinematic')
      if(needs.length)throw Error('WebGL2 required for '+needs.join(', '))
      if(!globalThis.isSecureContext || !globalThis.navigator?.gpu)throw Error('WebGPU requires a secure context and available GPU')
      const {openGPU}=await import('./webgpu-surface.js')
      const canvas=doc.createElement('canvas')
      const {view,features,maxTextureSize}=await openGPU(canvas,options,signal)
      return {canvas,view,info:{requested,actual:'webgpu' as const,features,maxTextureSize,reason}}
    }catch(error){
      signal?.throwIfAborted()
      reason=message(error)
      if(requested==='webgpu')throw new GraphicsUnavailable3D(reason)
    }
  }
  const canvas=doc.createElement('canvas'),view=createViewport(canvas,options)
  const renderer=surfaces.get(view)!
  return {canvas,view,info:{requested,actual:'webgl2' as const,reason,
    features:renderer.getContext().getSupportedExtensions()??[],maxTextureSize:renderer.capabilities.maxTextureSize}}
}

/** Switch at a frame boundary. Keep game state and input listeners on the host.
 * Use session.loadGLB for automatic asset replay. Rebind view-specific tools after switching. */
export async function createGraphicsSession3D(host:HTMLElement,options:GraphicsOptions3D={},signal?:AbortSignal){
  const key=options.storageKey && 'maverick.backend.'+options.storageKey
  let initial=options.backend??'auto'
  if(key&&!options.backend)try{
    const value=host.ownerDocument.defaultView?.localStorage.getItem(key)
    if(value&&preferences.includes(value))initial=value as Backend3D
  }catch{}
  let current=await negotiate(host.ownerDocument,initial,options,signal)
  let disposed=false,revision=0,frame:Frame3D|undefined
  let size:[number,number,number]=[current.canvas.width,current.canvas.height,1]
  const assets=new Map<string,{bytes:ArrayBuffer,info:AssetInfo}>()
  const live=()=>{if(disposed)throw Error('Disposed graphics session')}
  try{signal?.throwIfAborted();host.appendChild(current.canvas)}
  catch(error){current.view.dispose();throw error}
  const snapshot=()=>({...current.info,features:current.info.features.slice()})
  async function change(backend:Backend3D,signal?:AbortSignal){
    // Keep the active view intact until the replacement is ready.
    live()
    const ticket=++revision
    const replay=new Map<AssetInfo,AssetInfo>()
    const next=await negotiate(host.ownerDocument,backend,options,signal)
    const check=()=>{
      signal?.throwIfAborted()
      if(ticket!==revision||disposed)throw new DOMException('Switch superseded','AbortError')
    }
    try{
      check()
      for(const [id,{info,bytes}] of assets){
        replay.set(info,await next.view.loadGLB(id,bytes.slice(0),signal))
        check()
      }
      next.view.resize(...size)
      if(frame)next.view.render(frame)
      check()
      current.canvas.replaceWith(next.canvas)
    }catch(error){next.view.dispose();throw error}
    const old=current
    current=next
    old.view.dispose()
    // The first view unregisters its clip data on disposal. Only publish
    // replacement bindings once the switch has committed.
    for(const [handle,info] of replay)rebindClips(handle,info)
    if(key)try{host.ownerDocument.defaultView?.localStorage.setItem(key,backend)}catch{}
    return snapshot()
  }
  return {
    get canvas(){return current.canvas},
    get view():SamplingViewport3D{return current.view},
    get info(){return snapshot()},
    /** Top-left RGBA8 in display space. Read immediately after render, before yielding. */
    capture(){
      live()
      const {canvas,view}=current
      if(view.status!=='ready'||!frame)throw Error('Render a frame before capture')
      const copy=canvas.ownerDocument.createElement('canvas')
      copy.width=canvas.width;copy.height=canvas.height
      const ctx=copy.getContext('2d',{willReadFrequently:true})
      if(!ctx)throw Error('Capture unavailable')
      ctx.drawImage(canvas,0,0)
      return ctx.getImageData(0,0,canvas.width,canvas.height)
    },
    get retainedBytes(){let n=0;for(const {bytes} of assets.values())n+=bytes.byteLength;return n},
    async loadGLB(id:string,data:ArrayBuffer,signal?:AbortSignal){
      live()
      const before=current,bytes=data.slice(0)
      const asset=await before.view.loadGLB(id,data,signal)
      if(disposed||current!==before)throw new DOMException('View changed','AbortError')
      ++revision
      assets.set(id,{bytes,info:asset})
      return asset
    },
    unloadGLB(id:string){
      live();++revision
      current.view.unloadGLB(id)
      const asset=assets.get(id)
      if(asset)forgetClips(asset.info)
      assets.delete(id);frame=undefined
    },
    resize(width:number,height:number,ratio=1){
      live();current.view.resize(width,height,ratio);size=[width,height,ratio]
    },
    render(input:Frame3D){
      live()
      const stats=current.view.render(input)
      if(stats.status==='ready')frame=input
      return stats
    },
    switchBackend:change,
    recover(signal?:AbortSignal){return change(current.info.requested,signal)},
    dispose(){
      if(disposed)return
      disposed=true
      ++revision
      for(const {info} of assets.values())forgetClips(info)
      assets.clear();frame=undefined
      current.canvas.remove();current.view.dispose()
    }
  }
}
