import {Color,InstancedBufferAttribute,Matrix4,Vector3} from 'three'

// Foreign instanced skins cannot be captured using a single actor's transform.
export function requireCrowdData(mesh,field){
  if(mesh.isSkinnedMesh&&mesh.geometry.isInstancedBufferGeometry&&!mesh.userData[field])
    throw Error('Live crowd capture requires '+field)
}

// Capture-only expansion. Normal draws retain indexed instancing and a shared pose texture.
export function crowdPositions(mesh){
  const {position,skinWeight,skinIndex}=mesh.geometry.attributes
  const actors=mesh.userData.liveInstances
  const count=position.count,points=new Float32Array(count*actors.length*3)
  const p=new Vector3(),s=new Vector3(),m=new Matrix4(),model=new Matrix4()
  for(const [i,actor] of actors.entries()){
    model.fromArray(actor.model).premultiply(mesh.matrixWorld)
    for(let j=0;j<count;j++){
      p.set(0,0,0)
      for(let k=0;k<4;k++){
        const weight=skinWeight.getComponent(j,k)
        if(!weight)continue
        m.fromArray(actor.palette,16*skinIndex.getComponent(j,k))
        p.addScaledVector(s.fromBufferAttribute(position,j).applyMatrix4(m),weight)
      }
      p.applyMatrix4(model).toArray(points,3*(i*count+j))
    }
  }
  return points
}

export function crowdPass(mesh,pass,base,label){
  const material=base.clone(),source=mesh.material
  material.side=source.side
  material.alphaTest=source.alphaTest
  material.map=source.map
  mesh.userData.bindDataPass(material)
  if(pass==='id'){
    const n=mesh.geometry.instanceCount,slot=mesh.parent.userData.liveSlot
    const key='mavCaptureId'
    let attr=mesh.geometry.getAttribute(key)
    if(!attr||attr.count<n){
      attr=new InstancedBufferAttribute(new Float32Array(n*3),3)
      mesh.geometry.setAttribute(key,attr)
    }
    const color=new Color()
    for(let j=0;j<n;j++){
      color.setHex(label('live-'+slot+'-'+j))
      attr.setXYZ(j,color.r,color.g,color.b)
    }
    attr.needsUpdate=true
    const compile=material.onBeforeCompile.bind(material)
    const cache=material.customProgramCacheKey()
    material.customProgramCacheKey=()=>cache+'-crowd-id'
    material.onBeforeCompile=(shader,r)=>{
      compile(shader,r)
      shader.vertexShader='attribute vec3 mavCaptureId; varying vec3 instanceLabel;\n'+
        shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ninstanceLabel=mavCaptureId;')
      shader.fragmentShader='varying vec3 instanceLabel;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>','outgoingLight=instanceLabel;\n#include <opaque_fragment>')
    }
  }
  return material
}
