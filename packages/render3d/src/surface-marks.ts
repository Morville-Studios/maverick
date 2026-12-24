import {
  BufferGeometry, CircleGeometry, Color, DoubleSide, Float32BufferAttribute,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry,
  SRGBColorSpace, Texture, Vector3
} from 'three'
import type {Vec3} from './scene.js'
import {bounded,point,WorldEffect3D} from './particles.js'
import {NavigationMesh3D,type NavigationMeshOptions3D} from './navigation-mesh.js'

/** An indexed, shaded terrain surface matching its world-space navigation mesh. */
export class TerrainSurface3D extends WorldEffect3D {
  readonly navigation:NavigationMesh3D
  #mesh:Mesh<BufferGeometry,MeshStandardMaterial>
  constructor(input:NavigationMeshOptions3D|{terrain:NavigationMeshOptions3D;navigation:NavigationMesh3D},color=0x7a9761){
    super()
    bounded(color,0,0xffffff,'terrain color',true)
    const data='terrain' in input?input.terrain:input
    this.navigation='terrain' in input?input.navigation:new NavigationMesh3D(data)
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(data.vertices.flat(),3))
    geometry.setIndex(data.triangles.flat())
    geometry.computeVertexNormals()
    const mesh=this.#mesh=new Mesh(geometry,new MeshStandardMaterial({color,side:DoubleSide}))
    mesh.receiveShadow=true
    this.add(mesh)
  }
  protected release(){this.#mesh.geometry.dispose();this.#mesh.material.dispose()}
}

export interface SurfaceMark3D {
  position:Vec3
  normal:Vec3
  /** Width and length in metres. */
  size:readonly [number,number]
  angle?:number
  color?:number
  start:number
  lifetime:number
}
export interface SurfaceMarkOptions3D {
  capacity?:number
  /** Borrowed decoded artwork. Keep it valid for the batch lifetime. */
  image?:HTMLImageElement|HTMLCanvasElement|ImageBitmap
  opacity?:number
}

/** Tangent decals for footprints, impact marks and trails. Keep each mark
 * smaller than the receiving patch. Marks do not wrap around corners.
 */
export class SurfaceMarks3D extends WorldEffect3D {
  #batch:InstancedMesh<BufferGeometry,MeshBasicMaterial>
  #marks:SurfaceMark3D[]=[]
  #capacity:number
  #next=0
  #pose=new Object3D()
  #forward=new Vector3(0,0,1)
  #normal=new Vector3()
  #color=new Color()

  constructor({capacity=256,image,opacity=.9}:SurfaceMarkOptions3D={}){
    super()
    this.#capacity=bounded(capacity,1,8192,'mark capacity',true)
    bounded(opacity,0,1,'mark opacity')
    const map=image?new Texture(image):null
    if(map){map.colorSpace=SRGBColorSpace;map.needsUpdate=true}
    const geometry=map?new PlaneGeometry(1,1):new CircleGeometry(.5,16)
    const material=new MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
    this.#batch=new InstancedMesh(geometry,material,capacity)
    this.#batch.count=0
    this.#batch.raycast=()=>{}
    this.add(this.#batch)
  }

  get activeCount(){return this.#batch.count}
  clear(){this.live();this.#marks=[];this.#next=this.#batch.count=0}

  /** At capacity the oldest insertion is replaced, including during replay. */
  stamp({position,normal,size,angle=0,color=0x543b28,start,lifetime}:SurfaceMark3D){
    this.live()
    if(size.length!==2||!size.every(v=>Number.isFinite(v)&&v>0)||!Number.isFinite(angle)||
      Math.hypot(...normal)<1e-8)throw new RangeError('Invalid surface mark')
    bounded(start,0,1e9,'start')
    bounded(lifetime,1e-6,1e9,'lifetime')
    bounded(color,0,0xffffff,'mark color',true)
    this.#marks[this.#next]={position:point(position),normal:point(normal),size:[...size],angle,color,start,lifetime}
    this.#next=(this.#next+1)%this.#capacity
  }

  /** Project onto the highest surface below the supplied point. Holes remain unmarked. */
  stampGround(surface:NavigationMesh3D,mark:Omit<SurfaceMark3D,'normal'>):boolean{
    this.live()
    const [x,y,z]=point(mark.position)
    const hit=surface.surfaceAt(x,z,y)
    if(!hit)return false
    this.stamp({...mark,position:[x,hit.y,z],normal:hit.normal})
    return true
  }

  update(seconds:number){
    this.live()
    bounded(seconds,0,1e9,'mark time')
    const batch=this.#batch,pose=this.#pose
    batch.count=0
    for(let i=0;i<this.#marks.length;i++){
      const m=this.#marks[(this.#next+i)%this.#marks.length]
      if(seconds<m.start||seconds>=m.start+m.lifetime)continue
      const normal=this.#normal.set(...m.normal).normalize()
      pose.position.set(...m.position).addScaledVector(normal,.0005)
      pose.quaternion.setFromUnitVectors(this.#forward,normal)
      pose.rotateZ(m.angle!)
      pose.scale.set(m.size[0],m.size[1],1)
      pose.updateMatrix()
      batch.setColorAt(batch.count,this.#color.setHex(m.color!))
      batch.setMatrixAt(batch.count++,pose.matrix)
    }
    batch.instanceMatrix.needsUpdate=true
    if(batch.instanceColor)batch.instanceColor.needsUpdate=true
    batch.computeBoundingSphere()
  }
  protected release(){
    this.#marks=[]
    this.#batch.count=0
    this.#batch.geometry.dispose()
    this.#batch.material.map?.dispose()
    this.#batch.material.dispose()
    this.#batch.dispose()
  }
}
