import { BufferAttribute, BufferGeometry, Mesh, Quaternion, SkinnedMesh, Vector3 } from 'three'

import type {GeometrySample3D, PoseSample3D} from './pose-sample.js'
export type {GeometrySample3D, PoseSample3D} from './pose-sample.js'

function check(buffer: Float32Array, length: number) {
  if (!(buffer instanceof Float32Array) || buffer.length !== length) throw RangeError('Wrong sample buffer size')
}

export function samplePose(asset:string, mesh:number, object:Mesh, into?:PoseSample3D):PoseSample3D {
  if(!(object instanceof SkinnedMesh)) throw RangeError('Expected a skinned mesh at '+mesh+' on '+asset)
  const {bones, boneInverses}=object.skeleton, n=bones.length
  const result=into??{
    asset, mesh, joints:Object.freeze(bones.map(b=>b.name)),
    translations:new Float32Array(n*3), rotations:new Float32Array(n*4), scales:new Float32Array(n*3),
    worldMatrices:new Float32Array(n*16), worldRotations:new Float32Array(n*4),
    inverseBindMatrices:new Float32Array(n*16), palette:new Float32Array(n*16)
  }
  if(result.asset!==asset||result.mesh!==mesh||result.joints.length!==n||bones.some((b,i)=>b.name!==result.joints[i]))
    throw Error('Stale pose sample binding on '+asset)
  check(result.translations,n*3)
  check(result.rotations,n*4)
  check(result.scales,n*3)
  check(result.worldMatrices,n*16)
  check(result.worldRotations,n*4)
  check(result.inverseBindMatrices,n*16)
  check(result.palette,n*16)
  const orientation=new Quaternion()
  object.skeleton.update()
  // The renderer may pad this array to a square bone texture.
  result.palette.set(object.skeleton.boneMatrices.subarray(0,n*16))
  for(let i=0;i<n;i++){
    const bone=bones[i]
    bone.position.toArray(result.translations,i*3)
    bone.quaternion.toArray(result.rotations,i*4)
    bone.scale.toArray(result.scales,i*3)
    bone.matrixWorld.toArray(result.worldMatrices,i*16)
    orientation.copy(bone.quaternion)
    for(let p=bone.parent;p;p=p.parent)orientation.premultiply(p.quaternion)
    orientation.normalize().toArray(result.worldRotations,i*4)
    boneInverses[i].toArray(result.inverseBindMatrices,i*16)
  }
  return result
}

export function sampleGeometry(asset:string, mesh:number, object:Mesh, into?:GeometrySample3D):GeometrySample3D {
  if(!object)throw RangeError('Missing mesh '+mesh+' on '+asset)
  const count=object.geometry.getAttribute('position').count
  const index=object.geometry.getIndex()
  const morphs=object.morphTargetDictionary??{}
  const weights=object.morphTargetInfluences??[]
  const result=into??{
    ...(index?{indices:new Uint32Array(index.count)}:{}),
    asset, mesh, positions:new Float32Array(count*3), normals:new Float32Array(count*3),
    morphs:Object.freeze({...morphs}), weights:new Float32Array(weights.length)
  }
  if(result.asset!==asset||result.mesh!==mesh||Object.keys(morphs).some(key=>morphs[key]!==result.morphs[key]))
    throw Error('Stale geometry sample binding on '+asset)
  if(result.indices){
    if(!index||index.count!==result.indices.length)throw Error('Stale geometry topology on '+asset)
    result.indices.set(index.array)
  }
  check(result.positions,count*3)
  check(result.normals,count*3)
  check(result.weights,weights.length)
  result.weights.set(weights)
  const position=new Vector3()
  for(let i=0;i<count;i++)
    object.getVertexPosition(i,position).applyMatrix4(object.matrixWorld).toArray(result.positions,i*3)
  // Temporary CPU view of caller storage. Do not mutate the shared render mesh.
  const geometry=new BufferGeometry()
  geometry.setIndex(index)
  geometry.setAttribute('position',new BufferAttribute(result.positions,3))
  geometry.setAttribute('normal',new BufferAttribute(result.normals,3))
  geometry.computeVertexNormals()
  return result
}
