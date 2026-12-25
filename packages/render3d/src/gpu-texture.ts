import {type Texture,CompressedTexture,LinearFilter,LinearMipmapLinearFilter,RGBA_ASTC_4x4_Format,
  RGBA_S3TC_DXT5_Format,RGBA_ETC2_EAC_Format,SRGBColorSpace} from 'three'
import {surfaces,worlds} from './passes.js'
import {textureHandles,type TextureHandle3D} from './material-program.js'
import {selectTexture3D,type TextureVariant3D} from './compression.js'
import type {Viewport3D} from './index.js'

type Level={levelData:Uint8Array}
type Container={pixelWidth:number;pixelHeight:number;pixelDepth:number;faceCount:number;layerCount:number;
  vkFormat:number;supercompressionScheme:number;levels:Level[]}
const formats={
  'bc3':[RGBA_S3TC_DXT5_Format,'WEBGL_compressed_texture_s3tc'],
  'etc2-rgba':[RGBA_ETC2_EAC_Format,'WEBGL_compressed_texture_etc'],
  'astc-4x4':[RGBA_ASTC_4x4_Format,'WEBGL_compressed_texture_astc']
} as const

/** Native GPU blocks only. A missing decoder or format may use an explicitly supplied alternative. */
export async function loadKTX2Texture3D(view:Viewport3D,bytes:Uint8Array,options:{
  availableBytes:number;signal?:AbortSignal
}):Promise<TextureHandle3D>{
  const {signal,availableBytes}=options
  signal?.throwIfAborted()
  const renderer=surfaces.get(view),world=worlds.get(view)
  if(!renderer||!world)throw Error('Expected a live Maverick viewport')
  // Three ships the reader without a declaration in r180.
  // @ts-expect-error untyped Three addon
  const k=await import('three/addons/libs/ktx-parse.module.js')
  signal?.throwIfAborted()
  if(worlds.get(view)!==world)throw Error('Viewport disposed')
  const c:Container=k.read(bytes)
  if(c.supercompressionScheme!==0||c.faceCount!==1||c.layerCount||c.pixelDepth||!c.levels.length)
    throw Error('Expected single native 2D KTX2 texture')
  const kind:Exclude<TextureVariant3D['format'],'rgba8'>|undefined=
    [k.VK_FORMAT_BC3_UNORM_BLOCK,k.VK_FORMAT_BC3_SRGB_BLOCK].includes(c.vkFormat)?'bc3':
    [k.VK_FORMAT_ETC2_R8G8B8A8_UNORM_BLOCK,k.VK_FORMAT_ETC2_R8G8B8A8_SRGB_BLOCK].includes(c.vkFormat)?'etc2-rgba':
    [k.VK_FORMAT_ASTC_4x4_UNORM_BLOCK,k.VK_FORMAT_ASTC_4x4_SRGB_BLOCK].includes(c.vkFormat)?'astc-4x4':undefined
  if(!kind)throw Error('Unsupported native KTX2 format')
  const [format,extension]=formats[kind]
  const srgb=[k.VK_FORMAT_BC3_SRGB_BLOCK,k.VK_FORMAT_ETC2_R8G8B8A8_SRGB_BLOCK,k.VK_FORMAT_ASTC_4x4_SRGB_BLOCK].includes(c.vkFormat)
  if(!renderer.extensions.has(extension)||kind==='bc3'&&srgb&&!renderer.extensions.has('WEBGL_compressed_texture_s3tc_srgb'))
    throw Error('Unsupported GPU texture format '+kind)
  const width=c.pixelWidth,height=c.pixelHeight,mipmaps=c.levels.length>1
  const layout=selectTexture3D([{id:'ktx2',width,height,format:kind,mipmaps}],
    {maxTextureSize:renderer.capabilities.maxTextureSize,availableBytes,formats:[kind]})
  if(!layout||layout.levels!==c.levels.length)throw RangeError('Invalid mip chain or texture budget')
  const levels=c.levels.map(({levelData},i)=>{
    const w=Math.max(1,width>>i),h=Math.max(1,height>>i)
    if(levelData.byteLength!==Math.ceil(w/4)*Math.ceil(h/4)*16)throw Error('Invalid KTX2 block size')
    return {width:w,height:h,data:levelData.slice()}
  })
  const map=new CompressedTexture(levels,width,height,format)
  if(srgb)map.colorSpace=SRGBColorSpace
  map.minFilter=mipmaps?LinearMipmapLinearFilter:LinearFilter
  map.needsUpdate=true
  return retainTexture(view,map,width,height,layout.bytes)
}

function retainTexture(view:Viewport3D,map:Texture,width:number,height:number,bytes:number){
  const world=worlds.get(view)
  if(!world){map.dispose();throw Error('Viewport disposed')}
  const handle:TextureHandle3D={width,height,bytes,dispose(){
    if(!textureHandles.delete(handle))return
    world.leases.delete(handle)
    map.dispose()
  }}
  world.leases.add(handle)
  textureHandles.set(handle,map)
  return handle
}

/** Optional Basis support. The host supplies a trusted directory containing Three's decoder pair. */
export async function loadBasisTexture3D(view:Viewport3D,bytes:Uint8Array,options:{
  availableBytes:number;decoderPath:string;signal?:AbortSignal;forceRGBA?:boolean
}){
  const {signal,availableBytes,decoderPath,forceRGBA}=options
  signal?.throwIfAborted()
  const renderer=surfaces.get(view),world=worlds.get(view)
  if(!renderer||!world||!decoderPath?.endsWith('/'))throw Error('Expected live viewport and decoder directory')
  // @ts-expect-error Three r180 ships the reader without type declarations.
  const k=await import('three/addons/libs/ktx-parse.module.js')
  const c:Container&{dataFormatDescriptor:{colorModel:number}[]}=k.read(bytes)
  const {pixelWidth:width,pixelHeight:height}=c
  const model=c.dataFormatDescriptor[0]?.colorModel
  const encoding=model===163&&c.supercompressionScheme===1?'etc1s':
    model===166&&[0,2].includes(c.supercompressionScheme)?'uastc':undefined
  if(!encoding||c.vkFormat||c.layerCount||c.faceCount!==1||c.pixelDepth||!width||!height||
    Math.max(width,height)>renderer.capabilities.maxTextureSize||!c.levels.length||
    c.levels.length>1+Math.floor(Math.log2(Math.max(width,height))))throw Error('Invalid 2D Basis texture')
  const budget=c.levels.reduce((n,_,i)=>n+4*Math.max(1,width>>i)*Math.max(1,height>>i),0)
  if(!Number.isSafeInteger(availableBytes)||budget>availableBytes)throw RangeError('Basis decode budget exceeded')
  const {KTX2Loader}=await import('three/addons/loaders/KTX2Loader.js')
  signal?.throwIfAborted()
  const loader=new KTX2Loader().setTranscoderPath(decoderPath).setWorkerLimit(1).detectSupport(renderer)
  if(forceRGBA)for(const key of Object.keys(loader.workerConfig))
    loader.workerConfig[key as keyof typeof loader.workerConfig]=false
  try{
    await loader.init()
    signal?.throwIfAborted()
    const map=await new Promise<CompressedTexture>((ok,fail)=>loader.parse(new Uint8Array(bytes).buffer,ok,fail))
    try{
      signal?.throwIfAborted()
      if(worlds.get(view)!==world||map.image.width!==width||map.image.height!==height)throw Error('Invalid Basis result')
      const actual=map.mipmaps.reduce((total,level)=>total+level.data.byteLength,0)
      if(actual>availableBytes)throw Error('Texture exceeds budget')
      return Object.assign(retainTexture(view,map,width,height,actual),{encoding,format:Number(map.format)})
    }catch(error){map.dispose();throw error}
  }finally{loader.dispose()}
}
