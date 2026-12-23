import {MeshStandardMaterial,type Material,type Mesh,type Color} from 'three'
import {applyStudio,feather,inferSurface} from './studio.js'

export type ActorMaterialPool = Map<MeshStandardMaterial,MeshStandardMaterial>

export function releasePool(pool?:ActorMaterialPool) {
  pool?.forEach(material=>material.dispose())
  pool?.clear()
}

// A pool belongs to one loaded asset. The actor owns its private tint variants
// and any hair fringe. Neither source materials nor shared colors are mutated.
export function bindActorMaterials(meshes:readonly Mesh[],studio:boolean,pool?:ActorMaterialPool) {
  const owned = new Set<Material>()
  const colors = new Map<MeshStandardMaterial,Color>()
  const slots: {mesh:Mesh,base:MeshStandardMaterial,tint?:MeshStandardMaterial}[]=[]
  function copy<T extends Material>(source:T):T {
    const m=source.clone()
    if(studio && m instanceof MeshStandardMaterial)applyStudio(m,inferSurface(m))
    return m
  }
  function local(source:Material) {
    const m=copy(source)
    owned.add(m)
    if(m instanceof MeshStandardMaterial)colors.set(m,m.color.clone())
    return m
  }
  for(const mesh of meshes){
    const source=mesh.material
    const fringe=studio && source instanceof MeshStandardMaterial &&
      source.alphaTest>0 && inferSurface(source)==='hair'
    if(pool && source instanceof MeshStandardMaterial && source.type==='MeshStandardMaterial' &&
        !source.transparent && source.depthWrite && !fringe){
      let base=pool.get(source)
      if(!base)pool.set(source,base=copy(source))
      mesh.material=base
      slots.push({mesh,base})
    }else{
      mesh.material=Array.isArray(source)?source.map(local):local(source)
      if(fringe&&mesh.material instanceof MeshStandardMaterial)owned.add(feather(mesh,mesh.material))
    }
  }
  let tinted=false
  return {
    update(overrides?:Readonly<Record<string,number>>){
      for(const [m,original] of colors){
        const value=overrides?.[m.name]
        if(typeof value==='number')m.color.setHex(value)
        else m.color.copy(original)
      }
      if(!overrides&&!tinted)return
      tinted=false
      for(const slot of slots){
        const value=overrides?.[slot.base.name]
        if(typeof value==='number'){
          if(!slot.tint)owned.add(slot.tint=copy(slot.base))
          slot.tint.color.setHex(value)
          slot.mesh.material=slot.tint
          tinted=true
        }else slot.mesh.material=slot.base
      }
    },
    dispose(){
      owned.forEach(m=>m.dispose())
      owned.clear()
    }
  }
}
