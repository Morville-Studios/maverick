import {PropertyBinding,type AnimationClip,type Mesh} from 'three'
import type {GLTF} from 'three/addons/loaders/GLTFLoader.js'
import type {GLBDocument3D} from './preflight.js'
import type {ClipMorphBinding3D} from './scene.js'

const none:readonly ClipMorphBinding3D[]=Object.freeze([])

// GLTFLoader sanitizes node names and expands a multi-primitive node to several
// tracks. Follow the same binding as AnimationMixer, then verify the source node.
export function clipMorphBindings({parser,scene}:GLTF,meshes:readonly Mesh[]){
  const doc:GLBDocument3D=parser.json
  const resolved=new Map<string,{node:number,rows:readonly ClipMorphBinding3D[]}>()
  function lookup(name:string){
    const cached=resolved.get(name)
    if(cached)return cached
    let path
    try{path=PropertyBinding.parseTrackName(name)}catch{return}
    if(path.objectName||!path.nodeName)return
    const object=PropertyBinding.findNode(scene,path.nodeName)
    const mesh=meshes.findIndex(m=>m===object)
    const m=meshes[mesh]
    // An anonymous UUID cannot survive cloning into a new actor.
    if(!m||!m.name||m.name!==path.nodeName||!m.morphTargetInfluences?.length)return
    const node=parser.associations.get(m)?.nodes??(m.parent&&parser.associations.get(m.parent)?.nodes)
    if(node==null)return
    const targets=Object.entries(m.morphTargetDictionary??{}).sort((a,b)=>a[1]-b[1])
    if(targets.length!==m.morphTargetInfluences.length||
      targets.some(([target,index],i)=>!target||i!==index))return
    const rows=targets.map(([target,index])=>Object.freeze({mesh,meshName:m.name,index,target}))
    const value={node,rows}
    resolved.set(name,value)
    return value
  }
  return (clip:AnimationClip,i:number):readonly ClipMorphBinding3D[]|null=>{
    const channels=doc.animations?.[i]?.channels.filter(c=>c.target.path==='weights')
    if(!channels?.length)return none
    const tracks=clip.tracks.filter(t=>t.name.endsWith('.morphTargetInfluences'))
    const bindings:ClipMorphBinding3D[]=[],seen=new Set<number>()
    let cursor=0
    for(const {target,sampler} of channels){
      const source=doc.nodes[target.node].mesh
      if(source===undefined)return null
      const cubic=doc.animations![i].samplers[sampler].interpolation==='CUBICSPLINE'
      for(const primitive of doc.meshes[source].primitives){
        const track=tracks[cursor++]
        if(!track)return null
        const binding=lookup(track.name)
        if(!binding||binding.node!==target.node||binding.rows.length!==primitive.targets?.length||
            track.getValueSize()!==binding.rows.length*(cubic?3:1))return null
        const mesh=binding.rows[0].mesh
        if(seen.has(mesh))return null
        seen.add(mesh)
        bindings.push(...binding.rows)
      }
    }
    return cursor===tracks.length?Object.freeze(bindings):null
  }
}
