import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,Quaternion,Vector3} from 'three'
import {bounded,point} from './particles.js'
import {add,length,mul} from './rig-math.js'
import type {SurfaceMark3D} from './surface-marks.js'
import type {Vec3} from './scene.js'

export interface DecalMaterial3D {
  /** Linear RGB and world-space normal. */
  color:Vec3
  normal:Vec3
  roughness:number
  metallic:number
  occlusion:number
  emission:Vec3
}
export interface MarkReceiver3D {
  id:string
  /** Indexed triangles in world coordinates. Counter-clockwise front faces. */
  positions:Float32Array
  indices:Uint32Array|Uint16Array
  material?:Partial<DecalMaterial3D>
}
export interface ProjectedMark3D extends SurfaceMark3D {
  depth:number
  receivers?:readonly string[]
  channels?:Partial<DecalMaterial3D>
  amount?:number
}

export function blendDecal3D(base:DecalMaterial3D,channels:Partial<DecalMaterial3D>,amount=1):DecalMaterial3D{
  bounded(amount,0,1,'decal blend')
  const result={...base}
  if(!amount)return result
  for(const k of ['roughness','metallic','occlusion'] as const){
    const value=channels[k]
    if(value!==undefined)result[k]=base[k]+(bounded(value,0,1,k)-base[k])*amount
  }
  for(const k of ['normal','color','emission'] as const){
    const value=channels[k]
    if(value===undefined)continue
    const v=add(mul(base[k],1-amount),mul(point(value),amount))
    if(k==='normal'){
      if(length(v)<1e-9)throw RangeError('Degenerate decal normal')
      result[k]=mul(v,1/length(v))
    }else result[k]=v
  }
  return result
}

function clip(points:Vector3[],axis:'x'|'y'|'z',sign:number,extent:number){
  const result:Vector3[]=[]
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    const da=a[axis]*sign-extent,db=b[axis]*sign-extent
    if(da<=0)result.push(a)
    if((da>0)!==(db>0))result.push(a.clone().lerp(b,da/(da-db)))
  }
  return result
}

/** Clip against the same six planes on every receiver. Adjacent triangles thus
 * use identical projection coordinates at joins, regardless of material. */
export function projectMark3D(mark:ProjectedMark3D,receivers:readonly MarkReceiver3D[]){
  const [w,h]=mark.size,d=mark.depth
  for(const n of [w,h,d])bounded(n,1e-6,1e6,'projector size')
  const center=new Vector3(...point(mark.position)),axis=new Vector3(...point(mark.normal))
  if(!axis.lengthSq())throw RangeError('Invalid projector normal')
  const z=new Vector3(0,0,1)
  const q=new Quaternion().setFromUnitVectors(z,axis.normalize()).multiply(
    new Quaternion().setFromAxisAngle(z,bounded(mark.angle??0,-1e8,1e8,'angle')))
  const inverse=q.clone().invert()
  return receivers.flatMap(r=>{
    if(mark.receivers&&!mark.receivers.includes(r.id))return []
    const xyz:number[]=[],normals:number[]=[],uv:number[]=[]
    const {indices,positions}=r
    if(indices.length%3||positions.length%3||indices.some(i=>i>=positions.length/3))throw RangeError('Invalid receiver triangles')
    const read=(i:number)=>new Vector3().fromArray(positions,indices[i]*3).sub(center).applyQuaternion(inverse)
    for(let i=0;i<indices.length;i+=3){
      const a=read(i),b=read(i+1),c=read(i+2)
      const face=b.clone().sub(a).cross(c.clone().sub(a))
      if(face.z<=1e-12)continue
      face.normalize().applyQuaternion(q)
      let poly=[a,b,c]
      for(const sign of [1,-1]){
        poly=clip(poly,'x',sign,w/2)
        poly=clip(poly,'y',sign,h/2)
        poly=clip(poly,'z',sign,d/2)
      }
      const normal=blendDecal3D({color:[1,1,1],roughness:1,metallic:0,emission:[0,0,0],occlusion:1,
        normal:face.toArray(),...r.material},mark.channels??{},mark.amount).normal
      for(let j=1;j+1<poly.length;j++)for(const p of [poly[0],poly[j],poly[j+1]]){
        uv.push(p.x/w+.5,p.y/h+.5)
        xyz.push(...p.clone().applyQuaternion(q).add(center).toArray())
        normals.push(...normal)
      }
    }
    return xyz.length?[{id:r.id,xyz,normals,uv,material:r.material}]:[]
  })
}

/** @internal */
export function projectedMeshes(mark:ProjectedMark3D,receivers:readonly MarkReceiver3D[],opacity:number){
  return projectMark3D(mark,receivers).map(({xyz,uv,normals,material})=>{
    const geometry=new BufferGeometry()
      .setAttribute('position',new Float32BufferAttribute(xyz,3))
      .setAttribute('normal',new Float32BufferAttribute(normals,3))
      .setAttribute('uv',new Float32BufferAttribute(uv,2))
    const m=new MeshStandardMaterial({color:mark.color??0xffffff,transparent:opacity<1,opacity,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
    const channels=blendDecal3D({color:[m.color.r,m.color.g,m.color.b],normal:[0,0,1],roughness:1,metallic:0,
      emission:[0,0,0],occlusion:1,...material},mark.channels??{},mark.amount)
    m.roughness=channels.roughness
    m.metalness=channels.metallic
    m.color.fromArray(channels.color)
    m.emissive.fromArray(channels.emission)
    if(channels.occlusion!==1)m.onBeforeCompile=shader=>{
      shader.uniforms.decalAO={value:channels.occlusion}
      shader.fragmentShader='uniform float decalAO;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',
        '#include <aomap_fragment>\n reflectedLight.indirectDiffuse*=decalAO;')
    }
    const mesh=new Mesh(geometry,m)
    mesh.visible=false
    return mesh
  })
}
