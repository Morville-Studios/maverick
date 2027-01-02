import {DataArrayTexture,DataTexture,FloatType,Group,InstancedBufferAttribute,InstancedBufferGeometry,Matrix3,Matrix4,
  MeshStandardMaterial,RGBAFormat,SkinnedMesh,type Camera,type Object3D} from 'three'
import type {Actor3D} from './scene.js'
import {characterMaterial} from './character-passes.js'
import {InstanceTransforms,morphMask,weightLanes,writeAffinePalette,writeJointTranslation,rigidWeights,translationOnly} from './actor-vertex.js'
import {TransparentPart} from './actor-transparent.js'
import {ActorMotionRow} from './actor-motion-row.js'
import {ActorShapeCache} from './actor-shape-cache.js'
import {batchShader,compactCastSize} from './actor-batch-shader.js'

export type Part=SkinnedMesh<import('three').BufferGeometry,MeshStandardMaterial>
export interface Entry {root:Object3D;parts:Part[];spec:Actor3D}

// Equal-length morph readers share a shader when they start in the same
// RGBA lane. Pair complementary tails without padding or reordering draws.
export function morphOffsets(parts:Part[],start:number,align:boolean){
  const lengths=parts.map(p=>p.morphTargetInfluences?.length??0)
  const order=lengths.map((_,i)=>i)
  if(align){
    const lanes:number[][]=[[],[],[],[]]
    for(const i of order)lanes[lengths[i]%4].push(i)
    order.length=0
    order.push(...lanes[0])
    while(lanes[1].length&&lanes[3].length)order.push(lanes[1].pop()!,lanes[3].pop()!)
    order.push(...lanes[2],...lanes[1],...lanes[3])
  }
  const offsets:number[]=[]
  for(const i of order){offsets[i]=start;start+=lengths[i]}
  return offsets
}
const identity=new Matrix4(),modelView=new Matrix4(),normal=new Matrix3()
// Layer and expression overrides affect the palette even at identical clip times.
const signature=(spec:Actor3D)=>spec.clipLayers||spec.clipOrder||spec.jointOffsets||spec.morphs||
  spec.morphOffsets||spec.meshMorphs||spec.motions||spec.blend
  ? JSON.stringify(['layers',spec.rotation,spec.scale,spec.motion,spec.clipOrder,spec.clipLayers,
    spec.jointOffsets,spec.morphs,spec.morphOffsets,spec.meshMorphs,spec.motions,spec.blend])
  : JSON.stringify([spec.rotation??null,spec.scale??1,
  spec.motion?.clip,spec.motion?.seconds,spec.motion?.loop!==false])

function texture(width:number,height:number){
  const data=new Float32Array(width*height*4)
  const map=new DataTexture(data,width,height,RGBAFormat,FloatType)
  return {map,data}
}

export class CastBatch {
  readonly group=new Group()
  readonly transforms:InstanceTransforms
  readonly instances
  readonly layerHeight:number
  readonly poses
  readonly bones:number
  readonly rows=new Map<string,number>()
  readonly meshes:(Part|undefined)[]=[]
  readonly originals:Part[][]
  readonly offsets:number[]
  readonly transparent=new Map<Part,MeshStandardMaterial>()
  readonly placements:ActorMotionRow[]=[]
  readonly alpha:number[]=[]
  readonly setTranslation:((enabled:boolean)=>void)[]=[]
  readonly capacity:number
  readonly compact:boolean
  readonly packed:boolean
  private readonly shapes=new ActorShapeCache()
  private submitEarly=false
  readonly layers=new Map<number,TransparentPart>()
  ordered=false
  ready=false
  #preparedScope?:object
  constructor(readonly count:number,entries:Entry[],align=false){
    this.originals=entries.map(e=>e.parts)
    const template=this.originals[0]
    this.compact=count>=compactCastSize&&entries.every(({root,parts})=>{
      const nodes=new Set<Object3D>()
      let safe=true
      root.traverse(node=>{
        nodes.add(node)
        if(!node.visible||node.renderOrder!==0||node.layers.mask!==1||
          !(node.isObject3D&&['Object3D','Bone','Group','SkinnedMesh'].includes(node.type)))safe=false
      })
      return safe&&parts[0].skeleton.bones.every(b=>nodes.has(b))&&parts.every(p=>p.bindMode==='attached'&&(!p.material.transparent||!p.children.length))
    })
    this.bones=template[0].skeleton.bones.length
    // WebGL2 guarantees 256 layers. Upload only layers with new samples.
    // Layered actors usually have independent poses. Pack full affine
    // matrices for small casts. Large crowds keep sharing basis rows.
    this.packed=count<64&&entries.some(({spec})=>spec.clipLayers?.length||spec.jointOffsets||spec.blend)
    this.layerHeight=this.packed?1:count<=256?2:count<=512?4:8
    this.capacity=256*this.layerHeight
    const stride=template.reduce((n,p)=>n+(p.morphTargetInfluences?.length??0),12*this.bones)
    const width=Math.ceil(stride/4)
    const data=new Float32Array(this.capacity*width*4)
    const map=new DataArrayTexture(data,width,this.layerHeight,256)
    map.type=FloatType
    this.poses={data,map}
    this.instances=texture(this.packed?5:5+this.bones,count)
    // The shared affine pose supplies three columns. Keep the fourth
    // component of each translation texel initialized across pose reuse.
    if(!this.packed&&count<compactCastSize){
      const row=4*this.instances.map.image.width
      for(let start=0;start<count*row;start+=row)
        for(let joint=0;joint<this.bones;joint++)this.instances.data[start+20+4*joint+3]=1
    }
    this.transforms=new InstanceTransforms(count)
    this.offsets=morphOffsets(template,12*this.bones,align)
    for(const [index,source] of template.entries()){
      const offset=this.offsets[index]
      // Transparent parts keep their original sorted submission. Never build
      // a second geometry or instanced tint buffer for them.
      if(source.material.transparent){
        this.alpha.push(this.meshes.length)
        this.meshes.push(undefined)
        continue
      }
      const geometry=new InstancedBufferGeometry()
      geometry.instanceCount=count
      geometry.index=source.geometry.index
      geometry.attributes={...source.geometry.attributes}
      geometry.morphAttributes=source.geometry.morphAttributes
      geometry.morphTargetsRelative=true
      const mask=morphMask(geometry)
      if(mask)geometry.setAttribute('hasMorph',mask)
      const colors=new Float32Array(3*count)
      geometry.setAttribute('batchTint',new InstancedBufferAttribute(colors,3))
      const material=characterMaterial(source.material.clone(),source.material)
      material.color.setHex(0xffffff)
      this.setTranslation.push(batchShader(source.material,material,this.poses.map,this.instances.map,offset,weightLanes(geometry),source.morphTargetInfluences?.length??0,undefined,!!mask,rigidWeights(geometry),this.packed,colors))
      const mesh=new SkinnedMesh(geometry,material)
      mesh.frustumCulled=false
      mesh.bind(source.skeleton,source.bindMatrix)
      mesh.receiveShadow=source.receiveShadow
      // Let the driver start the first large draw while Three prepares the
      // remaining parts and sorted transparency. flush never waits for the GPU.
      if(this.compact&&count>=64&&!this.group.children.length){
        mesh.onAfterRender=renderer=>{
          if(this.submitEarly){
            this.submitEarly=false
            renderer.getContext().flush()
          }
        }
      }
      this.group.add(mesh)
      this.transforms.attach(geometry)
      this.meshes.push(mesh)
    }
  }

  prepare(entries:Entry[],camera:Camera,fast=false,renderer?:import('three').WebGLRenderer,scope?:object){
    // Packed translations are world-space. Moving a root invalidates its row.
    const keys=entries.map(e=>this.packed?signature(e.spec)+'@'+e.root.matrixWorld.elements.join(','):signature(e.spec))
    const pinned=new Set(keys),rows=this.rows
    const instanceWidth=this.instances.data.length/entries.length
    const poseWidth=this.poses.data.length/this.capacity
    let translate=this.compact&&entries[0].parts[0].bindMatrix.equals(identity)
    // Reject incompatible new poses before mutating any resident GPU rows.
    if(fast)for(let j=0;j<entries.length;j++)if(!rows.has(keys[j])){
      entries[j].root.updateMatrixWorld(true)
      if(!compatible(entries[j].parts))return false
    }
    const changed=new Set<number>()
    for(let j=0;j<entries.length;j++){
      const {parts}=entries[j],mesh=parts[0],skeleton=mesh.skeleton
      const key=keys[j]
      let row=rows.get(key)
      const reuse=row!==undefined
      const data=this.instances.data,start=j*instanceWidth
      if(fast&&row!==undefined){
        const {x,y,z}=entries[j].root.position
        const world=this.placements[row].place(x,y,z,data,start+20)
        mesh.matrixWorld.copy(world)
        mesh.bindMatrixInverse.copy(world).invert()
        for(const k of this.alpha){
          parts[k].matrixWorld.copy(world)
          parts[k].bindMatrixInverse.copy(mesh.bindMatrixInverse)
        }
      }
      if(row===undefined){
        skeleton.update()
        const palette=skeleton.boneMatrices
        row=rows.size
        if(row===this.capacity){
          for(const [candidate,slot] of rows)if(!pinned.has(candidate)){
            row=slot
            rows.delete(candidate)
            break
          }
        }
        rows.set(key,row)
        changed.add(row)
        if(this.compact&&!this.packed)this.placements[row]=new ActorMotionRow(entries[j].root,mesh)
        const data=this.poses.data
        let offset=row*poseWidth
        if(this.packed)writeAffinePalette(data,offset,palette,this.bones)
        else for(let k=0;k<this.bones;k++){
          for(let x=0;x<12;x++)data[offset++]=palette[k*16+x]
        }
        for(let i=0;i<parts.length;i++){
          const weights=parts[i].morphTargetInfluences
          if(weights)data.set(weights,row*poseWidth+this.offsets[i])
        }
      }
      translate=translate&&translationOnly(mesh.matrixWorld)&&translationOnly(mesh.bindMatrixInverse)&&mesh.bindMatrix.equals(identity)
      mesh.matrixWorld.toArray(data,start)
      data[start+16]=row
      // Feeds share one immutable pose. Model-view transforms below still
      // depend on the lens, while joint translations and tint do not.
      if((fast||scope&&scope===this.#preparedScope)&&reuse)continue
      if(!this.packed)for(let k=0;k<this.bones;k++){
        const i=start+20+4*k
        if(reuse){
          writeJointTranslation(data,i,skeleton.bones[k].matrixWorld,skeleton.boneInverses[k])
          continue
        }
        const palette=skeleton.boneMatrices
        data[i]=palette[k*16+12]
        data[i+1]=palette[k*16+13]
        data[i+2]=palette[k*16+14]
      }
      for(let k=0;k<parts.length;k++){
        const batch=this.meshes[k]
        if(!batch)continue
        if(j===0)batch.receiveShadow=parts[k].receiveShadow
        const tint=batch.geometry.getAttribute('batchTint'),color=parts[k].material.color
        if(tint.getX(j)!==Math.fround(color.r)||tint.getY(j)!==Math.fround(color.g)||tint.getZ(j)!==Math.fround(color.b)){
          tint.setXYZ(j,color.r,color.g,color.b)
          tint.needsUpdate=true
        }
      }
    }
    for(let j=0;j<entries.length;j++){
      const mesh=entries[j].parts[0],row=this.instances.data[j*instanceWidth+16]
      modelView.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld)
      if(translate){
        this.transforms.shift(j,mesh.bindMatrixInverse,modelView,row)
        // Spare components of the pose selector. Preserve CPU rounding for
        // transparent instances just as for opaque instances.
        for(let k=0;k<3;k++)this.instances.data[j*instanceWidth+17+k]=modelView.elements[12+k]
      }
      else this.transforms.set(j,mesh.bindMatrixInverse,modelView,normal.getNormalMatrix(modelView),row)
    }
    for(const select of this.setTranslation)select(translate)
    if(changed.size){
      const map=this.poses.map
      if(map.version)for(const row of changed)map.addLayerUpdate(Math.floor(row/this.layerHeight))
      map.needsUpdate=true
    }
    this.ordered=fast&&translate&&this.count>=64
    this.shapes.update(this,renderer)
    this.submitEarly=fast
    this.#preparedScope=scope
    this.transforms.commit(translate)
    if(!this.packed||!translate||this.alpha.length)this.instances.map.needsUpdate=true
    return true
  }
  hideSources(entries:Entry[],undo:(()=>void)[]){
    for(const [j,{parts}] of entries.entries())for(let k=0;k<parts.length;k++){
      const p=parts[k]
      if(!p.material.transparent){
        // Three caches the first drawn bound for depth sorting, even without frustum culling.
        // Anchor it on the same pose as an isolated actor before suppressing this draw.
        if(p.boundingSphere===null)p.computeBoundingSphere()
        const mask=p.layers.mask
        p.layers.mask=0
        undo.push(()=>{p.layers.mask=mask})
      }else{
        // Keep Three's global transparent sort, including intersections with unrelated props.
        const old=p.material
        let m=this.transparent.get(p)
        if(!m){
          m=old.clone()
          batchShader(old,m,this.poses.map,this.instances.map,this.offsets[k],weightLanes(p.geometry),p.morphTargetInfluences?.length??0,j,false,false,this.packed)
          this.transparent.set(p,m)
        }
        m.color.copy(old.color)
        p.material=m
        undo.push(()=>{p.material=old})
      }
    }
  }
  // Transparent meshes keep their object IDs and sort positions. Their batch
  // shader reads only the pose tables, so Three can share one skeleton update.
  submitAlpha(entries:Entry[],objects:Object3D[],undo:(()=>void)[]){
    const shared=entries[0].parts[0].skeleton
    for(const {parts} of entries)for(const k of this.alpha){
      const mesh=parts[k],old=mesh.material,skin=mesh.skeleton
      mesh.material=this.transparent.get(mesh)!
      mesh.skeleton=shared
      objects.push(mesh)
      undo.push(()=>{mesh.material=old;mesh.skeleton=skin})
    }
  }
  dispose(){
    this.shapes.dispose()
    for(const layer of this.layers.values())layer.dispose()
    this.layers.clear()
    for(const material of this.transparent.values())material.dispose()
    this.transparent.clear()
    this.group.removeFromParent()
    for(const m of this.meshes)if(m){m.geometry.dispose();m.material.dispose()}
    this.poses.map.dispose()
    this.instances.map.dispose()
  }
}

export function compatible(parts:Part[]){
  if(!parts.length||parts[0].skeleton.bones.length>256||parts[0].skeleton.bones.some(b=>!b))return false
  if(parts.some(p=>p.morphTargetInfluences?.length&&!p.geometry.morphTargetsRelative))return false
  const first=parts[0]
  return parts.every(p=>p.skeleton===first.skeleton&&p.bindMatrix.equals(first.bindMatrix)&&
    p.matrixWorld.equals(first.matrixWorld)&&p.visible&&p.material instanceof MeshStandardMaterial)
}
