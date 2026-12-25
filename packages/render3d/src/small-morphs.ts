import { BufferAttribute, BufferGeometry, DynamicDrawUsage, type Mesh, type Scene } from 'three'

// A small cast with several morph counts otherwise compiles a distinct shader
// per count for both color and depth. Resolve position deltas once per pose,
// before skinning. The original geometry stays authoritative for sampling.
const casts=new WeakMap<Scene,SmallMorphs>()
const xyz=(a:unknown):a is BufferAttribute=>a instanceof BufferAttribute&&
  a.array instanceof Float32Array&&a.itemSize===3&&!a.normalized

function prepare(mesh:Mesh){
  const source=mesh.geometry,base=source.attributes.position,targets=source.morphAttributes.position
  if(Object.values(source.attributes).some(a=>!(a instanceof BufferAttribute))||
    !source.morphTargetsRelative||!xyz(base)||!targets?.length||
    source.morphAttributes.normal||source.morphAttributes.color||
    targets.length!==mesh.morphTargetInfluences?.length||
    !targets.every(a=>xyz(a)&&a.count===base.count))return
  // Own every GPU buffer so retiring this view cannot invalidate a sibling.
  const geometry=new BufferGeometry()
  for(const [key,a] of Object.entries(source.attributes))geometry.setAttribute(key,a.clone())
  if(source.index)geometry.setIndex(source.index.clone())
  for(const g of source.groups)geometry.addGroup(g.start,g.count,g.materialIndex)
  geometry.setDrawRange(source.drawRange.start,source.drawRange.count)
  const position=geometry.getAttribute('position') as BufferAttribute
  position.setUsage(DynamicDrawUsage)
  const channels=targets
  const weights=new Float32Array(targets.length)
  function update(){
    const pose=mesh.morphTargetInfluences!
    if(!weights.some((v,i)=>v!==Math.fround(pose[i])))return
    weights.set(pose)
    const out=position.array
    out.set(base.array)
    for(let i=0;i<weights.length;i++){
      const weight=weights[i]
      if(!weight)continue
      const delta=channels[i].array
      for(let j=0;j<out.length;j++)out[j]+=Math.fround(delta[j]*weight)
    }
    position.needsUpdate=true
  }
  return {mesh,source,geometry,update}
}

export class SmallMorphs {
  private entries=new Map<Mesh,NonNullable<ReturnType<typeof prepare>>>()
  constructor(scene:Scene){casts.set(scene,this)}
  sync(meshes:Mesh[]){
    let vertices=0,work=0
    for(const mesh of meshes){
      const count=mesh.geometry.attributes.position.count
      vertices+=count
      work+=count*mesh.morphTargetInfluences!.length
    }
    if(vertices>131072||work>524288){this.dispose();return}
    for(const [mesh,item] of this.entries)if(!meshes.includes(mesh)){
      item.geometry.dispose()
      this.entries.delete(mesh)
    }
    for(const mesh of meshes)if(!this.entries.has(mesh)){
      const item=prepare(mesh)
      if(item)this.entries.set(mesh,item)
    }
  }
  draw(draw:()=>void){
    try{
      for(const item of this.entries.values()){
        item.update()
        item.mesh.geometry=item.geometry
      }
      draw()
    }finally{
      for(const item of this.entries.values())item.mesh.geometry=item.source
    }
  }
  dispose(){
    for(const item of this.entries.values())item.geometry.dispose()
    this.entries.clear()
  }
}

export function drawSmallCast(scene:Scene,draw:()=>void){
  const cast=casts.get(scene)
  if(cast)cast.draw(draw)
  else draw()
}
