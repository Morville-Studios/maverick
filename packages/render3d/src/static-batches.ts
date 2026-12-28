import {InstancedMesh, Mesh, Object3D} from 'three'

/**
 * Opt in a cell of immutable scenery. Only direct, opaque, unnamed mesh
 * children sharing geometry and material are eligible. Source transforms
 * are frozen until dispose. The caller still owns geometry and materials.
 */
export function batchScenery3D(cell:{readonly isObject3D:boolean}){
  const bins=sceneryBins(cell)
  const parent=cell as Object3D
  return applyBatches(parent,bins)
}

function sceneryBins(cell:{readonly isObject3D:boolean}){
  if(!cell?.isObject3D)throw TypeError('Expected a scenery group')
  const parent=cell as Object3D
  const bins=new Map<string,Mesh[]>()
  for(const object of parent.children){
    if(!(object instanceof Mesh)||Object.getPrototypeOf(object)!==Mesh.prototype||object.name||object.children.length||
      object.animations.length||!object.visible||!object.matrixAutoUpdate||object.renderOrder||
      !object.frustumCulled||object.layers.mask!==1||Object.keys(object.userData).length||
      object.customDepthMaterial||object.customDistanceMaterial||object.morphTargetInfluences||
      object.onBeforeRender!==Object3D.prototype.onBeforeRender||object.onAfterRender!==Object3D.prototype.onAfterRender||
      object.geometry.isInstancedBufferGeometry||Object.keys(object.geometry.morphAttributes).length||
      Math.min(object.scale.x,object.scale.y,object.scale.z)<=0)continue
    const m=object.material
    if(Array.isArray(m)||m.transparent||m.transmission||!m.depthWrite||
      !(m.isMeshStandardMaterial||m.isMeshBasicMaterial)||m.isMeshPhysicalMaterial)continue
    const key=[object.geometry.id,m.id,object.castShadow,object.receiveShadow].join('/')
    let bin=bins.get(key)
    if(!bin)bins.set(key,bin=[])
    bin.push(object)
  }
  return bins
}

/** Run the actual batching eligibility check without touching the scene. */
export function inspectScenery3D(cell:{readonly isObject3D:boolean}){
  const groups=[...sceneryBins(cell).values()].filter(g=>g.length>1)
  const included=new Set<Object3D>(groups.flat())
  const children=(cell as Object3D).children
  return {
    groups:groups.map(g=>g.map(object=>object.uuid)),
    excluded:children.filter(object=>!included.has(object)).map(object=>object.uuid)
  }
}

function applyBatches(parent:Object3D,bins:Map<string,Mesh[]>){
  const groups=new Map<InstancedMesh,Mesh[]>()
  let instances=0
  for(const items of bins.values()){
    if(items.length<2)continue
    const first=items[0]
    const batch=new InstancedMesh(first.geometry,first.material,items.length)
    batch.castShadow=first.castShadow
    batch.receiveShadow=first.receiveShadow
    items.forEach((item,i)=>{
      item.updateMatrix()
      batch.setMatrixAt(i,item.matrix)
      parent.remove(item)
    })
    batch.computeBoundingSphere()
    parent.add(batch)
    groups.set(batch,items)
    instances+=items.length
  }
  return {
    instances,batches:groups.size,
    dispose(){
      for(const [batch,items] of groups){
        batch.removeFromParent()
        batch.dispose()
        for(const mesh of items)parent.add(mesh)
      }
      groups.clear()
    }
  }
}
