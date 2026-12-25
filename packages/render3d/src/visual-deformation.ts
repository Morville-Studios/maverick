import {Mesh,Raycaster,SkinnedMesh,Vector3,type BufferGeometry} from 'three'
import type {ShaderGraph3D,ShaderScalar3D} from './shader-graph.js'
import type {Viewport3D} from './index.js'
import type {Vec3} from './scene.js'
import {worlds} from './passes.js'
import {vector} from './rig-math.js'

type Vertex={x:number,y:number,z:number,u:number,v:number}
type Expression=(p:Vertex)=>number

// Called only after shaderPlan has checked the expression budget and operands.
function compile(e:ShaderScalar3D,parameters:ShaderGraph3D['parameters']):Expression{
  if(typeof e==='number')return ()=>e
  if(typeof e==='string')return p=>p[e as keyof Vertex]
  if('parameter' in e)return ()=>parameters![e.parameter]
  if('texture' in e)throw RangeError('Geometry deformation requires numeric or attribute inputs')
  const a=compile(e[1],parameters)
  if(e.length===2){
    switch(e[0]){
      case 'abs':return p=>Math.abs(a(p))
      case 'sin':return p=>Math.sin(a(p))
      case 'cos':return p=>Math.cos(a(p))
      case 'saturate':return p=>Math.min(1,Math.max(0,a(p)))
    }
  }
  const b=compile(e[2],parameters)
  switch(e[0]){
    case '+':return p=>a(p)+b(p)
    case '-':return p=>a(p)-b(p)
    case '*':return p=>a(p)*b(p)
    case 'min':return p=>Math.min(a(p),b(p))
    case 'max':return p=>Math.max(a(p),b(p))
  }
}

const active=new WeakMap<Mesh,{source:BufferGeometry,shape:BufferGeometry}>()

/** @internal One evaluated geometry for base shading, motion, depth, shadows and visual hits.
 * Never mutate the supplied asset, its collision shapes or another instance. */
export function updateShape(mesh:Mesh,graph?:ShaderGraph3D){
  const old=active.get(mesh)
  if(!graph?.offset){
    if(old){
      mesh.geometry=old.source
      old.shape.dispose()
      active.delete(mesh)
    }
    return
  }
  const {source,shape}=old??{source:mesh.geometry,shape:mesh.geometry.clone()}
  const [fx,fy,fz]=graph.offset.map(s=>compile(s,graph.parameters))
  const {position,uv}=source.attributes
  const target=shape.attributes.position,p={x:0,y:0,z:0,u:0,v:0}
  for(let i=0;i<position.count;i++){
    p.x=position.getX(i);p.y=position.getY(i);p.z=position.getZ(i)
    p.u=uv?.getX(i)??0;p.v=uv?.getY(i)??0
    target.setXYZ(i,p.x+fx(p),p.y+fy(p),p.z+fz(p))
  }
  target.needsUpdate=true
  shape.computeVertexNormals()
  shape.computeBoundingSphere()
  shape.computeBoundingBox()
  mesh.geometry=shape
  active.set(mesh,{source,shape})
  if(mesh instanceof SkinnedMesh){mesh.computeBoundingBox();mesh.computeBoundingSphere()}
}

export interface VisualHit3D {id:string,distance:number,position:Vec3,normal:Vec3}
/** Query visible frame nodes and GLBs from the last evaluation. Physics uses its own colliders. */
export function pickVisual3D(view:Viewport3D,origin:Vec3,direction:Vec3,range=Infinity):VisualHit3D|undefined{
  const scene=worlds.get(view)?.scene
  if(!scene)throw Error('Expected a live Maverick viewport')
  const d=new Vector3(...vector(direction))
  if(!d.lengthSq()||!(range>0))throw RangeError('Invalid visual ray')
  const ray=new Raycaster(new Vector3(...vector(origin)),d.normalize(),0,range)
  scene.updateMatrixWorld(true)
  let best:VisualHit3D|undefined
  scene.traverseVisible(mesh=>{
    if(!(mesh instanceof Mesh))return
    let id:string|undefined
    for(let o:import('three').Object3D|null=mesh;o&&!id;o=o.parent)id=o.userData.actorId??o.userData.frameNodeId
    if(!id)return
    if(mesh instanceof SkinnedMesh){mesh.computeBoundingSphere();if(mesh.boundingBox)mesh.computeBoundingBox()}
    const hit=ray.intersectObject(mesh,false)[0]
    if(!hit?.face||best&&hit.distance>=best.distance)return
    const read=(i:number)=>mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld)
    const a=read(hit.face.a),b=read(hit.face.b),c=read(hit.face.c)
    const normal=b.sub(a).cross(c.sub(a)).normalize()
    best={id,distance:hit.distance,position:hit.point.toArray(),normal:normal.toArray()}
  })
  return best
}
