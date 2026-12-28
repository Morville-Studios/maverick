import {castEntry,type CastBuild3D} from './cast-library.js'
import {validateCharacterManifest,type CharacterManifest3D} from './character-stream.js'
import {validateLimits,type DetailLimits3D} from './detail.js'
import {validatePortraitDocument,type PortraitDocument3D} from './portrait.js'
import type {Room3D} from './room.js'

/** Shared at the Room asset, including when actors have different portraits. */
export interface RoomTiers3D {
  manifest:CharacterManifest3D
  build:CastBuild3D
  member:string
  pixels?:DetailLimits3D
  hysteresis?:number
}

export interface RoomCharacter3D {
  portrait?:PortraitDocument3D
  /** World metres. The controller and picking box share the same constant extents. */
  bounds?:{radius:number;height:number}
  priority?:'normal'|'interactive'
}

export function validateRoomCharacters(room:Room3D){
  for(const {tiers} of room.assets){
    if(tiers===undefined)continue
    const {manifest,build,member,pixels,hysteresis=0}=tiers
    validateCharacterManifest(manifest,build)
    const variant=manifest.variants.find(v=>v.member===member)
    if(!variant||!Number.isFinite(hysteresis)||hysteresis<0)throw RangeError('Invalid Room tier selection')
    if(pixels!==undefined)validateLimits(pixels,variant.tiers.length-1)
    const files=variant.tiers.map(({lod})=>castEntry(build,member,lod).file)
    if(new Set(files).size!==files.length)throw Error('Ambiguous Room tier file')
  }
  for(const actor of room.actors){
    const {character}=actor
    if(character!==undefined&&(!character||typeof character!=='object'||Array.isArray(character)))
      throw TypeError('Invalid Room character')
    const {portrait,bounds,priority='normal'}=character??{}
    if(priority!=='normal'&&priority!=='interactive')throw RangeError('Invalid Room priority')
    if(bounds!==undefined){
      const {radius,height}=bounds
      if(!Number.isFinite(radius)||radius<=0||!Number.isFinite(height)||height<=0||
        room.landscape?.length&&(radius!==.25||height!==1.8))
        throw RangeError('Invalid Room character clearance')
    }
    const tiers=room.assets.find(a=>a.id===actor.asset)?.tiers
    const variant=tiers?.manifest.variants.find(v=>v.member===tiers.member)
    if(portrait!==undefined)validatePortraitDocument(portrait)
    if(tiers&&variant){
      const entries=variant.tiers.map(({lod})=>castEntry(tiers.build,tiers.member,lod))
      for(const clip of [actor.idle,actor.walk,actor.run,actor.jump]){
        if(!clip)continue
        const base=entries[0].clips.find(c=>c.name===clip)
        if(!base||entries.some(e=>!e.clips.some(c=>c.name===clip&&Math.abs(c.duration-base.duration)<.0001)))
          throw Error('Missing or incompatible Room motion '+clip)
      }
    }
  }
}
