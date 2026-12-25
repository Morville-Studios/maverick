import {Matrix3,Vector3} from 'three'
import {add,sub,mul,cross,dot,length,zero,rotate,inverse,compose,type Q} from './rig-math.js'
import type {Vec3} from './scene.js'
import type {SolidGeometry3D} from './solid-types.js'
import {worldBody} from './physics-world.js'
import {CompoundBody3D,type CompoundPart3D} from './compound.js'
import {triangles} from './solid-surface.js'
import {direction,hullFeatures} from './convex-contact.js'
import {Motion} from './rig-impulse.js'
import {firstImpact} from './world-sweep.js'
import {reach} from './rig-fall.js'
import {prepared} from './world-query.js'

export type {SolidGeometry3D} from './solid-types.js'
function geometry(kind:SolidGeometry3D['kind'],radius:number,count:number,inertia:Matrix3,part:SolidGeometry3D['part']):SolidGeometry3D{
  const tensor=inertia.invert()
  const solid:SolidGeometry3D={kind,radius,count,part,
    response(rotation:Q,torque:Vec3){
      const value=new Vector3(...rotate(inverse(rotation),torque)).applyMatrix3(tensor)
      return rotate(rotation,value.toArray())
    },
    cast(position,rotation,from,to,volume){
      const delta=sub(to,from)
      const moving=worldBody({id:'probe',mass:1,position:from,velocity:delta,geometry:volume??{kind:'sphere',radius:1}})
      // The validated collider APIs require positive radii. A ray is its limiting point.
      if(!volume)moving.geometry={kind:'sphere',radius:0}
      const hit=firstImpact(new Motion(moving),[new Motion(worldBody({id:'wall',position,rotation,geometry:solid}))],-Infinity,1)
      if(!hit)return
      const center=add(from,mul(delta,hit.seconds))
      return {normal:hit.normal,center,point:volume?hit.point:center,distance:hit.seconds*length(delta)}
    }}
  return Object.freeze(solid)
}

/** Compute the uniform-density convex hull. Body positions refer to its mass centre.
 * Points are in local metres. Keep center to offset meshes with a different origin. */
export function convexGeometry3D(points:readonly Vec3[]):SolidGeometry3D & {readonly center:Vec3}{
  if(points.length<4)throw RangeError('Expected noncoplanar convex points')
  const verts:Vec3[]=[],faces:number[][]=[],axes:Vec3[]=[],edges:Vec3[]=[]
  const ids=new Map<string,number>()
  function index(v:Vec3){
    const key=v.join(',')
    if(!ids.has(key)){ids.set(key,verts.length);verts.push(v)}
    return ids.get(key)!
  }
  let volume=0,moment=zero
  const origin=points[0]
  // Signed tetrahedra. See Eberly, Polyhedral Mass Properties (Revisited).
  for(const face of triangles({kind:'hull',points})){
    const [a,b,c]=[face.a,face.b,face.c].map(p=>p.toArray())
    faces.push([index(a),index(b),index(c)])
    direction(axes,cross(sub(b,a),sub(c,a)))
    for(const edge of [sub(b,a),sub(c,b),sub(a,c)])direction(edges,edge)
    const weight=dot(sub(a,origin),cross(sub(b,origin),sub(c,origin)))
    volume+=weight
    moment=add(moment,mul(add(add(a,b),add(c,origin)),weight/4))
  }
  if(!Number.isFinite(volume)||!volume)throw RangeError('Expected convex volume')
  const center=mul(moment,1/volume)
  const local=verts.map(v=>sub(v,center))
  const inertia=new Matrix3().set(0,0,0,0,0,0,0,0,0)
  for(const face of faces){
    const [a,b,c]=face.map(i=>local[i])
    const w=dot(a,cross(b,c))/(20*volume)
    for(const v of [a,b,c,add(add(a,b),c)])
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)
        inertia.elements[3*i+j]+=w*((i===j?dot(v,v):0)-v[i]*v[j])
  }
  const radius=Math.max(...local.map(length))
  const base=geometry('convex',radius,1,inertia,parent=>{
    const world=(v:Vec3)=>rotate(parent.rotation,v)
    return {...parent,hull:hullFeatures(local.map(v=>add(parent.position,world(v))),axes.map(world),edges.map(world),faces)}
  })
  return Object.freeze({...base,center:Object.freeze(center)})
}

/** Local child poses, with masses used as relative weights. CompoundBody3D
 * supplies the centre and parallel-axis tensor. Set the total mass on the world body. */
export function compoundGeometry3D(parts:readonly CompoundPart3D[]):SolidGeometry3D & {readonly center:Vec3}{
  if(parts.some(p=>p.geometry.kind==='compound'))throw RangeError('Flatten nested compounds first')
  const compound=new CompoundBody3D(parts)
  compound.position=zero
  const children=compound.colliders()
  const inertia=new Matrix3()
  for(let i=0;i<9;i++)inertia.elements[i]=compound.inertia[i]/compound.mass
  const radius=Math.max(...children.map(p=>length(p.position)+reach(worldBody(p))))
  const base=geometry('compound',radius,children.length,inertia,(parent,i)=>{
    const {position,rotation,geometry:g}=children[i]
    const pose={...parent,position:add(parent.position,rotate(parent.rotation,position)),rotation:compose(parent.rotation,rotation)}
    return prepared(g)?g.part({...pose,geometry:{kind:'sphere',radius:g.radius}},0):{...pose,geometry:g}
  })
  return Object.freeze({...base,center:Object.freeze(compound.center)})
}
