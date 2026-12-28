// Run against an installed archive from its own working directory.
import {RigidWorld2D} from '@morvillestudios/maverick'
import assert from 'node:assert/strict'
const control=process.argv.includes('--baseline')
function setup(){
  const world=new RigidWorld2D({x:0,y:10})
  const floor=world.add({x:1500,y:2,shape:{kind:'rectangle',width:3010,height:2},mass:0})
  const bodies=Array.from({length:1000},(_,i)=>world.add({x:3*i,y:0,shape:{kind:'circle',radius:1}}))
  return {world,bodies,floor}
}
const dt=1/60
const sleeping=setup(),awake=setup()
const frame=sim=>sim.bodies.filter(b=>!b.sleeping).length
const durations=[[],[]]
for(let tick=0;tick<65;tick++){
  for(const body of awake.bodies)body.wake()
  for(const [index,sim] of [sleeping,awake].entries()){
    const start=performance.now()
    sim.world.step(dt)
    if(tick>34)durations[index].push(performance.now()-start)
  }
}
const active=[frame(sleeping),frame(awake)]
assert.deepEqual(active,[0,1000])
function agrees(){
  sleeping.bodies.forEach((a,i)=>{
    const b=awake.bodies[i]
    for(const [x,y] of [[a.x,b.x],[a.y,b.y],[a.velocity.x,b.velocity.x],[a.velocity.y,b.velocity.y]])
      assert(Math.abs(x-y)<=1e-7,'Position or velocity drift at '+i)
  })
}
agrees()
for(const sim of [sleeping,awake]){
  sim.world.add({x:3,y:-2.01,shape:{kind:'circle',radius:1},velocity:{x:0,y:3}})
  sim.world.step(dt)
  assert(!sim.bodies[1].sleeping)
  sim.bodies[2].impulse({x:0,y:-1})
  sim.bodies[3].wake()
  assert(!sim.bodies[2].sleeping&&!sim.bodies[3].sleeping)
  sim.floor.y+=5
  sim.world.step(dt)
}
const supportWake=frame(sleeping)
console.log(JSON.stringify({active,supportWake,durations}))
if(!control){assert.equal(supportWake,1000);agrees()}
