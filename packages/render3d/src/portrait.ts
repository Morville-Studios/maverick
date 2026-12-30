/** Borrowed, UV0, linear-data textures. Caller retains ownership. */
export interface PortraitMap3D { readonly isTexture:true }
export interface PortraitLayer3D {
  /** sRGB, converted once to linear RGB. Masks use red. Normal maps use tangent RGB. */
  color?:number
  strength?:number
  mask?:PortraitMap3D
  normal?:PortraitMap3D
  roughness?:number
}
export interface PortraitSurface3D {
  role:'hair'|'skin'|'eye'|'lash'|'tear'|'lip'|'oral'|'standard'
  /** Red depth, green opacity (Three alphaMap), blue root-to-tip, alpha strand ID. */
  coverage?:PortraitMap3D
  /** RG signed direction encoded as [0,1], B and A are independent highlight masks. */
  flow?:PortraitMap3D
  /** Hair only. Subpixel coverage sampling strength, 0 (legacy) to 1. Best with MSAA. */
  coverageFilter?:number
  /** Hair only. Average the directional highlight across the pixel footprint, 0 to 1. */
  specularFilter?:number
  rootColor?:number
  tipColor?:number
  highlight?:number
  secondaryHighlight?:number
  transition?:number
  gloss?:number
  /** R thickness, G roughness, B cavity visibility, A wrinkle mask. */
  detail?:PortraitMap3D
  poreNormal?:PortraitMap3D
  wrinkleNormal?:PortraitMap3D
  expression?:number
  scattering?:number
  thickness?:number
  moisture?:number
  irisDepth?:number
  /** Ordered bottom to top. */
  layers?:readonly PortraitLayer3D[]
}
export interface Portrait3D {
  version:1
  quality?:'performance'|'balanced'|'quality'
  materials:Readonly<Record<string,PortraitSurface3D>>
}
type DocumentValue<T> = T extends PortraitMap3D ? string :
  T extends object ? { [K in keyof T]: DocumentValue<T[K]> } : T
/** Portable portrait descriptor with texture identifiers instead of graphics objects. */
export type PortraitDocument3D=DocumentValue<Portrait3D>
const roles=['hair','skin','eye','lash','tear','lip','oral','standard']
const colors=['rootColor','tipColor','highlight','secondaryHighlight']
const maps=['coverage','flow','detail','poreNormal','wrinkleNormal']
const scalars=['transition','gloss','expression','scattering','thickness','moisture','irisDepth','coverageFilter','specularFilter']
function fields(object:object,hex:string[],textures:string[],amounts:string[],other:string[]=[],document=false){
  for(const [key,x] of Object.entries(object)){
    const ok=hex.includes(key)?Number.isInteger(x)&&x>=0&&x<=0xffffff:
      textures.includes(key)?(document?typeof x==='string'&&!!x.trim():
        x?.isTexture===true&&typeof x.dispose==='function'&&!!x.source&&!x.isCubeTexture&&!x.isData3DTexture&&!x.channel&&
        (!x.colorSpace||x.colorSpace==='srgb-linear')):
      amounts.includes(key)?Number.isFinite(x)&&x>=0&&x<=1:other.includes(key)
    if(!ok)throw RangeError('Invalid portrait property '+key)
  }
}
/** Validate before actor mutation. Missing optional hair maps retain the source. */
export function validatePortrait3D(value:Portrait3D,names?:readonly string[]){
  return validate(value,names,false)
}
/** @internal */
export function validatePortraitDocument(value:PortraitDocument3D,names?:readonly string[]){
  return validate(value,names,true)
}
function validate(value:Portrait3D|PortraitDocument3D,names:readonly string[]|undefined,document:boolean){
  if(value?.version!==1||!['balanced','quality','performance'].includes(value.quality??'balanced')||
    !value.materials||typeof value.materials!=='object'||Array.isArray(value.materials))
    throw TypeError('Invalid portrait descriptor')
  fields(value,[],[],[],['version','quality','materials'])
  const fallback:string[]=[]
  for(const [name,s] of Object.entries(value.materials)){
    if(!name||names&&!names.includes(name)||!roles.includes(s?.role))throw RangeError('Invalid portrait surface '+name)
    fields(s,colors,maps,scalars,['role','layers'],document)
    if(s.role!=='hair'&&(s.coverageFilter!==undefined||s.specularFilter!==undefined))
      throw RangeError('Strand filters require a hair surface')
    if(s.layers!==undefined&&(!Array.isArray(s.layers)||s.layers.length>4))throw RangeError('Invalid portrait layers')
    let samples=maps.filter(k=>k in s).length
    for(const layer of s.layers??[]){
      if(!layer||typeof layer!=='object'||Array.isArray(layer))throw TypeError('Invalid portrait layer')
      fields(layer,['color'],['mask','normal'],['strength','roughness'],[],document)
      samples+=Number(!!layer.mask)+Number(!!layer.normal)
    }
    if(samples>8)throw RangeError('Portrait texture budget exceeded')
    if(s.role==='hair'&&(!s.coverage||!s.flow))fallback.push(name+': missing hair coverage or flow')
  }
  return fallback
}

/** Import the JSON form of Portrait3D. Map fields hold stable asset IDs.
 * Resolve only preloaded textures. A missing reference never changes a live actor. */
export function resolvePortrait3D(document:unknown,textures:Readonly<Record<string,PortraitMap3D>>,names?:readonly string[]):Portrait3D{
  function record(value:unknown){
    if(!value||typeof value!=='object'||Array.isArray(value))throw TypeError('Expected portrait record')
    return value as Record<string,unknown>
  }
  function resolve(value:unknown,fields:string[]){
    const target={...record(value)}
    for(const field of fields)if(Object.hasOwn(target,field)){
      const id=target[field]
      if(typeof id!=='string'||!id||!Object.hasOwn(textures,id))throw RangeError('Missing portrait texture for '+field)
      target[field]=textures[id]
    }
    return target
  }
  const input=record(document)
  const materials=Object.fromEntries(Object.entries(record(input.materials)).map(([name,data])=>{
    const surface=resolve(data,maps)
    if(Array.isArray(surface.layers))surface.layers=surface.layers.map(layer=>resolve(layer,['mask','normal']))
    return [name,surface]
  }))
  const result:unknown={...input,materials}
  validatePortrait3D(result as Portrait3D,names)
  return result as Portrait3D
}
