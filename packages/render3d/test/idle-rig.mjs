// Redistributable middle-build idle control. No meshes, animation clips or host source.
// Pass the public validator so the same fixture can run against a packed package.
export const zero=[0,0,0], impulse=[0,.00023494094683807685,-54.99999999949822]
export const launch={point:[0,1.3800123435191642,.12715590938751298],maxSpeedChange:6}
export const lens={kind:'perspective',position:[0,1.38,3],target:[0,1.38,0],fov:.8,near:.01,far:80}
export function idleRig(validatePhysics,phase=.31){
  const anchors={},shapes=[],constraints=[],probes=[],joints=[]
  const axis=[0,1,0],hinge=[1,0,0]
  function body(id,position,massKg,radius,height,parent,pivot,along=axis){
    anchors[id]={position}
    const geometry=height?{kind:'capsule',radius,height,axis:along}:{kind:'sphere',radius}
    shapes.push({id,anchor:id,role:'ragdoll',offset:zero,rotation:[0,0,0,1],geometry,
      group:'solid',accepts:['solid'],excludes:parent?[parent]:[],material:{massKg,friction:.65,restitution:.03}})
    if(!parent)return
    const local=name=>pivot.map((v,k)=>v-anchors[name].position[k])
    constraints.push({id:'j_'+id,a:parent,b:id,pivotA:local(parent),pivotB:local(id),
      axisA:hinge,axisB:hinge,limitsRad:[-.8,.8],stiffness:0,damping:0})
    joints.push({id:'j_'+id,swing:.45,stops:[{axisA:axis,axisB:axis,angle:1}]})
  }
  body('pelvis',[0,.95,0],10,.125)
  body('spine',[0,1.15,0],8,.1,0,'pelvis',[0,1.05,0])
  body('spine_upper',[0,1.38,0],8,.127,.31,'spine',[0,1.25,0])
  body('head',[0,1.65,0],5,.105,0,'spine_upper',[0,1.55,0])
  for(const s of [-1,1]){
    const x=.11*s,z=.02*s*Math.sin(phase*2*Math.PI),side=s<0?'left':'right'
    body(side+'_thigh',[x,.72,z],6,.075,.42,'pelvis',[x,.91,z])
    body(side+'_shin',[x,.31,z],4,.06,.4,side+'_thigh',[x,.51,z])
    body(side+'_foot',[x,.055,z+.04],1,.055,.23,side+'_shin',[x,.11,z],[0,0,1])
    const arm=.23*s
    body(side+'_arm',[arm,1.30,-z],2,.048,.30,'spine_upper',[arm,1.45,0])
    body(side+'_forearm',[arm,1.03,-z],1.5,.04,.24,side+'_arm',[arm,1.15,-z])
    body(side+'_hand',[arm,.855,-z],.5,.045,.11,side+'_forearm',[arm,.91,-z])
    for(let i=-2;i<=2;i++)probes.push({body:side+'_hand',offset:[0,-.088+i*i*.004,i*.018],radius:.011})
  }
  const ids=shapes.map(s=>s.id), keys={assetId:'idle',bindingId:'medium',dimension:'3d'}
  const snapshot=validatePhysics({...keys,format:'maverick.physics',version:1,units:'m',tracks:[],
    timebase:{numerator:60,denominator:1},shapes,constraints,channels:[{id:'rig',kind:'body',shapes:ids}],
    profiles:[{id:'fall',shapes:ids,constraints:constraints.map(j=>j.id),tiers:['gameplay'],requires:[],fallback:null,
      channels:[{id:'rig',authority:'live'}],budget:{iterations:32,substeps:4}}],defaultProfile:'fall'},
    {...keys,anchors:ids.map(id=>({id,kind:'socket'})),clips:[],groups:[{id:'solid',bit:0}],tier:'gameplay',features:[]})
  return {snapshot,pose:{root:{position:zero},anchors},probes,joints}
}
