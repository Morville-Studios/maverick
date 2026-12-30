import {detailIndex, projectedDetail3D, validateLimits, type DetailLimits3D, type DetailView3D} from './detail.js'
import type {Actor3D, AssetInfo, Vec3} from './scene.js'
import {castEntry, swapVariant, type CastBuild3D, type CastLibrary3D, type CharacterLease3D, type Detail3D} from './cast-library.js'
import {validateActorPose} from './actor-validation.js'

/** Runtime metadata for complete, pre-fitted models. Each member references an
 * immutable group of GLBs in one CastBuild3D, one file per available tier. */
export interface CharacterManifest3D {
  version: 1
  projectId: string
  revision: string
  character: string
  rigProfile: string
  rigVersion: number|string
  /** Coverage required by this character's exported skin mask. */
  coverage: readonly string[]
  sockets?: Readonly<Record<string,string>>
  morphs?: readonly string[]
  fixed?: boolean
  variants: readonly {
    member: string
    /** Sorted from highest to lowest detail. Distances in metres. */
    tiers: readonly {lod: Detail3D; from: number}[]
    materials?: readonly string[]
    layers: readonly {
      id: string
      slot: string
      layer: number
      covers: readonly string[]
      socket?: string
      conflicts?: readonly string[]
    }[]
  }[]
}

type Variant = CharacterManifest3D['variants'][number]
type Reader = (file:string, signal:AbortSignal)=>Promise<ArrayBuffer>
const order: Detail3D[] = ['cinematic','gameplay','crowd','rts']

function named(value:unknown): asserts value is string {
  if(typeof value !== 'string' || !value.trim())throw Error('Missing character identifier')
}
function unique(values:readonly string[]) {
  if(!Array.isArray(values)||new Set(values).size!==values.length)throw Error('Expected unique character identifiers')
  values.forEach(named)
}

function validateVariant(variant:Variant, manifest:CharacterManifest3D, build:CastBuild3D) {
  const {member,tiers,layers}=variant
  if(!Array.isArray(tiers)||!tiers.length||tiers[0].from!==0)throw Error('Expected a tier at zero metres')
  for(const [i,tier] of tiers.entries()){
    if(!Number.isFinite(tier.from)||i&&(tier.from<=tiers[i-1].from||order.indexOf(tier.lod)<=order.indexOf(tiers[i-1].lod)))
      throw Error('Invalid detail tier order')
    const entry=castEntry(build,member,tier.lod)
    if(entry.rigProfile!==manifest.rigProfile||entry.rigVersion!==manifest.rigVersion)
      throw Error('Incompatible rig '+member)
    unique(entry.clips.map(clip=>clip.name))
  }
  unique(variant.materials??[])
  const covered=new Set<string>()
  const ids=layers.map(item=>item.id)
  unique(ids)
  unique(layers.map(item=>item.slot+':'+item.layer))
  for(const item of layers){
    named(item.slot)
    unique(item.covers)
    unique(item.conflicts??[])
    if(!Number.isSafeInteger(item.layer)||item.layer<0||item.conflicts?.some(id=>ids.includes(id)))
      throw Error('Incompatible layers '+member)
    if(item.socket!==undefined&&!Object.hasOwn(manifest.sockets??{},item.socket))
      throw Error('Unknown socket '+item.socket)
    item.covers.forEach(region=>covered.add(region))
  }
  for(const region of manifest.coverage)if(!covered.has(region))throw Error('Missing coverage '+region)
}

/** @internal */
export function validateCharacterManifest(manifest:CharacterManifest3D,build:CastBuild3D){
  named(manifest.character)
  named(manifest.projectId)
  named(manifest.revision)
  named(manifest.rigProfile)
  if(manifest.version!==1||manifest.projectId!==build.projectId||manifest.revision!==build.revision||
    !manifest.variants.length||manifest.fixed!==undefined&&typeof manifest.fixed!=='boolean'||
    manifest.fixed&&manifest.variants.length!==1)throw Error('Invalid character identity, revision or fixed outfit')
  unique(manifest.coverage)
  unique(manifest.morphs??[])
  unique(manifest.variants.map(v=>v.member))
  for(const [socket,joint] of Object.entries(manifest.sockets??{})){named(socket);named(joint)}
  for(const v of manifest.variants)validateVariant(v,manifest,build)
}

/** One stream per actor. Share a CastLibrary3D per viewport. Calls supersede
 * earlier requests. Only a fully checked target replaces the current lease. */
export class CharacterStream3D {
  private readonly manifest:CharacterManifest3D
  private readonly build:CastBuild3D
  private current?:CharacterLease3D
  private request?:AbortController
  private disposed=false

  constructor(private readonly library:CastLibrary3D, manifest:CharacterManifest3D, build:CastBuild3D,
    private readonly read:Reader, readonly actorId:string) {
    named(actorId)
    validateCharacterManifest(manifest,build)
    this.manifest=structuredClone(manifest)
    const members=new Set(manifest.variants.map(v=>v.member))
    this.build={...build,entries:structuredClone(build.entries.filter(e=>members.has(e.id)))}
  }

  get asset():AssetInfo|undefined { return this.current?.active ? this.current.asset : undefined }
  get member(){return this.current?.entry.id}
  get lod(){return this.current?.entry.lod}

  /** Select the most demanding visible view. Hidden actors keep their current lease. */
  detailForViews(member:string, center:Vec3, radius:number, views:readonly DetailView3D[],
    pixels:DetailLimits3D,hysteresis=0):Detail3D|undefined {
    const tiers=this.manifest.variants.find(v=>v.member===member)?.tiers
    if(!tiers||!Number.isFinite(hysteresis)||hysteresis<0)throw RangeError('Invalid detail request')
    validateLimits(pixels,tiers.length-1)
    const screen=projectedDetail3D(center,radius,views)
    if(!screen)return this.member===member?this.lod:undefined
    const current=member===this.member?tiers.findIndex(t=>t.lod===this.lod):-1
    return tiers[detailIndex(screen.distance,screen.size,tiers.slice(1).map(t=>t.from),current,hysteresis,pixels)].lod
  }

  /** Use the existing tier within the switch band to avoid camera jitter. */
  detail(member:string, metres:number, hysteresis=0):Detail3D {
    const variant=this.manifest.variants.find(v=>v.member===member)
    if(!variant||!Number.isFinite(metres)||metres<0||!Number.isFinite(hysteresis)||hysteresis<0)
      throw Error('Invalid character member or distance')
    const {tiers}=variant
    const current=member===this.member?tiers.findIndex(t=>t.lod===this.lod):-1
    return tiers[detailIndex(metres,0,tiers.slice(1).map(t=>t.from),current,hysteresis)].lod
  }

  /** Sample the host's latest pose only after streaming. The callback returns
   * transforms, clips and overrides, without the stream-owned id and asset. */
  async switchTo(member:string,lod:Detail3D,pose:()=>Omit<Actor3D,'id'|'asset'>,signal?:AbortSignal):Promise<Actor3D> {
    if(this.disposed)throw Error('Character stream disposed')
    signal?.throwIfAborted()
    const variant=this.manifest.variants.find(v=>v.member===member)
    if(!variant?.tiers.some(t=>t.lod===lod))throw Error('Unavailable character variant or tier')
    const entry=castEntry(this.build,member,lod)
    this.request?.abort()
    const request=this.request=new AbortController()
    const cancel=()=>request.abort(signal?.reason)
    signal?.addEventListener('abort',cancel,{once:true})
    let target:CharacterLease3D|undefined
    try {
      target=await this.library.acquire(entry,this.read,request.signal)
      request.signal.throwIfAborted()
      const info=target.asset
      for(const joint of Object.values(this.manifest.sockets??{}))
        if(!info.joints.includes(joint))throw Error('Missing socket joint '+joint)
      for(const morph of this.manifest.morphs??[])
        if(!info.morphs?.includes(morph))throw Error('Missing character morph '+morph)
      for(const material of variant.materials??[])
        if(!info.materials.includes(material))throw Error('Missing character material '+material)
      const source=this.current
      const actor={...pose(),id:this.actorId,asset:source?.asset.id??info.id}
      const next=source?swapVariant(actor,source,target):actor
      for(const coordinates of [next.position,next.rotation])
        if(coordinates!==undefined&&(!Array.isArray(coordinates)||coordinates.length!==3||!coordinates.every(Number.isFinite)))
          throw Error('Invalid character transform')
      if(next.scale!==undefined&&(!Number.isFinite(next.scale)||next.scale<=0))throw Error('Invalid character scale')
      validateActorPose(next,info)
      request.signal.throwIfAborted()
      if(!target.active)throw Error('Character lease expired')
      this.current=target
      target=undefined
      source?.release()
      return next
    } finally {
      signal?.removeEventListener('abort',cancel)
      if(this.request===request)this.request=undefined
      target?.release()
    }
  }

  dispose(){
    this.disposed=true
    this.request?.abort()
    this.current?.release()
    this.current=undefined
  }
}
