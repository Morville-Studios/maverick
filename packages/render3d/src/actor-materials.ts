import {characterMaterial,retireCharacterMaterial} from './character-passes.js'
import {MeshStandardMaterial,Material,type Mesh,type Object3D,type Color} from 'three'
import {applyStudio,feather,inferSurface} from './studio.js'
import {hasPortrait} from './portrait-binding.js'

// Three sorts opaque draws by material.id before depth. Sharing a material
// or allocating a private tint later must not change which coplanar face wins.
// Reserve a single ID per pooled actor, with mesh slots in clone order.
type Slot = {mesh:Mesh, base:MeshStandardMaterial, tint?:MeshStandardMaterial}
const ranks = new WeakMap<Object3D,{rank:number,slot?:Slot,local?:Material | Material[]}>()
type Draw = {object:Object3D, groupOrder:number, renderOrder:number, material:Material & {id:number}, z:number, id:number}
export const sharedOpaqueParts=new WeakSet<Object3D>()
function rank(draw:Draw) {
  if(sharedOpaqueParts.has(draw.object))return -1
  const order = ranks.get(draw.object)
  const m:Material = draw.material
  // Realistic variants are allocated after the base materials. Keep both
  // groups inside this actor’s reserved ID, including on quality changes.
  if(order && m.type !== "MeshToonMaterial" && hasPortrait(m))return order.rank+.5
  // Object, depth and normal passes replace materials and keep Three's order.
  if (order && (m.type === "MeshToonMaterial" || order.slot?.base === m || order.slot?.tint === m ||
    order.local === m || Array.isArray(order.local) && order.local.includes(m))) return order.rank
  return draw.material.id
}
export function actorOpaqueSort(a:Draw,b:Draw) {
  return a.groupOrder-b.groupOrder || a.renderOrder-b.renderOrder ||
    rank(a)-rank(b) || a.material.id-b.material.id || a.z-b.z || a.id-b.id
}

export type ActorMaterialPool = Map<MeshStandardMaterial,MeshStandardMaterial>

export function releasePool(pool?:ActorMaterialPool) {
  pool?.forEach(material=>material.dispose())
  pool?.clear()
}

// A pool belongs to one loaded asset. The actor owns its private tint variants
// and any hair fringe. Neither source materials nor shared colors are mutated.
export function bindActorMaterials(meshes:readonly Mesh[],studio:boolean,pool?:ActorMaterialPool,cachePasses=false) {
  const owned = new Set<Material>()
  const colors = new Map<MeshStandardMaterial,Color>()
  const slots: Slot[]=[]
  function copy<T extends Material>(source:T):T {
    const m=source.clone()
    if(cachePasses)characterMaterial(m)
    if(studio && m instanceof MeshStandardMaterial)applyStudio(m,inferSurface(m))
    return m
  }
  function local(source:Material) {
    const m=copy(source)
    owned.add(m)
    if(m instanceof MeshStandardMaterial)colors.set(m,m.color.clone())
    return m
  }
  const anchor = pool && meshes.length ? (new Material() as Material & {id:number}).id : 0
  let index = 0
  for(const mesh of meshes){
    const rank = anchor + index++ / (2 * meshes.length)
    const source=mesh.material
    const fringe=studio && source instanceof MeshStandardMaterial &&
      source.alphaTest>0 && inferSurface(source)==='hair'
    if(pool && source instanceof MeshStandardMaterial && source.type==='MeshStandardMaterial' &&
        !source.transparent && source.depthWrite && !fringe){
      let base=pool.get(source)
      if(!base)pool.set(source,base=copy(source))
      mesh.material=base
      const slot={mesh,base}
      slots.push(slot)
      ranks.set(mesh,{rank,slot})
    }else{
      mesh.material=Array.isArray(source)?source.map(local):local(source)
      if(pool) ranks.set(mesh,{rank,local:mesh.material})
      if(fringe&&mesh.material instanceof MeshStandardMaterial)
        owned.add(characterMaterial(feather(mesh,mesh.material),mesh.material))
    }
  }
  let tinted=false
  return {
    update(overrides?:Readonly<Record<string,number>>, contributor=false){
      for(const [m,original] of colors){
        const value=overrides?.[m.name]
        if(typeof value==='number')m.color.setHex(value)
        else m.color.copy(original)
      }
      if(!contributor&&!overrides&&!tinted)return
      tinted=false
      for(const slot of slots){
        const value=overrides?.[slot.base.name]
        // Probe guests cannot share a receiver's cube-sampling shader. Reuse
        // the private tint slot without replacing the actor or its animation.
        if(contributor||typeof value==='number'){
          if(!slot.tint)owned.add(slot.tint=copy(slot.base))
          if(typeof value==='number')slot.tint.color.setHex(value)
          else slot.tint.color.copy(slot.base.color)
          slot.mesh.material=slot.tint
          tinted=true
        }else slot.mesh.material=slot.base
      }
    },
    dispose(){
      owned.forEach(retireCharacterMaterial)
      owned.clear()
      if(pool)for(const mesh of meshes)ranks.delete(mesh)
    }
  }
}
