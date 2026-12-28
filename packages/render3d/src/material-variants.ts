import {MeshStandardMaterial,type Mesh} from 'three'
import {materialLayout,type MaterialProgram3D} from './material-program.js'

/** Active and parked layouts belong to one mesh and share Three's programs.
 * A parked material never stores a borrowed texture or an effect binding. */
export class MaterialVariants {
  private readonly slots=new Map<Mesh,Map<string,MeshStandardMaterial>>()
  select(mesh:Mesh,program?:MaterialProgram3D){
    let entries=this.slots.get(mesh)
    if(!program?.layers.length||program.enabled===false||program.lighting||program.shader||program.texture||
      program.opacity!==undefined&&program.opacity!==1){
      this.release(mesh)
      return
    }
    const key=materialLayout(program)
    if(!entries){
      if(this.slots.size>=64)return
      this.slots.set(mesh,entries=new Map())
      entries.set(key,mesh.material as MeshStandardMaterial)
      return
    }
    const retained=entries.get(key)
    if(retained)entries.delete(key)
    if(entries.size>=4){
      const oldest=entries.keys().next().value!
      entries.get(oldest)!.dispose()
      entries.delete(oldest)
    }
    const selected=retained??new MeshStandardMaterial()
    entries.set(key,selected)
    mesh.material=selected
  }
  release(mesh:Mesh){
    const entries=this.slots.get(mesh)
    if(!entries)return
    for(const material of entries.values())if(material!==mesh.material)material.dispose()
    this.slots.delete(mesh)
  }
}
