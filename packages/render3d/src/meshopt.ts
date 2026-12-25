import {align,encodeContainer} from './glb-container.js'
import {preflight,readGLBContainer} from './preflight.js'

const key='EXT_meshopt_compression'
type Encoded={buffer:number;byteOffset?:number;byteLength:number;count:number;byteStride:number;mode:string;filter?:string}


/** Decode embedded EXT_meshopt_compression views before ordinary validated GLB loading.
 * Never fetch URIs or silently report uncompressed fallback bytes as a decode. */
export async function decodeMeshoptGLB3D(bytes:ArrayBuffer,{signal,maxBytes=128*1024*1024}:{
  signal?:AbortSignal;maxBytes?:number
}={}):Promise<ArrayBuffer>{
  signal?.throwIfAborted()
  const {doc,bin}=readGLBContainer(bytes)
  const buffer=doc.buffers?.[0]
  if(!Number.isSafeInteger(maxBytes)||maxBytes<1||!buffer||!Number.isSafeInteger(buffer.byteLength)||
    Math.ceil(buffer.byteLength/4)*4!==bytes.byteLength-bin||doc.buffers.some(b=>b.uri!==undefined)||
    doc.extensionsRequired?.some(name=>name!==key))throw Error('Unsupported meshopt container')
  const parts:Uint8Array[]=[]
  let size=0,decoded=0
  for(const view of doc.bufferViews){
    signal?.throwIfAborted()
    const extensions=(view as typeof view & {extensions?:Record<string,Encoded>}).extensions
    const ext=extensions?.[key]
    const source=ext??view,offset=source.byteOffset??0,n=source.byteLength
    if(![offset,n,view.byteLength].every(Number.isSafeInteger)||offset<0||n<1||view.byteLength<1||
      source.buffer!==0||offset+n>buffer.byteLength)throw RangeError('Invalid meshopt input range')
    const start=size
    size+=align(view.byteLength)
    if(size>maxBytes)throw RangeError('Meshopt output exceeds budget')
    const input=new Uint8Array(bytes,bin+offset,n)
    if(ext){
      const {count,byteStride:stride,mode,filter='NONE'}=ext
      if(![stride,count].every(Number.isSafeInteger)||count<1||stride<1||count*stride!==view.byteLength||
        (view.byteStride!==undefined&&view.byteStride!==stride)||
        (mode==='ATTRIBUTES'?stride%4!==0||stride>256:
          !['TRIANGLES','INDICES'].includes(mode)||![2,4].includes(stride)||mode==='TRIANGLES'&&count%3!==0||filter!=='NONE')||
        !['NONE','OCTAHEDRAL','QUATERNION','EXPONENTIAL'].includes(filter)||
        filter==='OCTAHEDRAL'&&![4,8].includes(stride)||filter==='QUATERNION'&&stride!==8)
        throw Error('Invalid meshopt view layout')
      const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js')
      if(!MeshoptDecoder.supported)throw Error('Meshopt decoder unavailable')
      await MeshoptDecoder.ready
      signal?.throwIfAborted()
      const output=new Uint8Array(view.byteLength)
      MeshoptDecoder.decodeGltfBuffer(output,count,stride,input,mode,filter)
      parts.push(output)
      delete extensions![key]
      decoded++
    }else parts.push(input)
    view.buffer=0
    view.byteOffset=start
  }
  if(!decoded)throw Error('No meshopt views')
  doc.buffers=[{byteLength:size}]
  doc.extensionsUsed=doc.extensionsUsed?.filter(name=>name!==key)
  doc.extensionsRequired=doc.extensionsRequired?.filter(name=>name!==key)
  return encodeContainer(doc,size,parts.map((bytes,i)=>({offset:doc.bufferViews[i].byteOffset!,bytes})))
}

/** Resolve one stable model ID. Only missing codec support selects the ordinary file.
 * Invalid assets, over-budget loads and cancellation propagate to the caller. */
export async function resolveGLBVariant3D(id:string,ordinary:(signal?:AbortSignal)=>Promise<ArrayBuffer>,
  options:{meshopt?:(signal?:AbortSignal)=>Promise<ArrayBuffer>;signal?:AbortSignal;maxBytes?:number}={}){
  const {signal,maxBytes=128*1024*1024,meshopt}=options
  signal?.throwIfAborted()
  if(!id||!Number.isSafeInteger(maxBytes)||maxBytes<1)throw RangeError('Invalid GLB request')
  if(meshopt){
    const decoder=await import('three/addons/libs/meshopt_decoder.module.js').catch(()=>undefined)
    signal?.throwIfAborted()
    const supported=decoder?.MeshoptDecoder.supported&&
      await decoder.MeshoptDecoder.ready.then(()=>true,()=>false)
    signal?.throwIfAborted()
    if(supported){
      const encoded=await meshopt(signal)
      const bytes=await decodeMeshoptGLB3D(encoded,{signal,maxBytes})
      return {id,bytes,codec:'meshopt' as const}
    }
  }
  const bytes=await ordinary(signal)
  signal?.throwIfAborted()
  const {metadata}=preflight(bytes,{metadata:true})
  if(metadata!.binary.length>maxBytes)throw RangeError('GLB output exceeds budget')
  return {id,bytes,codec:'ordinary' as const}
}
