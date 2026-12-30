import {AssetError,type Actor3D,type AssetInfo} from './scene.js'

import {morphBindings} from './mesh-morphs.js'
export const roots=new WeakMap<AssetInfo,Set<string>>()
export function validateLayers(actor:Actor3D,info:AssetInfo){
  if(actor.meshMorphs||actor.bakedMorphs!==undefined)morphBindings(actor,info)
  if(actor.clipLayers===undefined&&actor.bakedJoints===undefined)return
  const fail=(reason:string):never=>{throw new AssetError(info.id,reason)}
  const reserved=new Set<string>()
  if(actor.bakedJoints!==undefined&&!Array.isArray(actor.bakedJoints))fail('Invalid baked joints')
  for(const name of actor.bakedJoints??[]){
    if(!info.joints.includes(name)||reserved.has(name))fail('Invalid baked joint '+name)
    reserved.add(name)
  }
  if(actor.clipLayers!==undefined&&!Array.isArray(actor.clipLayers))fail('Invalid clip layers')
  for(const layer of actor.clipLayers??[]){
    if(!layer||!Number.isFinite(layer.seconds)||!info.clips.some(c=>c.name===layer.clip)||
      !layer.mask||Array.isArray(layer.mask)||!Object.keys(layer.mask).length||
      (layer.weight!==undefined&&!(Number.isFinite(layer.weight)&&layer.weight>=0&&layer.weight<=1)))
      fail('Invalid clip layer')
    for(const [name,w] of Object.entries(layer.mask)){
      if(!info.joints.includes(name)||roots.get(info)?.has(name)||
        typeof w!=='number'||!Number.isFinite(w)||w<0||w>1)fail('Invalid joint mask '+name)
      if(reserved.has(name))fail('Conflicting joint owner '+name)
      reserved.add(name)
    }
  }
  for(const name of [...actor.localPose?.joints??[],...Object.keys(actor.jointOffsets??{})])
    if(reserved.has(name))fail('Conflicting joint owner '+name)
}

