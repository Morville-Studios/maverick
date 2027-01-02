import {Euler,Matrix4,Quaternion,Vector3} from 'three'
import {clipChannels,clipTime} from './clip-layers.js'
import {validateLayers} from './clip-ownership.js'
import {constrainLimb3D,layerPose3D,limitJointRotation3D,type JointLimit3D} from './pose.js'
import {vector,zero,clamp} from './rig-math.js'
import type {Actor3D,AssetInfo,Motion} from './scene.js'
import type {PoseSample3D} from './pose-sample.js'
import type {JointOffsets3D} from './pose-binding.js'

export interface JointLayer3D {
  id:string
  offsets:JointOffsets3D
  mask?:Readonly<Record<string,number>>
  mode:'additive'|'override'
  weight:number
}

export type LimbConstraint3D = Parameters<typeof constrainLimb3D>[1] & {
  id:string
  /** Absolute seconds. Both fades take place within [start,end]. */
  window?:{start:number;end:number;attack?:number;release?:number}
}

export interface PoseEvaluation3D {
  seconds:number
  layers?:readonly JointLayer3D[]
  constraints?:readonly LimbConstraint3D[]
  /** Project sampled local frames after all layers and reaches. Does not
   * take ownership of baked or exclusively masked clip channels. */
  limits?:Readonly<Record<string,JointLimit3D>>
  /** Supply the final actor inputs of rigid props attached via Actor3D.attachedTo. */
  attachments?:readonly Actor3D[]
  /** Collect snapshots and channel writers only when requested. */
  diagnostics?:boolean
}

export interface PoseWriter3D {
  id:string
  mode:'clip'|'override'|'additive'|'constraint'
  channel:string
  mask:number
  weight:number
  effectiveWeight:number
  seconds?:number
}

function strength(c:LimbConstraint3D,seconds:number){
  const w=c.weight??1
  if(!Number.isFinite(w)||w<0||w>1)throw RangeError('Invalid constraint weight')
  if(!c.window)return w
  const {start,end,attack=0,release=0}=c.window
  if(![start,end,attack,release].every(Number.isFinite)||start>end||attack<0||release<0||attack+release>end-start)
    throw RangeError('Invalid constraint window')
  if(seconds<start||seconds>end)return 0
  const smooth=(x:number)=>{const t=clamp(x,0,1);return t*t*(3-2*t)}
  return w*(attack?smooth((seconds-start)/attack):1)*(release?smooth((end-seconds)/release):1)
}

function traceClips(info:AssetInfo,actor:Actor3D,write:(row:PoseWriter3D)=>void){
  function trace(m:Motion,weight:number,id:string,mask?:Readonly<Record<string,number>>){
    const clip=info.clips.find(c=>c.name===m.clip)
    if(!clip)throw Error('Missing animation '+m.clip)
    for(const channel of clipChannels(info,m.clip)){
      const name=channel.slice(0,channel.lastIndexOf('.'))
      const value=mask?(Object.hasOwn(mask,name)?mask[name]:0):1
      if(mask&&!Object.hasOwn(mask,name))continue
      write({id,mode:mask?'override':'clip',channel,mask:value,weight,
        effectiveWeight:weight*value,seconds:clipTime(m,clip.duration)})
    }
  }
  for(const motion of actor.motions??[])trace(motion,motion.weight,motion.clip)
  if(actor.motion)trace(actor.motion,1-(actor.blend?.weight??0),actor.motion.clip)
  if(actor.blend)trace(actor.blend,actor.blend.weight,actor.blend.clip)
  actor.clipLayers?.forEach((layer,i)=>trace(layer,layer.weight??1,'accent/'+i+'/'+layer.clip,layer.mask))
  for(const name of actor.localPose?.joints??[])for(const key of ['position','quaternion'])
    write({id:'localPose',mode:'additive',channel:name+'.'+key,weight:1,mask:1,effectiveWeight:1})
}

function attachmentMatrices(pose:PoseSample3D,actor:Actor3D,props:readonly Actor3D[]){
  const matrices:Record<string,number[]>=Object.create(null)
  for(const prop of props){
    const binding=prop.attachedTo
    const index=binding?pose.joints.indexOf(binding.joint):-1
    if(!binding||binding.actor!==actor.id||index<0||Object.hasOwn(matrices,prop.id))
      throw Error('Invalid attachment binding '+prop.id)
    const local=new Matrix4().compose(new Vector3(...vector(prop.position??zero)),
      new Quaternion().setFromEuler(new Euler(...vector(prop.rotation??zero))),new Vector3().setScalar(prop.scale??1))
    matrices[prop.id]=local.premultiply(new Matrix4().fromArray(pose.worldMatrices,index*16)).toArray()
  }
  return matrices
}

/** Sample absolute actor input through the caller's normal animation evaluator.
 * Each active constraint sees the previous constraint's evaluated result.
 * The sampler may reuse its arrays. Diagnostics retain independent copies. */
export function evaluatePose3D(info:AssetInfo,source:Actor3D,
  sample:(actor:Actor3D)=>PoseSample3D,options:PoseEvaluation3D){
  if(source.asset!==info.id||!Number.isFinite(options.seconds))throw RangeError('Invalid pose input')
  const writers:PoseWriter3D[]=[]
  const owners=new Map<string,string[]>()
  function write(row:PoseWriter3D){
    writers.push(row)
    if(!row.effectiveWeight)return
    const ids=owners.get(row.channel)??[]
    ids.push(row.id)
    owners.set(row.channel,ids)
  }
  if(options.diagnostics)traceClips(info,source,write)
  let offsets=source.jointOffsets
  function traceLayer(layer:JointLayer3D){
    for(const joint of Object.keys(layer.offsets)){
      const mask=layer.mask?(Object.hasOwn(layer.mask,joint)?layer.mask[joint]:0):1
      write({id:layer.id,mode:layer.mode,channel:joint+'.quaternion',mask,weight:layer.weight,effectiveWeight:mask*layer.weight})
    }
  }
  if(options.diagnostics&&offsets)traceLayer({id:'jointOffsets',mode:'additive',offsets,weight:1})
  const ids=new Set<string>()
  function reserve(id:string){
    if(!id||ids.has(id))throw Error('Duplicate or missing pose layer ID')
    ids.add(id)
  }
  for(const layer of options.layers??[]){
    reserve(layer.id)
    if(layer.mode!=='override'&&layer.mode!=='additive')throw Error('Invalid layer mode')
    offsets=layerPose3D(offsets??{},layer.offsets,layer.weight,layer.mask,layer.mode)
    if(options.diagnostics)traceLayer(layer)
  }
  let actor=offsets?{...source,jointOffsets:offsets}:source
  function evaluate(){
    validateLayers(actor,info)
    const pose=sample(actor)
    if(pose.asset!==info.id)throw Error('Different sampled asset')
    return pose
  }
  let pose=evaluate()
  const before=options.diagnostics?structuredClone(pose):undefined
  const claimed=new Map<string,string[]>()
  const active=[]
  for(const constraint of options.constraints??[]){
    reserve(constraint.id)
    const weight=strength(constraint,options.seconds)
    if(!weight)continue
    active.push({constraint,weight})
    const joints=[constraint.base,constraint.middle]
    if(constraint.endLimit||constraint.orientation)joints.push(constraint.end)
    for(const joint of joints){
      const list=claimed.get(joint)??[]
      list.push(constraint.id)
      claimed.set(joint,list)
    }
  }
  const conflicts=[...claimed].filter(([,ids])=>ids.length>1)
  if(conflicts.length)throw Error('Competing constraints on '+conflicts.map(([name,ids])=>name+' ('+ids.join(', ')+')').join(', '))
  for(const {constraint,weight} of active){
    const delta=constrainLimb3D(pose,{...constraint,weight})
    for(const joint of Object.keys(delta)){
      if(options.diagnostics)write({id:constraint.id,mode:'constraint',channel:joint+'.quaternion',
        weight,mask:1,effectiveWeight:weight,seconds:options.seconds})
    }
    actor={...actor,jointOffsets:layerPose3D(actor.jointOffsets??{},delta,1,undefined,'additive')}
    pose=evaluate()
  }
  if(options.limits){
    const corrections:Record<string,[number,number,number]>=Object.create(null)
    for(const [joint,limit] of Object.entries(options.limits)){
      const index=pose.joints.indexOf(joint)
      if(index<0)throw RangeError('Missing limited joint '+joint)
      const frame=pose.rotations.subarray(4*index,4*index+4)
      const bounded=new Quaternion(...limitJointRotation3D(frame,limit))
      const correction=new Quaternion().fromArray(frame).normalize().invert().multiply(bounded)
      if(Math.hypot(correction.x,correction.y,correction.z)<1e-10)continue
      const {x,y,z}=new Euler().setFromQuaternion(correction)
      corrections[joint]=[x,y,z]
      if(options.diagnostics)write({id:'limit/'+joint,mode:'constraint',channel:joint+'.quaternion',
        mask:1,weight:1,effectiveWeight:1,seconds:options.seconds})
    }
    if(Object.keys(corrections).length){
      actor={...actor,jointOffsets:layerPose3D(actor.jointOffsets??{},corrections,1,undefined,'additive')}
      pose=evaluate()
    }
  }
  const diagnostics=before?{before,after:structuredClone(pose),writers,
    overlaps:[...owners].filter(([,ids])=>ids.length>1).map(([channel,ids])=>({channel,ids})),
    attachments:attachmentMatrices(pose,actor,options.attachments??[])}:undefined
  return {actor,pose,diagnostics}
}
