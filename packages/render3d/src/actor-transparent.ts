import {DoubleSide,InstancedBufferGeometry,Matrix4,SkinnedMesh,Vector4,
  type Camera,type Object3D} from 'three'
import type {CastBatch,Part} from './actor-cast-batch.js'
import {batchShader} from './actor-batch-shader.js'
import {rigidWeights,weightLanes} from './actor-vertex.js'

interface Item {layer:TransparentPart;slot:number;z:number;id:number}
const projection=new Matrix4(),center=new Vector4()
const limit=64

// Reuse the geometry across runs. Each draw has its own material so Three
// uploads its slot list even when a long run spans several draws.
export class TransparentPart {
  private geometry=new InstancedBufferGeometry()
  private runs:{mesh:Part;slots:Int32Array;size:number}[]=[]
  private lanes:number
  private rigid:boolean
  used=0
  constructor(private batch:CastBatch,private part:Part,private index:number){
    const g=this.geometry,source=part.geometry
    g.index=source.index
    g.attributes={...source.attributes}
    g.morphAttributes=source.morphAttributes
    g.morphTargetsRelative=true
    this.lanes=weightLanes(g)
    this.rigid=rigidWeights(g)
  }

  private create(){
    const {part,batch,index,geometry}=this
    const material=part.material.clone(),slots=new Int32Array(limit)
    batchShader(part.material,material,batch.poses.map,batch.instances.map,batch.offsets[index],
      this.lanes,part.morphTargetInfluences?.length??0,slots,false,this.rigid)
    const mesh=new SkinnedMesh(geometry,material)
    mesh.bind(part.skeleton,part.bindMatrix)
    mesh.frustumCulled=false
    mesh.boundingSphere=part.boundingSphere
    const run={mesh,slots,size:0}
    mesh.onBeforeRender=()=>{geometry.instanceCount=run.size}
    this.runs.push(run)
    return run
  }

  draw(items:Item[],start:number,end:number){
    const run=this.runs[this.used++]??this.create()
    run.size=end-start
    for(let i=start;i<end;i++)run.slots[i-start]=items[i].slot
    run.mesh.renderOrder=start+1
    run.mesh.receiveShadow=this.part.receiveShadow
    return run.mesh
  }
  dispose(){
    this.geometry.dispose()
    for(const {mesh} of this.runs)mesh.material.dispose()
    this.runs.length=0
  }
}

// Compact actors all have groupOrder and renderOrder zero. Reproduce Three's
// projected sphere center sort, including its object ID tie breaker. Never
// move a draw past a different part, even when they share an asset.
export function submitTransparent(groups:CastBatch[],camera:Camera,objects:Object3D[]){
  const items:Item[]=[]
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  for(const batch of groups){
    if(!batch.ordered)return false
    for(const index of batch.alpha){
      const first=batch.originals[0][index],m=first.material
      if(m.side===DoubleSide&&!m.forceSinglePass)return false
      let layer=batch.layers.get(index)
      if(!layer)batch.layers.set(index,layer=new TransparentPart(batch,first,index))
      layer.used=0
      for(let slot=0;slot<batch.count;slot++){
        const part=batch.originals[slot][index]
        if(!part.boundingSphere||!part.material.color.equals(m.color)||part.receiveShadow!==first.receiveShadow)return false
        const {x,y,z}=part.boundingSphere.center
        center.set(x,y,z,1).applyMatrix4(part.matrixWorld).applyMatrix4(projection)
        items.push({layer,slot,z:center.z,id:part.id})
      }
    }
  }
  items.sort((a,b)=>b.z-a.z||a.id-b.id)
  for(let i=0;i<items.length;){
    const {layer}=items[i],start=i
    while(i<items.length&&i-start<limit&&items[i].layer===layer)i++
    objects.push(layer.draw(items,start,i))
  }
  return true
}
