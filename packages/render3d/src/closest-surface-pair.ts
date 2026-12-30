import {Ray,Triangle,Vector3} from 'three'
import {nearestAnimatedContact3D,type ContactMesh3D} from './animated-contact.js'
import {snapshot,surfaceSelection,type Snapshot,type SurfacePairOptions3D} from './surface-regions.js'
import type {Vec3} from './scene.js'

export interface SurfaceWitness3D {
  mesh?:string
  region?:string
  triangle:number
  point:Vec3
}

function triangle(mesh:Snapshot,id:number){
  const vertex=(k:number)=>new Vector3().fromArray(mesh.xyz,3*mesh.indices[3*id+k])
  const face=new Triangle(vertex(0),vertex(1),vertex(2))
  if(!face.getArea())throw RangeError('Degenerate contact triangle')
  return face
}

/** Closest points on two small posed patches. Output is discrete, in world metres.
 * Sheets have no interior. A negative gap indicates a violated clearance or a
 * witness inside a caller-declared closed mesh. It is not a separation vector. */
export function closestSurfacePair3D(a:ContactMesh3D,b:ContactMesh3D,options:SurfacePairOptions3D={}){
  const x=snapshot(a),y=snapshot(b)
  const selection=surfaceSelection(x,y,options)
  const right=selection.right.map(j=>triangle(y,j))
  const p=new Vector3(),q=new Vector3(),ray=new Ray()
  const one=new Vector3(),two=new Vector3()
  let best=Infinity,first=-1,second=-1
  function save(u:Vector3,v:Vector3,i:number,j:number){
    const d=u.distanceToSquared(v)
    if(d>=best)return
    best=d
    one.copy(u);two.copy(v)
    first=i;second=j
  }
  function visit(u:Triangle,v:Triangle,i:number,j:number,flip:boolean){
    const points=[u.a,u.b,u.c],other=[v.a,v.b,v.c]
    for(let k=0;k<3;k++){
      const start=points[k],end=points[(k+1)%3]
      v.closestPointToPoint(start,p)
      if(flip)save(p,start,i,j)
      else save(start,p,i,j)
      const span=start.distanceToSquared(end)
      ray.origin.copy(start)
      ray.direction.subVectors(end,start).normalize()
      if(ray.intersectTriangle(v.a,v.b,v.c,false,p)&&start.distanceToSquared(p)<=span){
        save(p,p,i,j)
        return
      }
      // Each edge pair needs one interior test. The endpoint cases are
      // covered by the two sets of vertex-to-face projections above.
      if(!flip)for(let l=0;l<3;l++){
        ray.distanceSqToSegment(other[l],other[(l+1)%3],p,q)
        if(start.distanceToSquared(p)<=span)save(p,q,i,j)
      }
    }
  }
  for(const i of selection.left){
    const left=triangle(x,i)
    for(let k=0;k<right.length;k++){
      const j=selection.right[k]
      if(selection.adjacent(i,j))continue
      visit(left,right[k],i,j,false)
      visit(right[k],left,i,j,true)
    }
  }
  if(!Number.isFinite(best))throw RangeError('No finite surface distance')
  function witness(side:0|1,triangle:number,point:Vector3):SurfaceWitness3D{
    const region=options.regions?.[side]
    return {mesh:region?.mesh,region:region?.id,triangle,point:point.toArray()}
  }
  function inside(mesh:ContactMesh3D,point:Vector3){
    return !!mesh.closed&&nearestAnimatedContact3D([{id:'shell',sample:()=>mesh}],point.toArray(),0)!.gap<0
  }
  const distance=Math.sqrt(best)
  const interior=distance>0&&(inside(a,two)||inside(b,one))
  return {a:witness(0,first,one),b:witness(1,second,two),distance,interior,
    gap:(interior?-distance:distance)-selection.clearance}
}
