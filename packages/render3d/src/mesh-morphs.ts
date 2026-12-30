import type { AnimationAction, Mesh } from 'three'
import {sampler} from './clip-sampler.js'
import { AssetError, type Actor3D, type AssetInfo } from './scene.js'

import type {MorphBinding3D,MeshMorph3D,MorphReport3D,MorphWriter3D} from './morph-types.js'

export function bindingIndex(info:AssetInfo,b:MorphBinding3D) {
  const meshes=info.meshes??[]
  const i=typeof b.mesh==='number'?b.mesh:meshes.findIndex(m=>m.name===b.mesh)
  if(!Number.isSafeInteger(i)||!meshes[i]||!b.target||
    (b.meshName!==undefined&&meshes[i].name!==b.meshName)||
    (typeof b.mesh==='string'&&(!b.mesh||meshes.some((m,j)=>j!==i&&m.name===b.mesh)))||
    meshes[i].morphs.filter(n=>n===b.target).length!==1)
    throw new AssetError(info.id,'Missing or ambiguous morph '+b.mesh+'/'+b.target)
  return i
}
const key=(mesh:number,target:string)=>mesh+':'+target

export function morphBindings(actor:Actor3D,info:AssetInfo) {
  const baked=new Set<string>(),groups=new Map<string,MeshMorph3D[]>()
  if(actor.bakedMorphs===null)throw new AssetError(info.id,'Unresolved baked morph ownership')
  if(!Array.isArray(actor.bakedMorphs??[])||!Array.isArray(actor.meshMorphs??[]))
    throw new AssetError(info.id,'Invalid morph channels')
  for(const b of actor.bakedMorphs??[]){
    const id=key(bindingIndex(info,b),b.target)
    if(baked.has(id)||Object.hasOwn(actor.morphs??{},b.target)||Object.hasOwn(actor.morphOffsets??{},b.target))
      throw new AssetError(info.id,'Conflicting baked morph '+id)
    baked.add(id)
  }
  for(const w of actor.meshMorphs??[]){
    const id=key(bindingIndex(info,w),w.target)
    const group=groups.get(id)??[]
    if(!w.channel||typeof w.channel!=='string'||!w.layer||typeof w.layer!=='string'||
      !Number.isFinite(w.weight)||Math.abs(w.weight)>1||!['replace','add'].includes(w.mode??'replace'))
      throw new AssetError(info.id,'Invalid morph writer '+id)
    if(baked.has(id)||group.some(p=>p.layer===w.layer&&p.channel===w.channel))
      throw new AssetError(info.id,'Conflicting morph writer '+id)
    group.push(w)
    groups.set(id,group)
  }
  return {baked,groups}
}

export function applyMorphs(actor:Actor3D,info:AssetInfo,meshes:Mesh[],
  actions:Map<string,AnimationAction>,restore:(()=>void)[]) {
  if(!actor.inspectMorphs&&!actor.meshMorphs&&!actor.morphs&&!actor.morphOffsets)return
  const {groups,baked}=morphBindings(actor,info)
  const reports:MorphReport3D[]|undefined=actor.inspectMorphs?[]:undefined
  meshes.forEach((mesh,i)=>{
    const weights=mesh.morphTargetInfluences
    if(!weights)return
    const tracks:{name:string;weight:number;values:ArrayLike<number>}[]=[]
    if(reports)for(const [name,action] of actions){
      const weight=action.getEffectiveWeight()
      if(!weight)continue
      const track=action.getClip().tracks.find(t=>t.name===(mesh.name||mesh.uuid)+'.morphTargetInfluences')
      if(track)tracks.push({name,weight,values:sampler(track).evaluate(action.time)})
    }
    const targets=reports?info.meshes![i].morphs:new Set([
      ...Object.keys(actor.morphs??{}),...Object.keys(actor.morphOffsets??{}),
      ...(actor.meshMorphs??[]).map(w=>w.target)])
    targets.forEach(target=>{
      const index=mesh.morphTargetDictionary![target]
      if(!Number.isInteger(index))return
      const id=key(i,target),group=groups.get(id)
      const absolute=actor.morphs&&Object.hasOwn(actor.morphs,target)
      const offset=actor.morphOffsets&&Object.hasOwn(actor.morphOffsets,target)
      if(!reports&&!absolute&&!offset&&!group)return
      const previous=weights[index],writers:MorphWriter3D[]=[]
      const clips=tracks.map(({name,weight,values})=>({name,weight,contribution:weight*values[index]}))
      let value=previous,replacements=0
      if(reports)writers.push({mode:'sample',channel:target,layer:clips.length?'mixer':'rest',delta:value,value})
      function write(layer:string,channel:string,mode:'replace'|'add',weight:number){
        const next=mode==='add'?value+weight:weight
        if(mode==='replace')replacements++
        if(reports)writers.push({layer,channel,mode,value:next,delta:next-value})
        value=next
      }
      if(absolute)write('morphs',target,'replace',actor.morphs![target])
      for(const w of group??[])if(w.mode!=='add')write(w.layer,w.channel,'replace',w.weight)
      if(offset)write('morphOffsets',target,'add',actor.morphOffsets![target])
      for(const w of group??[])if(w.mode==='add')write(w.layer,w.channel,'add',w.weight)
      if(absolute||offset||group){
        restore.push(()=>{weights[index]=previous})
        weights[index]=Math.min(1,Math.max(-1,value))
      }
      reports?.push({actor:actor.id,asset:info.id,mesh:i,meshName:mesh.name,index,target,
        clips,writers,baked:baked.has(id),conflict:replacements>1,final:weights[index]})
    })
  })
  return reports
}
