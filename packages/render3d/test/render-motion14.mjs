// Shared actor control. Exercise the installed renderer and its actual GLB pose reader.
export async function check(){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {evaluatePose3D,facialTrack3D,inspectJointPath3D}=await import('@morvillestudios/maverick/production')
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  const view=createViewport(document.createElement('canvas'))
  const camera={kind:'perspective',position:[0,1,4],target:[0,1,0],fov:.8}
  const source={asset:'rig',id:'lead',inspectMorphs:true,bakedJoints:['foot_l']}
  const tolerance=1e-6
  let samples=0,draws=0,worst=0,returns=0
  function same(a,b,label){
    assert(a.length===b.length,'Shape changed '+label)
    for(let i=0;i<a.length;i++){
      const delta=Math.abs(a[i]-b[i])
      assert(delta<=tolerance,label+' at '+i+' error '+delta)
      worst=Math.max(worst,delta)
    }
  }
  function submit(actor,evaluateOnly=true){
    const stats=view.render({camera,nodes:[],actors:[actor]},{evaluateOnly})
    assert(stats.status==='ready'&&(evaluateOnly?stats.draws===0&&stats.triangles===0:stats.draws>0),
      'Unexpected draw during '+(evaluateOnly?'evaluation':'presentation'))
    if(evaluateOnly)samples++
    else draws++
    return view.readPose(actor.id)
  }
  try{
    view.resize(192,192,1)
    const info=await view.loadGLB('rig',await (await fetch('/rowan.glb')).arrayBuffer())
    const channels=[
      {name:'speech',morphs:{seal:1},keys:[{seconds:0,weight:0},{seconds:.495,weight:0},
        {seconds:.5,weight:1},{seconds:.505,weight:0},{seconds:1,weight:0}]},
      {name:'expression',morphs:{smile:1},keys:[{seconds:0,weight:.1},{seconds:1,weight:.4}]}
    ]
    const saved=new Map()
    const foot=4*info.joints.indexOf('foot_l')
    assert(foot>=0,'Missing protected joint')
    const hold={id:'grip',base:'upper_arm_l',middle:'forearm_l',end:'hand_l',
      target:[.3,1.22,.17],pole:[.5,1,-1],window:{start:0,end:1,attack:.125,release:.125}}
    for(const hz of [24,30,60]){
      const sequence=Array.from({length:2*hz+1},(_,i)=>i/(2*hz))
      const replay=sequence.slice().reverse()
      const face=facialTrack3D(info,structuredClone(channels))
      const reopened=facialTrack3D(info,JSON.parse(JSON.stringify(channels)))
      // Check every half-frame, then reverse through a reopened facial track.
      // Keep the explicit cuts, pause and brief consonant contact checks.
      const cuts=[0,.25,.5-1/(2*hz),.5,.5+1/(2*hz),.75,1,.5,.5,.125,.75,0]
      for(const [i,t] of [...sequence,...replay,...cuts].entries()){
        const base={...source,motion:{clip:'walk',seconds:t},rotation:[0,.35*t,0]}
        const before=submit(base)
        const track=i<sequence.length?face:reopened
        const result=evaluatePose3D(info,track(base,t),submit,{seconds:t,diagnostics:true,
          layers:[{id:'wave',mode:'additive',weight:Math.min(1,4*t,4*(1-t)),
            offsets:{upper_arm_r:[.3,0,.15],hand_r:[0,.2*Math.sin(4*Math.PI*t),0],foot_l:[1,0,0]},
            mask:{upper_arm_r:1,hand_r:1}}],constraints:[hold]})
        const expected=result.diagnostics.after
        const morphs=()=>['seal','smile'].map(target=>{
          const report=view.readMorphs(source.id).find(r=>r.target===target)
          assert(report,'Missing '+target)
          return report.final
        })
        const weights=morphs()
        same(weights,[Number(t===.5),.1+.3*t],'speech and expression at '+t)
        const visible=submit(result.actor,false)
        for(const key of ['rotations','worldRotations','worldMatrices'])
          same(visible[key],expected[key],key+' at '+t)
        same(morphs(),weights,'visible face at '+t)
        same(visible.rotations.slice(foot,foot+4),before.rotations.slice(foot,foot+4),'masked foot')
        if(saved.has(t)){
          same(visible.worldMatrices,saved.get(t),'replay at '+t)
          returns++
        }
        else saved.set(t,visible.worldMatrices.slice())
        if(t===.5){
          const held=visible.rotations.slice(foot,foot+4)
          const path=inspectJointPath3D(sequence,()=>held,{maxTravel:0,tolerance})
          assert(path.travel===0&&path.firstViolation===undefined,'stationary joint accumulated travel')
        }
      }
    }
    assert(saved.get(0).some((x,i)=>Math.abs(x-saved.get(.5)[i])>.01),'No visible pose change')
    assert(draws===498&&returns>=353,'incomplete half-frame replay')
    return {samples,draws,worst,uniqueTimes:saved.size,returns}
  }finally{view.dispose()}
}
