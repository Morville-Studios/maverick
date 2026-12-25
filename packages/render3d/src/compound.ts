import {Matrix3,Vector3} from 'three'
import {add,mul,sub,cross,compose,rotate,spun,zero,identity,inverse,vector,type Q} from './rig-math.js'
import {worldBody,type RigidBody3D} from './physics-world.js'
import {angularChange} from './rig-impulse.js'
import type {Vec3} from './scene.js'
import {prepared,type Collider3D} from './world-query.js'

export interface CompoundPart3D extends Collider3D { mass:number }

/** Immutable relative shape poses. The world pose is measured at the centre of mass. */
export class CompoundBody3D {
  private readonly local:Collider3D[]
  private readonly inverseTensor:Matrix3
  readonly mass:number
  /** 3x3 local inertia, column-major. */
  readonly inertia:readonly number[]
  readonly center:Vec3
  position:Vec3
  velocity:Vec3=zero
  angular:Vec3=zero
  rotation:Q=identity
  constructor(parts:readonly CompoundPart3D[]){
    if(!parts.length||parts.some(p=>!(p.mass>0))||new Set(parts.map(p=>p.id)).size!==parts.length)
      throw RangeError('Expected distinct positive mass colliders')
    this.mass=parts.reduce((sum,p)=>sum+p.mass,0)
    this.position=this.center=mul(parts.reduce((v,p)=>add(v,mul(p.position,p.mass)),zero),1/this.mass)
    const tensor=new Matrix3().set(0,0,0,0,0,0,0,0,0)
    this.local=parts.map(p=>{
      const b=worldBody(p),r=sub(p.position,this.center)
      // Recover each rotated inertia from the solver's response to three unit torques.
      const unit=(i:number)=>angularChange(b,[+(i===0),+(i===1),+(i===2)])
      const m=new Matrix3().set(...unit(0),...unit(1),...unit(2)).invert()
      const length2=r[0]**2+r[1]**2+r[2]**2
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)
        tensor.elements[3*j+k]+=m.elements[3*j+k]+p.mass*((j===k?length2:0)-r[j]*r[k])
      return {...p,geometry:prepared(p.geometry)?p.geometry:structuredClone(p.geometry),rotation:[...p.rotation] as Q,position:r}
    })
    this.inertia=tensor.elements.slice()
    this.inverseTensor=tensor.invert()
  }
  impulse(value:Vec3,point:Vec3=this.position){
    const j=vector(value)
    this.velocity=add(this.velocity,mul(j,1/this.mass))
    const torque=rotate(inverse(this.rotation),cross(sub(vector(point),this.position),j))
    this.angular=add(this.angular,rotate(this.rotation,new Vector3(...torque).applyMatrix3(this.inverseTensor).toArray()))
  }
  step(seconds:number,gravity:Vec3=zero){
    if(!(seconds>0&&Number.isFinite(seconds)))throw RangeError('Invalid step')
    this.velocity=add(this.velocity,mul(vector(gravity),seconds))
    this.position=add(this.position,mul(this.velocity,seconds))
    this.rotation=spun(this.rotation,this.angular,seconds)
  }
  colliders():Collider3D[]{
    return this.local.map(p=>({...p,position:add(this.position,rotate(this.rotation,p.position)),rotation:compose(this.rotation,p.rotation)}))
  }
}

export interface FractureNode3D {
  body:RigidBody3D & {mass:number}
  threshold?:number
  children?:readonly FractureNode3D[]
}

function cloneBody({geometry,...body}:RigidBody3D):RigidBody3D {
  return {...structuredClone(body),geometry:prepared(geometry)?geometry:structuredClone(geometry)}
}
function cloneNode(node:FractureNode3D):FractureNode3D{
  return {...node,body:cloneBody(node.body) as FractureNode3D['body'],children:node.children?.map(cloneNode)}
}

/** Children are supplied relative to the parent centre. Released bodies inherit point velocity. */
export class FractureTree3D {
  private readonly nodes=new Map<string,FractureNode3D>()
  private readonly active=new Map<string,RigidBody3D>()
  private readonly root:FractureNode3D
  constructor(tree:FractureNode3D){
    const visit=(node:FractureNode3D)=>{
      const {body,children,threshold}=node
      worldBody(body)
      if(!(body.mass>0)||this.nodes.has(body.id))throw RangeError('Invalid fracture body')
      this.nodes.set(body.id,node)
      if(children?.length){
        if(!Number.isFinite(threshold)||(threshold??-1)<0||
          Math.abs(children.reduce((s,n)=>s+n.body.mass,0)-body.mass)>1e-6*body.mass)
          throw RangeError('Invalid fracture threshold or child mass')
        children.forEach(visit)
      }
    }
    this.root=cloneNode(tree);visit(this.root);this.reset()
  }
  reset(){this.active.clear();this.active.set(this.root.body.id,this.root.body)}
  bodies(){return Array.from(this.active.values(),cloneBody)}
  impact(id:string,impulse:number,current?:Pick<RigidBody3D,'position'|'rotation'|'velocity'|'angular'>){
    if(!(impulse>=0&&Number.isFinite(impulse)))throw RangeError('Invalid impact')
    const node=this.nodes.get(id),body=this.active.get(id)
    if(!body||!node?.children?.length||impulse<node.threshold!)return []
    const {position,rotation=identity,velocity=zero,angular=zero}=current??body
    this.active.delete(id)
    return node.children.map(({body:part})=>{
      const r=rotate(rotation,part.position)
      const child={...part,position:add(position,r),rotation:compose(rotation,part.rotation??identity),
        velocity:add(velocity,cross(angular,r)),angular}
      this.active.set(part.id,child)
      return cloneBody(child)
    })
  }
}
