import { validateLayers } from './clip-ownership.js'
import {SecondaryMesh3D, type BoundShape3D, type SecondaryEnvironment3D, type SecondaryMeshFrame3D} from './physics.js'
import type {Actor3D,AssetInfo,Node3D,Vec3} from './scene.js'

/** A pre-fitted GLB supplied by a host, including its validated binding identity. */
export interface WardrobeAsset3D {
  binding:string
  info:AssetInfo
  colors?:Readonly<Record<string,number>>
}

/** Replace a whole fitted variant while preserving the current clip, blend time
 * and controls. No new actor is submitted if the target cannot play the pose. */
export function swapWardrobe3D(actor:Actor3D,source:WardrobeAsset3D,target:WardrobeAsset3D):Actor3D {
  if(!source.binding||source.binding!==target.binding||actor.asset!==source.info.id||!target.info.id)
    throw Error('Incompatible wardrobe binding')
  const {info}=target
  for(const joint of [...source.info.joints,...Object.keys(actor.jointOffsets??{}),...actor.localPose?.joints??[]])
    if(!info.joints.includes(joint))throw Error('Missing wardrobe joint '+joint)
  validateLayers(actor,info)
  for(const motion of [...actor.clipLayers??[],actor.motion,actor.blend,...actor.motions??[]])
    if(motion&&!info.clips.some(c=>c.name===motion.clip))throw Error('Missing wardrobe clip '+motion.clip)
  for(const name of [...Object.keys(actor.morphs??{}),...Object.keys(actor.morphOffsets??{})])
    if(!info.morphs?.includes(name))throw Error('Missing wardrobe morph '+name)
  const colors={...actor.colors,...target.colors}
  for(const [name,color] of Object.entries(colors))
    if(!info.materials.includes(name)||!Number.isInteger(color)||color<0||color>0xffffff)
      throw Error('Invalid wardrobe material '+name)
  return {...actor,asset:info.id,colors}
}

export interface WearableOptions3D {
  id:string
  kind:'hair'|'cloth'
  /** Rest points, including the pinned first point, in world metres. */
  points:readonly Vec3[]
  width:number
  color:number
  hz?:number
  surfaceDensity?:number
}
export interface WearableFrame3D {
  id:string
  motion:SecondaryMeshFrame3D
}
export interface WearableInput3D extends SecondaryEnvironment3D {
  pin:Vec3
  colliders?:readonly BoundShape3D[]
  wind?:Vec3
}

/** A pinned braid, scarf or ribbon. Sample at fixed ticks in world space.
 * The host may use positions directly for its own skinned geometry. */
export class Wearable3D {
  private readonly solver:SecondaryMesh3D
  private readonly id:string
  private readonly width:number
  private readonly color:number
  private readonly hair:boolean
  constructor(config:WearableOptions3D){
    const {id,kind,points,width,color,hz}=config
    if(!id||!['cloth','hair'].includes(kind)||points.length<2||points.length>64||
       !Number.isFinite(width)||width<=0||!Number.isInteger(color)||color<0||color>0xffffff)
      throw RangeError('Invalid wearable')
    this.id=id
    this.width=width
    this.color=color
    this.hair=kind==='hair'
    this.solver=new SecondaryMesh3D({
      group:1,accepts:-1,hz,surfaceDensity:config.surfaceDensity,
      points:points.map((position,i)=>({position,layer:kind,inverseMass:i?1:0,radius:width*.16})),
      edges:points.slice(1).map((_,i)=>({a:i,b:i+1}))
    })
  }
  step({pin,colliders,wind,...environment}:WearableInput3D):WearableFrame3D {
    return {id:this.id,motion:this.solver.step(new Map([[0,pin]]),colliders,wind,environment)}
  }
  /** Seek to an exact captured state. The next step resumes live forces. */
  seek(frame:WearableFrame3D){
    if(frame.id!==this.id)throw Error('Wrong wearable track')
    this.solver.restore(frame.motion)
  }
  /** Stream a take to a host archive without retaining the entire clip. */
  *record(inputs:Iterable<WearableInput3D>):Generator<WearableFrame3D>{
    for(const input of inputs)yield this.step(input)
  }
  nodes():Node3D[]{
    const result:Node3D[]=[]
    const p=this.solver.frame.positions
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i]
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
      const length=Math.hypot(dx,dy,dz)
      if(length<1e-8)continue
      const width=this.width*(this.hair?1-.65*i/p.length:1)
      // XYZ rotation maps the segment's local Y axis onto the tangent.
      result.push({
        id:this.id+'-'+i,shape:this.hair?'sphere':'box',color:this.color,
        position:[a[0]+dx/2,a[1]+dy/2,a[2]+dz/2],
        rotation:[Math.atan2(dz,dy),0,-Math.atan2(dx,Math.hypot(dy,dz))],
        scale:[width,length*1.15,this.hair?width:width*.25]
      })
    }
    return result
  }
  dispose(){this.solver.dispose()}
}
