import {REVISION} from 'three'
import {GpuTiming} from '../gpu-timing.js'
import {rendererVersion3D} from './version.js'

export function cameraDiagnostics(renderer){
  const timer=new GpuTiming(renderer.getContext()),samples=[]
  let sequence=0
  function measure(panel,feed,pass,draw){
    const {info}=renderer,query=timer.begin()
    const calls=info.render.calls,triangles=info.render.triangles
    const start=performance.now()
    let sample
    try{
      draw()
      sample={sequence:++sequence,panel,feed,pass,submitMs:performance.now()-start,gpuMs:null,
        presentationMs:null,draws:info.render.calls-calls,triangles:info.render.triangles-triangles}
      samples.push(sample)
      if(samples.length>120)samples.shift()
    }finally{timer.end(query,sample)}
  }
  function read(hdr,feeds){
    timer.poll()
    const info=renderer.info
    const fallbacks=[]
    if(!hdr)fallbacks.push('rgba8')
    if(!timer.supported)fallbacks.push('gpu-timer-unavailable')
    return {version:rendererVersion3D,threeRevision:REVISION,backend:'webgl2',hdr,gpuTimer:timer.supported,
      maxTextureSize:renderer.capabilities.maxTextureSize,feedPixels:feeds?.pixels??0,
      textures:info.memory.textures,geometries:info.memory.geometries,programs:info.programs?.length??0,
      fallbacks,samples:samples.map(s=>({...s}))}
  }
  return {measure,read,dispose(){timer.dispose();samples.length=0}}
}
