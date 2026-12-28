import {Material,MeshStandardMaterial,NoToneMapping,SkinnedMesh,type Scene,type WebGLRenderer} from 'three'

// Ownership stays with the actor. A bank can postpone a requested disposal
// without keeping the animated mesh, mixer or skeleton alive.
const leases=new WeakMap<Material,Set<Material>>()
// Only the actor binder and portrait binder control these surfaces. Arbitrary
// scene additions, shader graphs and capture substitutions stay untouched.
const managed=new WeakSet<Material>()
export function characterMaterial<T extends Material>(material:T,source?:Material){
  if(!source||managed.has(source))managed.add(material)
  return material
}
export function retireCharacterMaterial(material:Material){
  const pending=leases.get(material)
  if(pending)pending.add(material)
  else material.dispose()
}

const banks=new WeakMap<WebGLRenderer,()=>void>()
export function beginCharacterBank(renderer:WebGLRenderer){banks.get(renderer)?.()}

export function characterPasses(renderer:WebGLRenderer,scene:Scene){
  const held=new Set<Material>(),pending=new Set<Material>()
  const copies=new Map<MeshStandardMaterial,{copy:MeshStandardMaterial,version:number}>()
  function release(){
    for(const m of held)leases.delete(m)
    held.clear()
    for(const m of pending)m.dispose()
    pending.clear()
  }
  function begin(){
    release()
    if(renderer.xr.isPresenting)return
    const seen=new Set<string>()
    scene.traverseVisible(object=>{
      if(!(object instanceof SkinnedMesh))return
      for(const m of Array.isArray(object.material)?object.material:[object.material]){
        if(held.size>=64||!managed.has(m)||leases.has(m))continue
        const state=renderer.properties?.get?.(m)
        if(!state||typeof state!=='object'||!('programs' in state)||!(state.programs instanceof Map))continue
        const ids=Array.from(state.programs.values(),p=>p?.id)
        if(!ids.length||!ids.every(Number.isInteger))continue
        const key=ids.sort().join(',')
        if(seen.has(key))continue
        seen.add(key)
        held.add(m)
        leases.set(m,pending)
      }
    })
  }
  banks.set(renderer,begin)
  function remove({target}: {target:Material}){
    if(!(target instanceof MeshStandardMaterial))return
    target.removeEventListener('dispose',remove)
    copies.get(target)?.copy.dispose()
    copies.delete(target)
  }
  function transmission(source:MeshStandardMaterial){
    let entry=copies.get(source)
    if(entry&&entry.version!==source.version){
      remove({target:source})
      entry=undefined
    }
    if(!entry){
      if(copies.size>=512)return source
      const copy=source.clone()
      copy.onBeforeCompile=source.onBeforeCompile
      copy.customProgramCacheKey=source.customProgramCacheKey
      copies.set(source,entry={copy,version:source.version})
      source.addEventListener('dispose',remove)
    }
    const {copy}=entry
    copy.color.copy(source.color)
    copy.opacity=source.opacity
    copy.alphaMap=source.alphaMap
    copy.alphaTest=source.alphaTest
    return copy
  }
  const direct=renderer.renderBufferDirect
  const submit:typeof direct=function(camera,world,geometry,source,object,group){
    const target=renderer.getRenderTarget()
    const separate=object instanceof SkinnedMesh&&source instanceof MeshStandardMaterial&&
      source.type==='MeshStandardMaterial'&&managed.has(source)&&!source.transparent&&renderer.toneMapping===NoToneMapping&&
      target?.texture.generateMipmaps&&!('isWebGLCubeRenderTarget' in target)
    direct.call(renderer,camera,world,geometry,separate?transmission(source):source,object,group)
  }
  return {
    release,
    enter(){
      if(!renderer.xr.isPresenting&&renderer.renderBufferDirect===direct)renderer.renderBufferDirect=submit
    },
    leave(){
      if(renderer.renderBufferDirect===submit)renderer.renderBufferDirect=direct
    },
    reset(){
      release()
      for(const target of copies.keys())remove({target})
    }
  }
}
