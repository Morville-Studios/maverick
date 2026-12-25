import {BufferAttribute,BufferGeometry,Color,DoubleSide,InstancedMesh,LineBasicMaterial,
  LineSegments,Matrix4,Mesh,MeshBasicMaterial,DynamicDrawUsage} from 'three'
import {WorldEffect3D,bounded,point} from './particles.js'
import {length,mul} from './rig-math.js'
import type {Vec3} from './scene.js'

export interface TrailPoint3D {
  serial:number
  position:Vec3
  color:Vec3
  /** Change when a reused slot respawns. */
  generation?:number
  /** World-space ribbon width direction. */
  side?:Vec3
}
type History={generation:number,points:{p:Vec3,s:Vec3}[]}

/** One streaming draw for line trails or ribbons, plus an optional instanced head mesh.
 * Update in simulation order. Omitting a serial drops its history immediately. */
export class ParticleTrails3D extends WorldEffect3D {
  #history=new Map<number,History>()
  #capacity:number
  #samples:number
  #width:number
  #positions:BufferAttribute
  #colors:BufferAttribute
  #strip:LineSegments<BufferGeometry,LineBasicMaterial>|Mesh<BufferGeometry,MeshBasicMaterial>
  #heads?:InstancedMesh<BufferGeometry,MeshBasicMaterial>
  constructor(options:{capacity:number,samples:number,width?:number,mesh?:{positions:Float32Array,indices?:Uint32Array}}){
    super()
    this.#capacity=bounded(options.capacity,1,65536,'capacity',true)
    this.#samples=bounded(options.samples,2,1024,'samples',true)
    this.#width=bounded(options.width??0,0,1e4,'width')
    const vertices=bounded(this.#capacity*(this.#samples-1)*(this.#width?6:2),1,4194304,'trail vertices')
    const make=()=>new BufferAttribute(new Float32Array(vertices*3),3).setUsage(DynamicDrawUsage)
    this.#positions=make()
    this.#colors=make()
    const geometry=new BufferGeometry().setAttribute('position',this.#positions).setAttribute('color',this.#colors)
    geometry.setDrawRange(0,0)
    this.#strip=this.#width?new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide,vertexColors:true}))
      :new LineSegments(geometry,new LineBasicMaterial({vertexColors:true}))
    this.#strip.frustumCulled=false
    this.add(this.#strip)
    if(options.mesh){
      const {positions,indices}=options.mesh
      if(!positions.length||positions.length%3||!positions.every(Number.isFinite)||
        (indices?indices.length%3||indices.some(n=>n>=positions.length/3):positions.length%9))throw RangeError('Invalid trail mesh')
      const head=new BufferGeometry().setAttribute('position',new BufferAttribute(positions.slice(),3))
      if(indices)head.setIndex(new BufferAttribute(indices.slice(),1))
      this.#heads=new InstancedMesh(head,new MeshBasicMaterial({side:DoubleSide}),this.#capacity)
      this.#heads.count=0
      this.#heads.frustumCulled=false
      this.add(this.#heads)
    }
  }
  update(items:readonly TrailPoint3D[]){
    this.live()
    if(items.length>this.#capacity||new Set(items.map(i=>i.serial)).size!==items.length)throw RangeError('Invalid trail slots')
    const next=new Map<number,History>(),matrix=new Matrix4(),color=new Color()
    let vertex=0,index=0
    for(const {serial,generation=0,position,color:rgb,side=[0,1,0] as const} of items){
      const prior=this.#history.get(serial)
      const history=prior?.generation===generation?prior:{generation,points:[]}
      const {points}=history
      if(points.length>=this.#samples)points.shift()
      points.push({p:point(position),s:mul(point(side),.5*this.#width/(length(side)||1))})
      next.set(serial,history)
      const emit=(i:number,sign:number)=>{
        const {p,s}=points[i]
        this.#positions.setXYZ(vertex,p[0]+s[0]*sign,p[1]+s[1]*sign,p[2]+s[2]*sign)
        this.#colors.setXYZ(vertex++,...rgb)
      }
      for(let j=1;j<points.length;j++){
        emit(j-1,-1);emit(j,-1)
        if(this.#width){emit(j,1);emit(j-1,-1);emit(j,1);emit(j-1,1)}
      }
      this.#heads?.setMatrixAt(index,matrix.makeTranslation(...position))
      this.#heads?.setColorAt(index++,color.setRGB(...rgb))
    }
    this.#history=next
    this.#strip.geometry.setDrawRange(0,vertex)
    if(vertex)for(const attr of [this.#positions,this.#colors]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,vertex*3)
      attr.needsUpdate=true
    }
    if(this.#heads){
      this.#heads.count=index
      this.#heads.instanceMatrix.needsUpdate=true
      if(this.#heads.instanceColor)this.#heads.instanceColor.needsUpdate=true
    }
  }
  get activeTrails(){return this.#history.size}
  protected invalidate(){
    this.#heads?.dispose()
    for(const mesh of [this.#strip,this.#heads]){
      mesh?.geometry.dispose()
      mesh?.material.dispose()
    }
  }
  protected release(){
    this.invalidate()
    this.#history.clear()
    this.#strip.geometry.deleteAttribute('position').deleteAttribute('color')
    this.#positions=this.#colors=new BufferAttribute(new Float32Array(),3)
    this.#heads=undefined
  }
}
