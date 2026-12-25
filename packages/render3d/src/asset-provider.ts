import {align,encodeContainer} from './glb-container.js'
import {readGLBContainer,type GLBDocument3D} from './preflight.js'

/** Trusted handlers lower an extension to the existing runtime profile on a private document. */
export class AssetExtensions3D {
  private handlers=new Map<string,(document:GLBDocument3D)=>void>()
  register(name:string,lower:(document:GLBDocument3D)=>void){
    if(!/^[A-Za-z][A-Za-z0-9]*_[A-Za-z0-9_]+$/.test(name)||this.handlers.has(name)||typeof lower!=='function')
      throw Error('Invalid or duplicate asset extension '+name)
    this.handlers.set(name,lower)
    let active=true
    return ()=>{if(active)this.handlers.delete(name);active=false}
  }
  prepare(input:GLBDocument3D){
    const doc=structuredClone(input)
    const required=doc.extensionsRequired??[],used=doc.extensionsUsed??[]
    for(const names of [required,used]){
      if(!Array.isArray(names)||new Set(names).size!==names.length||names.some(n=>typeof n!=='string'||!n))
        throw Error('Invalid extension list')
    }
    for(const name of required)if(!used.includes(name)||!this.handlers.has(name))throw Error('Unsupported required extension '+name)
    for(const name of [...used])this.handlers.get(name)?.(doc)
    delete doc.extensionsRequired
    doc.extensionsUsed=used.filter(name=>!this.handlers.has(name))
    return doc
  }
}

export interface AssetProvider3D {
  /** Called once per reference before acquiring any bytes. Only clean relative paths are eligible. */
  authorize(path:string):boolean
  acquire(path:string,remaining:number,signal?:AbortSignal):Promise<{bytes:Uint8Array;release():void}>
}

/** Return a validated self-contained GLB for the existing playback and inspection APIs. */
export async function resolveAsset3D(source:string|ArrayBuffer,options:{
  provider?:AssetProvider3D;extensions?:AssetExtensions3D;availableBytes:number;signal?:AbortSignal
}){
  const {provider,signal,availableBytes}=options
  signal?.throwIfAborted()
  if(!Number.isSafeInteger(availableBytes)||availableBytes<1)throw RangeError('Invalid binary budget')
  const embedded=typeof source==='string'?undefined:readGLBContainer(source)
  const doc=(options.extensions??new AssetExtensions3D()).prepare(embedded?.doc??JSON.parse(source as string))
  if(doc.asset?.version!=='2.0'||!Array.isArray(doc.buffers)||!Array.isArray(doc.bufferViews))throw Error('Invalid glTF')
  const paths=new Set<string>()
  for(const item of [...doc.buffers,...doc.images??[]]){
    const path=item.uri
    if(path===undefined)continue
    if(typeof path!=='string'||path.split('/').some(part=>!part||part==='.'||part==='..'||/[\\:%?#\x00-\x1f]/.test(part))||
      !provider||!provider.authorize(path))throw Error('Unauthorized asset reference')
    paths.add(path)
  }
  const blocks:{offset:number;bytes:Uint8Array}[]=[],releases:(()=>void)[]=[]
  const cache=new Map<string,Uint8Array>()
  let size=0
  async function fetchBlock(path:string){
    signal?.throwIfAborted()
    if(!paths.has(path))throw Error('Unapproved asset')
    if(!cache.has(path)){
      const lease=await provider!.acquire(path,availableBytes-align(size),signal)
      releases.push(()=>lease.release())
      signal?.throwIfAborted()
      cache.set(path,lease.bytes)
    }
    return cache.get(path)!
  }
  function append(bytes:Uint8Array){
    const offset=align(size)
    if(!(bytes instanceof Uint8Array)||!bytes.length||offset+bytes.length>availableBytes)throw RangeError('Asset exceeds binary budget')
    size=offset+bytes.length
    blocks.push({bytes,offset})
    return offset
  }
  try{
    const offsets:number[]=[]
    for(const [i,b] of doc.buffers.entries()){
      if(!Number.isSafeInteger(b.byteLength)||b.byteLength<1||b.byteLength>availableBytes-align(size))throw RangeError('Buffer budget')
      const data=b.uri?await fetchBlock(b.uri):i===0&&embedded?new Uint8Array(embedded.data.buffer,embedded.bin,b.byteLength):undefined
      if(!data||data.length!==b.byteLength)throw Error('Invalid glTF buffer length')
      offsets.push(append(data))
    }
    for(const view of doc.bufferViews){
      const index=view.buffer,offset=view.byteOffset??0
      if(!Number.isSafeInteger(index)||!doc.buffers[index]||!Number.isSafeInteger(offset)||offset<0||
        offset+view.byteLength>doc.buffers[index].byteLength)throw Error('Invalid source view')
      view.byteOffset=offsets[index]+offset
      view.buffer=0
    }
    for(const img of doc.images??[]){
      if(img.uri===undefined)continue
      if(img.bufferView!==undefined)throw Error('Conflicting image sources')
      const data=await fetchBlock(img.uri)
      const mime=data[0]===255&&data[1]===216&&data[2]===255?'image/jpeg':
        [137,80,78,71,13,10,26,10].every((b,i)=>b===data[i])?'image/png':undefined
      if(!mime||img.mimeType&&img.mimeType!==mime)throw Error('Unexpected image format')
      img.mimeType=mime
      img.bufferView=doc.bufferViews.push({buffer:0,byteOffset:append(data),byteLength:data.length})-1
      delete img.uri
    }
    signal?.throwIfAborted()
    doc.buffers=[{byteLength:size}]
    return encodeContainer(doc,size,blocks)
  }finally{
    const errors:unknown[]=[]
    for(const release of releases.reverse())try{release()}catch(error){errors.push(error)}
    if(errors.length)throw new AggregateError(errors,'Asset cleanup failed')
  }
}
