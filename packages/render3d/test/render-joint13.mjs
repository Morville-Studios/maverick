// Run the installed 1.1.0 fixture with check(true) for the unaffected pose path.
export async function check(baseline=false){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {evaluatePose3D,bindPose3D,closestSurfacePair3D}=await import('@morvillestudios/maverick/production')
  const {Quaternion}=await import('three')
  const view=createViewport(document.createElement('canvas'))
  const camera={kind:'perspective',position:[0,1,4],target:[0,1,0],fov:.8}
  const other={id:'other',asset:'rig',position:[1,0,0],motion:{clip:'idle',seconds:.25}}
  const source={id:'active',asset:'rig'}
  let maxError=0,samples=0,contacts=0
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  const q=(pose,name)=>new Quaternion().fromArray(pose.rotations,4*pose.joints.indexOf(name))
  function compare(actual,expected){
    const sign=actual.dot(expected)<0?-1:1
    for(const key of ['x','y','z','w'])maxError=Math.max(maxError,Math.abs(actual[key]-expected[key]*sign))
  }
  function submit(actor){
    view.render({camera,actors:[actor,other],nodes:[]})
    return view.readPose(actor.id)
  }
  try{
    view.resize(192,192,1)
    const info=await view.loadGLB('rig',await (await fetch('/rowan.glb')).arrayBuffer())
    const mesh=info.meshes.findIndex(m=>m.skinned)
    const initial=submit(source),frozen=view.readPose('other').worldMatrices
    const axis=Math.SQRT1_2
    const keyed=bindPose3D({duration:3,linear:true,loop:false,tracks:{turn:[0,1,2,3].map(time=>({
      time,rot:[Math.sin(time*Math.PI/4),0,0,Math.cos(time*Math.PI/4)].map(x=>time%2?-x:x)
    }))}},{joints:{turn:{target:'hand_r',basis:[0,0,axis,axis]}}})
    const end='hand_l',rest=q(initial,end)
    const shoulder=initial.joints.indexOf('upper_arm_l')*16+12
    const target=[.08,-.28,.16].map((d,i)=>initial.worldMatrices[shoulder+i]+d)
    const constraint={id:'reach',base:'upper_arm_l',middle:'forearm_l',end,target,pole:[0,0,-1],orientation:[0,0,0,1]}
    const saved=new Map()
    for(const time of [0,.5,1,1.5,2,2.5,3,2.5,1,.5,0,2,1.5,3]){
      const localPose=keyed.sampleInto(time)
      const expected=q(initial,'hand_r').multiply(new Quaternion(0,Math.sin(time*Math.PI/4),0,Math.cos(time*Math.PI/4)))
      const frame={...source,localPose}
      const layers=[{id:'layer',offsets:{upper_arm_l:[.1,0,.05]},mode:'additive',mask:{upper_arm_l:.5},weight:.7}]
      const solve=c=>evaluatePose3D(info,frame,submit,{seconds:time,diagnostics:true,constraints:[c],layers})
      const ordinary=solve(constraint)
      compare(q(ordinary.diagnostics.before,'hand_r'),expected)
      compare(q(ordinary.pose,'hand_r'),expected)
      const result=baseline?ordinary:solve({...constraint,endLimit:{rest:rest.toArray(),axis:[1,0,0],swing:0,twist:[0,0]}})
      const submitted=submit(result.actor)
      compare(q(submitted,'hand_r'),expected)
      if(!baseline)compare(q(submitted,end),rest)
      const identical=(a,b)=>a.every((x,i)=>x===b[i])
      assert(identical(submitted.worldMatrices,result.diagnostics.after.worldMatrices),'Submitted pose differs')
      assert(identical(frozen,view.readPose('other').worldMatrices),'Other actor moved')
      if(!baseline){
        const skin=view.readGeometry(source.id,mesh)
        const regions=[0,Math.floor(skin.indices.length/3)-1].map(i=>({id:String(i),mesh:'skin',triangles:[i]}))
        const hit=closestSurfacePair3D(skin,skin,{regions})
        assert(Number.isFinite(hit.gap),'Invalid posed surface clearance')
        if(saved.has(time))assert(hit.gap===saved.get(time),'Clearance changed after seeking')
        saved.set(time,hit.gap)
        contacts++
      }
      samples++
    }
    assert(maxError<=2e-6,'Local rotation error '+maxError)
    return {samples,contacts,maxError}
  }finally{view.dispose()}
}
