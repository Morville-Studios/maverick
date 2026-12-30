import {Quaternion} from 'three'
import {AssetError, type Actor3D, type AssetInfo} from './scene.js'
import {validateLayers} from './clip-ownership.js'
import {validatePortrait3D} from './portrait.js'

/** Validate before mutating the renderer or committing a streamed variant. */
export function validateActorPose(actor: Actor3D, info: AssetInfo) {
  validateLayers(actor,info)
  if(actor.portrait!==undefined)validatePortrait3D(actor.portrait,info.materials)
  if (actor.clipOrder !== undefined && (!Array.isArray(actor.clipOrder) ||
    new Set(actor.clipOrder).size !== actor.clipOrder.length ||
    actor.clipOrder.some(name => !info.clips.some(c => c.name === name))))
    throw new AssetError(actor.asset, 'unknown or duplicate clip order')
  if (actor.blend && (!actor.motion || actor.blend.clip === actor.motion.clip ||
    !(actor.blend.weight >= 0 && actor.blend.weight <= 1))) throw new RangeError('Invalid crossfade')
  if (actor.motions && (actor.motion || actor.blend || !actor.motions.length ||
    new Set(actor.motions.map(m => m.clip)).size !== actor.motions.length ||
    actor.motions.some(m => !Number.isFinite(m.weight) || m.weight < 0 || m.weight > 1) ||
    Math.abs(actor.motions.reduce((sum,m) => sum + m.weight, 0) - 1) > 1e-6))
    throw new RangeError('Invalid weighted motions')
  for (const m of [...(actor.motions ?? []), actor.motion, actor.blend]) {
    if (m && (!Number.isFinite(m.seconds) || !info.clips.some(c => c.name === m.clip)))
      throw new AssetError(actor.asset, 'invalid clip or seconds for ' + m.clip)
  }
  if(actor.localPose){
    const {joints,translations,rotations}=actor.localPose
    if(!Array.isArray(joints)||new Set(joints).size!==joints.length||joints.some(n=>!info.joints.includes(n))||
      !(translations instanceof Float32Array)||translations.length!==3*joints.length||!translations.every(Number.isFinite)||
      !(rotations instanceof Float32Array)||rotations.length!==4*joints.length||
      joints.some((_,i)=>Math.abs(new Quaternion().fromArray(rotations,i*4).lengthSq()-1)>1e-4)||!rotations.every(Number.isFinite))
      throw new AssetError(actor.asset,'invalid local pose binding')
  }
  for(const [name,value] of Object.entries(actor.morphOffsets??{}))
    if(!info.morphs?.includes(name)||!Number.isFinite(value))
      throw new AssetError(actor.asset,'invalid morph offset '+name)
  for(const [name,value] of Object.entries(actor.morphs??{}))
    if(!info.morphs?.includes(name)||!Number.isFinite(value)||Math.abs(value)>1)
      throw new AssetError(actor.asset,'invalid morph '+name)
  for(const [name,value] of Object.entries(actor.jointOffsets??{}))
    if(!info.joints.includes(name)||!Array.isArray(value)||value.length!==3||!value.every(Number.isFinite))
      throw new AssetError(actor.asset,'invalid joint '+name)
  for (const [name, color] of Object.entries(actor.colors ?? {})) {
    if (!info.materials.includes(name) || !Number.isInteger(color) || color < 0 || color > 0xffffff)
      throw new AssetError(actor.asset, 'invalid material override ' + name)
  }
}
