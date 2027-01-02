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
const counters=new WeakMap<WebGLRenderer,()=>ReturnType<typeof snapshot>>()
function snapshot(allocations:number,reuses:number,releases:number,peak:number,held:number,pending:number){
  return {allocations,reuses,releases,resident:allocations-releases,peak,held,pending}
}
export function characterPassCounts(renderer:WebGLRenderer){
  return counters.get(renderer)?.()??null
}
export function beginCharacterBank(renderer:WebGLRenderer){banks.get(renderer)?.()}

export function characterPasses(renderer:WebGLRenderer,scene:Scene){
  const held=new Set<Material>(),pending=new Set<Material>()
  const copies=materialVariants()
  counters.set(renderer,()=>copies.stats(held.size,pending.size))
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
  const direct=renderer.renderBufferDirect
  const submit:typeof direct=function(camera,world,geometry,source,object,group){
    const target=renderer.getRenderTarget()
    const separate=object instanceof SkinnedMesh&&source instanceof MeshStandardMaterial&&
      source.type==='MeshStandardMaterial'&&managed.has(source)&&!source.transparent&&renderer.toneMapping===NoToneMapping&&
      target?.texture.generateMipmaps&&!('isWebGLCubeRenderTarget' in target)
    direct.call(renderer,camera,world,geometry,separate?copies.variant(source):source,object,group)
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
      copies.reset()
    }
  }
}

// Keep independent program bindings for lighting layouts that alternate in one draw.
export function materialVariants(fullSurface=false){
  const copies=new Map<MeshStandardMaterial,{copy:MeshStandardMaterial,version:number,scope?:object}>()
  let allocations=0,reuses=0,releases=0,peak=0
  function remove({target}: {target:Material}){
    if(!(target instanceof MeshStandardMaterial))return
    target.removeEventListener('dispose',remove)
    const entry=copies.get(target)
    if(!entry)return
    copies.delete(target)
    releases++
    entry.copy.dispose()
  }
  function copyDefines(source:MeshStandardMaterial,copy:MeshStandardMaterial){
    if('defines' in source&&source.defines&&typeof source.defines==='object')
      Object.assign(copy,{defines:{...source.defines}})
  }
  function variant(source:MeshStandardMaterial,scope?:object){
    if(fullSurface&&!managed.has(source))return source
    let entry=copies.get(source)
    if(entry&&entry.version!==source.version){
      remove({target:source})
      entry=undefined
    }
    if(!entry){
      if(copies.size>=512)return source
      const copy=source.clone()
      copyDefines(source,copy)
      copy.onBeforeCompile=source.onBeforeCompile
      copy.customProgramCacheKey=source.customProgramCacheKey
      copies.set(source,entry={copy,version:source.version,scope})
      allocations++
      peak=Math.max(peak,copies.size)
      source.addEventListener('dispose',remove)
      if(fullSurface)return copy
    }else reuses++
    const {copy}=entry
    // Feeds can render animated surface values (e.g. roughness and maps)
    // that change without a program version bump.
    if(fullSurface){
      if(scope&&entry.scope===scope)return copy
      copy.copy(source)
      copyDefines(source,copy)
      entry.scope=scope
      return copy
    }
    copy.color.copy(source.color)
    copy.emissive.copy(source.emissive)
    copy.emissiveIntensity=source.emissiveIntensity
    copy.side=source.side
    copy.opacity=source.opacity
    copy.alphaMap=source.alphaMap
    copy.alphaTest=source.alphaTest
    return copy
  }
  return {
    variant,
    stats:(held:number,pending:number)=>snapshot(allocations,reuses,releases,peak,held,pending),
    reset(){for(const target of copies.keys())remove({target})}
  }
}
