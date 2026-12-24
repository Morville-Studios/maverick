import type {Skeleton} from 'three'

// Scoped to one engine-owned clone. Three schedules a skeleton update once per
// render, so drawing another camera normally uploads the entire palette again.
// Snapshot all matrix inputs (including attachments), never the actor's clock.
export function cacheSkinUpdates(skin:Skeleton){
  const refresh=skin.update.bind(skin)
  const snapshot=new Float64Array(32*skin.bones.length)
  let valid=false
  let palette=skin.boneMatrices
  let texture=skin.boneTexture
  skin.update=()=>{
    let dirty=!valid||palette!==skin.boneMatrices||texture!==skin.boneTexture
    for(let i=0;i<skin.bones.length;i++){
      const world=skin.bones[i].matrixWorld.elements,inverse=skin.boneInverses[i].elements
      const offset=i*32
      if(!dirty)for(let j=0;j<16;j++){
        if(world[j]!==snapshot[offset+j]||inverse[j]!==snapshot[offset+j+16]){
          dirty=true
          break
        }
      }
      if(dirty){
        snapshot.set(world,offset)
        snapshot.set(inverse,offset+16)
      }
    }
    if(!dirty)return
    valid=false
    refresh()
    palette=skin.boneMatrices
    texture=skin.boneTexture
    valid=true
  }
}
