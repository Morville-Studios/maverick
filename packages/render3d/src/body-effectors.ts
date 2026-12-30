import type {Actor3D,AssetInfo,Vec3} from './scene.js'
import type {PoseSample3D} from './pose-sample.js'
import {evaluatePose3D,type LimbConstraint3D} from './pose-evaluation.js'
import {solveEffectors3D} from './effector-chains.js'
import {add,clamp,length,sub,vector,zero} from './rig-math.js'

export type BodyEffector3D=Pick<LimbConstraint3D,'id'|'base'|'middle'|'end'|'target'|'pole'|'bend'|'orientation'|'endLimit'>&{
  /** Higher values win first. Equal priorities share a squared error objective. */
  priority:number
  /** Permitted endpoint error in metres. */
  tolerance:number
}
function point(pose:PoseSample3D,joint:string):Vec3{
  const i=pose.joints.indexOf(joint)*16+12
  if(i<0)throw Error('Missing body joint '+joint)
  return vector(Array.from(pose.worldMatrices.subarray(i,i+3)))
}

function better(a:readonly number[],b:readonly number[]){
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i]
  return false
}

/** Coordinate two-bone chains sharing a translating torso. Re-evaluate the final
 * corrected actor so residuals describe the applied pose, including joint limits.
 * Use a clean absolute-time input on every seek. */
export function solveBodyEffectors3D(info:AssetInfo,source:Actor3D,sample:(a:Actor3D)=>PoseSample3D,
  options:{seconds:number;effectors:readonly BodyEffector3D[];maxTranslation:Vec3;diagnostics?:boolean}){
  const {seconds,effectors,diagnostics}=options
  const limit=vector(options.maxTranslation)
  if(source.attachedTo||!effectors.length||limit.some(n=>n<0))throw RangeError('Invalid body or translation limit')
  const owners=new Set<string>(),ids=new Set<string>()
  const constraints=effectors.map(({id,base,middle,end,target,pole,bend,orientation,endLimit,priority,tolerance})=>{
    if(!id||ids.has(id)||!Number.isFinite(priority)||!Number.isFinite(tolerance)||tolerance<0)
      throw RangeError('Invalid body effector')
    ids.add(id)
    for(const joint of [base,middle,end]){
      if(owners.has(joint))throw Error('Competing constraints on '+joint)
      owners.add(joint)
    }
    return {id,base,middle,end,target,pole,bend,orientation,endLimit}
  })
  const pose=evaluatePose3D(info,source,sample,{seconds}).pose
  const chains=constraints.map(({id,base,middle,end,target,pole,bend})=>({
    id,target,pole,bends:bend?[bend]:undefined,
    joints:[base,middle,end].map(j=>point(pose,j))
  }))
  const ranks=[...new Set(effectors.map(e=>e.priority))].sort((a,b)=>b-a)
  const slots=effectors.map(e=>ranks.indexOf(e.priority))
  function score(delta:Vec3){
    const totals=ranks.map(()=>0)
    const solutions=solveEffectors3D(chains.map(c=>({...c,joints:c.joints.map(p=>add(p,delta))})))
    for(const [i,s] of solutions.entries()){
      const error=Math.max(0,s.error-effectors[i].tolerance)
      totals[slots[i]]+=error*error
    }
    totals.push(length(delta))
    return totals
  }
  // Deterministic bounded pattern search. Include diagonals to preserve planted
  // supports when only a coordinated move can improve the lower-priority reach.
  let translation=vector(zero),best=score(translation)
  const axes=limit.map(n=>n?[-1,0,1]:[0])
  const adjust=best.some(n=>n>0)&&limit.some(n=>n>0)
  for(let step=1;adjust&&step>=2**-20;step/=2){
    const origin=translation
    const shift=(i:number,d:number)=>clamp(origin[i]+d*limit[i]*step,-limit[i],limit[i])
    for(const x of axes[0])for(const y of axes[1])for(const z of axes[2]){
      const next:Vec3=[shift(0,x),shift(1,y),shift(2,z)]
      if(next.every((v,i)=>v===origin[i]))continue
      const candidate=score(next)
      if(better(candidate,best)){translation=next;best=candidate}
    }
  }
  const moved={...source,position:add(source.position??zero,translation)}
  const result=evaluatePose3D(info,moved,sample,{seconds,constraints,diagnostics})
  const residuals=effectors.map(({id,end,target,tolerance,priority})=>{
    const error=length(sub(point(result.pose,end),target))
    return {id,error,tolerance,priority,satisfied:error<=tolerance}
  })
  return {...result,translation,residuals}
}
