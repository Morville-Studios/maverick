// Optional arguments are absolute file URLs of a packed runtime and its validator.
import {idleRig,impulse,launch} from './idle-rig.mjs'
const {CharacterPhysics3D}=await import(process.argv[2]??'../dist/runtime-physics.js')
const {validatePhysics}=await import(process.argv[3]??'../../physics-contract/index.mjs')
const {snapshot,pose,probes,joints}=idleRig(validatePhysics)
const rig=new CharacterPhysics3D(snapshot,pose,60,0,{probes,joints,rest:true})
rig.impact('spine_upper',impulse,launch)
let longest=0,streak=0,slept,peak=0
for(let i=1;i<=1200;i++){
  rig.step(pose)
  const state=rig.checkpoint().state
  const max=Math.max(...state.map(b=>Math.hypot(...b.velocity,...b.angular)))
  streak=max<.1?streak+1:0
  longest=Math.max(longest,streak)
  if(rig.motion?.sleeping)slept??=i
  if(rig.motion?.quietTicks)peak=Math.max(peak,rig.motion.jitter)
  if(i%600===0){
    const foot=state.find(b=>b.id==='right_foot')
    console.log({tick:i,linear:Math.hypot(...foot.velocity),angular:Math.hypot(...foot.angular),longest,slept,peak})
  }
}
for(const mode of ['checkpoint','motion']){
  if(mode==='motion'&&!rig.motion)continue
  const samples=[]
  let records=0
  for(let n=0;n<101;n++){
    const start=performance.now()
    for(let i=0;i<240;i++){
      const value=mode==='checkpoint'?rig.checkpoint():rig.motion
      if(!n)records+=value.state?.length??0
    }
    if(n)samples.push(performance.now()-start)
  }
  console.log({mode,bodyRecordsPer240:records,medianMs:samples.sort((a,b)=>a-b)[50]})
}
rig.dispose()
