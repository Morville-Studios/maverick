export interface DeviceObservations3D {
  /** Browser hints only. No adapter names, identifiers or memory estimates. */
  logicalProcessors?:number
  webgl2?:boolean
  webgpu?:boolean
  workers?:boolean
  simd?:boolean
  compression?:readonly string[]
  /** Host measurement outside the graded loop. Include the measured operation. */
  asset?:{operation:string;ms:number}
}

/** Call on player request outside the probe loop. Never stored or transmitted. */
export async function inspectDevice3D():Promise<DeviceObservations3D>{
  const result:DeviceObservations3D={}
  if(!globalThis.document)return result
  const count=globalThis.navigator?.hardwareConcurrency
  if(Number.isSafeInteger(count)&&count>0)result.logicalProcessors=count
  result.workers=typeof Worker==='function'
  // Validate a module that drops one v128.const. No execution or timing.
  result.simd=typeof WebAssembly==='object'&&WebAssembly.validate(Uint8Array.from([
    0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,23,1,21,0,253,12,...Array(16).fill(0),26,11]))
  const formats=new Set<string>()
  try{
    const gl=document.createElement('canvas').getContext('webgl2')
    result.webgl2=!!gl
    if(gl){
      try{
        for(const [extension,name] of [['WEBGL_compressed_texture_astc','ASTC'],
          ['WEBGL_compressed_texture_etc','ETC2'],['WEBGL_compressed_texture_s3tc','BC']])
          if(gl.getExtension(extension))formats.add(name)
      }finally{gl.getExtension('WEBGL_lose_context')?.loseContext()}
    }
  }catch{result.webgl2=undefined}
  try{
    const adapter=await globalThis.navigator?.gpu?.requestAdapter()
    result.webgpu=!!adapter
    if(adapter)for(const name of ['astc','etc2','bc'] as const)
      if(adapter.features.has(`texture-compression-${name}`))formats.add(name.toUpperCase())
  }catch{result.webgpu=undefined}
  result.compression=[...formats]
  return result
}
