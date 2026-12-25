// Both solvers use the same sleep-disabled, frictionless oblique impact fixture.
export async function check(){
  const start=performance.now()
  const {PhysicsWorld3D}=await import('/dist/runtime-physics.js')
  const loaded=performance.now()
  const {default:R}=await import('/qa-rapier.js')
  await R.init()
  const ready=performance.now()
  const bodies=Array.from({length:64},(_,i)=>({
    id:String(i),position:i%2?[0,0,i-1]:[-.31,-.4,i],velocity:i%2?[0,0,0]:[1.2,0,0],
    geometry:{kind:'sphere',radius:.25},mass:1,surface:{friction:0,restitution:1}
  }))
  function trial(native){
    const world=native?new PhysicsWorld3D({gravity:[0,0,0],hz:120,iterations:12,bodies}):new R.World({x:0,y:0,z:0})
    try{
      const refs=[]
      if(!native){
        world.timestep=1/120
        world.numSolverIterations=12
        for(const b of bodies){
          const rb=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...b.position).setLinvel(...b.velocity).setCanSleep(false))
          world.createCollider(R.ColliderDesc.ball(.25).setMass(1).setFriction(0).setRestitution(1),rb)
          refs.push(rb)
        }
      }
      const before=performance.now()
      for(let i=0;i<120;i++)world.step()
      const ms=performance.now()-before
      const values=bodies.map(({id},i)=>{
        if(native)return world.state(id).velocity
        const {x,y,z}=refs[i].linvel()
        return [x,y,z]
      })
      for(const [i,v] of values.entries()){
        const target=i%2?[.432,.576,0]:[.768,-.576,0]
        if(!v.every((x,j)=>Math.abs(x-target[j])<=.025))throw Error('deflection '+i+' '+v)
      }
      return {ms,values}
    }finally{if(!native)world.free()}
  }
  const runs=[[],[]]
  for(let i=0;i<11;i++)for(const k of [i%2,1-i%2])runs[k].push(trial(k===0))
  return {browser:navigator.userAgent,loadMs:[loaded-start,ready-loaded],timings:runs.map(([warm,...samples])=>{
    if(samples.some(s=>JSON.stringify(s.values)!==JSON.stringify(warm.values)))throw Error('replay')
    return samples.map(s=>s.ms)
  })}
}
