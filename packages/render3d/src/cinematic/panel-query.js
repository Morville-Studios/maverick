import {Vector3,Vector4,Matrix4} from 'three'
import {pickVisual3D} from '../visual-deformation.js'
import {vector} from '../rig-math.js'

// Homogeneous clipping preserves triangles that cross the near plane or cover
// a panel with all three corners outside. Only requested meshes are sampled.
function clip(vertices,axis,sign){
  const out=[]
  let a=vertices.at(-1),da=a.w+sign*a[axis]
  for(const b of vertices){
    const db=b.w+sign*b[axis]
    if((da<0)!==(db<0))out.push(a.clone().lerp(b,da/(da-db)))
    if(db>=0)out.push(b)
    a=b;da=db
  }
  return out
}

function projectedBounds(scene,id,projection,pixel){
  let clipped=false,found=false,left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  const inside=p=>Math.abs(p.x)<=p.w&&Math.abs(p.y)<=p.w&&Math.abs(p.z)<=p.w
  function include(p){
    if(p.w<=0)return
    const {x,y}=pixel(p.x/p.w,p.y/p.w)
    left=Math.min(left,x);right=Math.max(right,x)
    top=Math.min(top,y);bottom=Math.max(bottom,y)
  }
  scene.updateMatrixWorld(true)
  scene.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    let root=mesh
    while(root&&root.userData.actorId!==id&&root.userData.frameNodeId!==id)root=root.parent
    if(!root)return
    found=true
    if(mesh.isInstancedMesh||mesh.geometry.isInstancedBufferGeometry)
      throw Error('Use isolated meshes for projected bounds')
    const {index,attributes,drawRange}=mesh.geometry
    const mvp=new Matrix4().multiplyMatrices(projection,mesh.matrixWorld)
    const points=new Array(attributes.position.count)
    const v=new Vector3()
    function vertex(j){
      const i=index?index.getX(j):j
      if(!points[i]){
        mesh.getVertexPosition(i,v)
        points[i]=new Vector4(v.x,v.y,v.z,1).applyMatrix4(mvp)
      }
      return points[i]
    }
    const end=Math.min(index?.count??points.length,drawRange.start+drawRange.count)
    for(let j=drawRange.start;j+2<end;j+=3){
      let tri=[vertex(j),vertex(j+1),vertex(j+2)]
      if(!tri.every(inside)){
        clipped=true
        for(const axis of ['x','y','z']){
          tri=clip(tri,axis,1)
          if(!tri.length)break
          tri=clip(tri,axis,-1)
          if(!tri.length)break
        }
      }
      for(const p of tri)include(p)
    }
  })
  if(!found)throw Error('No visible mesh for '+id)
  return left===Infinity?null:{left,top,width:right-left,height:bottom-top,clipped}
}

// The optical pass samples UV = .5 + offset * (1 + k * radius²).
// Invert its monotone branch for points. Squeeze affects blur only.
export function inspectPanel(viewport,scene,lens,view,rect,visit){
  const {left,top,width,height}=rect
  const k=view.settings?.distortion??0
  if(!Number.isFinite(k)||k<=-2/3)throw RangeError('Non-invertible camera distortion')
  lens.updateMatrixWorld(true)
  const projection=new Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)
  let live=true
  function check(){if(!live)throw Error('Panel query expired')}
  function pixel(u,v){
    if(k){
      const r=Math.hypot(u,v)/2
      if(r>0){
        let lo=0,hi=Math.SQRT1_2
        for(let i=0;i<32;i++){
          const m=(lo+hi)/2
          if(m*(1+k*m*m)<r)lo=m
          else hi=m
        }
        u*=hi/r;v*=hi/r
      }
    }
    return {x:left+(1+u)*width/2,y:top+(1-v)*height/2}
  }
  function project(point){
    check()
    const p=new Vector4(...vector(point),1).applyMatrix4(projection)
    if(p.w<=0||Math.abs(p.z)>p.w)return null
    const {x,y}=pixel(p.x/p.w,p.y/p.w)
    return {x,y,depth:p.w,inside:Math.abs(p.x)<=p.w&&Math.abs(p.y)<=p.w&&
      x>=left&&x<=left+width&&y>=top&&y<=top+height}
  }
  function ray(x,y){
    check()
    if(!Number.isFinite(x)||!Number.isFinite(y))throw RangeError('Expected finite pixel coordinates')
    const u=(x-left)/width-.5,v=.5-(y-top)/height,f=2*(1+k*(u*u+v*v))
    const direction=new Vector3(u*f,v*f,.5).unproject(lens).sub(lens.position).normalize()
    return {origin:lens.position.toArray(),direction:direction.toArray()}
  }
  function occluder(point){
    const screen=project(point)
    if(!screen?.inside)return null
    const v=new Vector3(...point).sub(lens.position)
    const distance=v.length(),near=distance*lens.near/screen.depth
    if(distance<=near+1e-6)return null
    const start=lens.position.clone().addScaledVector(v.normalize(),near)
    return pickVisual3D(viewport,start.toArray(),v.toArray(),distance-near-1e-6)??null
  }
  function joint(actor,name){
    check()
    const pose=viewport.joints(actor)
    if(!Object.hasOwn(pose,name))throw Error('Missing joint '+actor+'/'+name)
    return project(pose[name])
  }
  function bounds(id){
    check()
    if(k)throw Error('Projected mesh bounds require a rectilinear panel')
    return projectedBounds(scene,id,projection,pixel)
  }
  try{visit({id:view.id,...rect,project,ray,occluder,joint,bounds})}
  finally{live=false}
}
