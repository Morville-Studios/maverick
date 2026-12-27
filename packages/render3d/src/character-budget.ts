import {castEntry,type CastBuild3D,type CastEntry3D,type Detail3D} from './cast-library.js'
import type {CharacterManifest3D} from './character-stream.js'

export interface CharacterCost3D extends CastEntry3D {
  triangles:number
  resources:{accessorBytes:number;textureBytes:number;estimatedResidentBytes:number}
  collision?:{physics:{path:string;sha256:string};binding:{assetId:string;bindingId:string;dimension:string}}
}
export interface DeviceCast3D extends CastBuild3D {
  entries:readonly CharacterCost3D[]
  characters:readonly CharacterManifest3D[]
  deviceProfile:{version:1;device:string;firstLoad:Detail3D}
}
const levels:Detail3D[]=['cinematic','gameplay','crowd','rts']
const positive=(n:number)=>Number.isSafeInteger(n)&&n>0

/** Validate the export once. Asset bytes and runtime sockets are checked separately by the stream. */
export function deviceCharacter3D(build:DeviceCast3D,project:string,revision:string,member:string){
  const profile=build.deviceProfile
  const matches=build.characters.filter(c=>c.variants.some(v=>v.member===member))
  const manifest=matches[0]
  if(matches.length!==1||build.projectId!==project||build.revision!==revision||
    manifest.version!==1||manifest.projectId!==project||manifest.revision!==revision||
    profile.version!==1||!profile.device||!levels.includes(profile.firstLoad))throw Error('Unexpected character build')
  const tiers=manifest.variants.find(v=>v.member===member)!.tiers
  const entries=build.entries.filter(e=>e.id===member)
  if(!tiers.length||tiers.length!==entries.length||new Set(tiers.map(t=>t.lod)).size!==tiers.length)
    throw Error('Invalid character tiers')
  const first=entries[0]
  const signature=(e:CharacterCost3D)=>JSON.stringify([e.clips.map(c=>[c.name,c.duration]),
    e.collision?.binding,e.collision?.physics.sha256])
  const costs=tiers.map(({lod})=>{
    const e=castEntry(build,member,lod) as CharacterCost3D
    const r=e.resources,c=e.collision
    if(e.rigProfile!==manifest.rigProfile||e.rigVersion!==manifest.rigVersion||signature(e)!==signature(first)||
      !positive(e.triangles)||!positive(r.accessorBytes)||!Number.isSafeInteger(r.textureBytes)||r.textureBytes<0||
      !positive(r.estimatedResidentBytes)||r.estimatedResidentBytes<r.textureBytes||
      c&&(!/^[\w.-]+\.physics\.json$/.test(c.physics.path)||!/^([a-f0-9]{64})$/.test(c.physics.sha256)||
        c.binding.dimension!=='3d'||!c.binding.assetId||!c.binding.bindingId))throw Error('Incompatible character resources or binding')
    return e
  })
  return {manifest,profile,costs}
}

export interface CharacterDemand3D {
  device?:string
  preference?:'auto'|'performance'|'balanced'|'quality'|'manual'
  visible:number
  /** Output of CharacterStream3D.detailForViews. Omit on first load. */
  projected?:Detail3D
  override?:Detail3D
  current?:Detail3D
  supported?:readonly Detail3D[]
  transferBytes:number
  residentBytes:number
  triangles:number
}

/** Budgets apply to one shared asset and its instances. Reserve other actors' memory separately. */
export function chooseCharacter3D(pack:ReturnType<typeof deviceCharacter3D>,d:CharacterDemand3D){
  if(![d.visible,d.transferBytes,d.residentBytes,d.triangles].every(n=>Number.isSafeInteger(n)&&n>=0))
    throw RangeError('Invalid character budget')
  const current=pack.costs.find(c=>c.lod===d.current)
  if(d.current&&!current)throw Error('Unknown resident character tier')
  if(!d.visible)return {reason:'hidden'} as const
  const unknown=d.device!==pack.profile.device
  let desired=d.projected??pack.profile.firstLoad
  if(unknown||d.preference==='performance')desired='rts'
  else if(desired==='cinematic'||d.preference==='quality'&&!d.projected)desired='gameplay'
  if(d.override)desired=d.override
  const start=levels.indexOf(desired)
  if(start<0)throw Error('Unknown detail level')
  const eligible=pack.costs.filter(c=>(d.override?c.lod===desired:c.lod!=='cinematic')&&
    (!d.supported||d.supported.includes(c.lod)))
  // Prefer the requested tier, then cheaper tiers, then the nearest available finer one.
  const order=[...levels.slice(start),...levels.slice(0,start).reverse()]
  for(const lod of order){
    const entry=eligible.find(c=>c.lod===lod)
    if(!entry)continue
    const shared=current?.sha256===entry.sha256
    const transferBytes=shared?0:entry.bytes
    const overlapBytes=entry.resources.estimatedResidentBytes+(shared?0:current?.resources.estimatedResidentBytes??0)
    if(transferBytes>d.transferBytes||overlapBytes>d.residentBytes||entry.triangles*d.visible>d.triangles)continue
    const reason=lod!==desired?'available within budget':d.override?'explicit':unknown?'unknown device':
      d.preference==='performance'?'performance':d.projected?'view':'first load'
    return {entry,reason,transferBytes,overlapBytes}
  }
  return {reason:eligible.length?'budget exceeded':'unsupported tier'} as const
}

/** Quantize only visual sampling time. Keep the simulation clock and event cursors live. */
export function poseTime3D(seconds:number,distance:number,mode:'performance'|'balanced'|'quality',interactive=false){
  if(interactive||distance<=4||mode==='quality')return seconds
  const hz=mode==='performance'?24:36
  return Math.floor(seconds*hz)/hz
}
