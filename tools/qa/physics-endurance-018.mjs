import assert from 'node:assert/strict'
import { Worker, isMainThread, parentPort } from 'node:worker_threads'
import { createHash } from 'node:crypto'
import { writeFileSync, mkdirSync } from 'node:fs'
import { PhysicsWorld3D } from '../../packages/render3d/dist/runtime-physics.js'

function simulate() {
  const bodies=Array.from({length:500},(_,i)=>({
    id:'ball'+i,position:[i%25*2,1+(Math.floor(i/25)%4),Math.floor(i/25)*2],
    mass:1,geometry:{kind:'sphere',radius:.25}
  }))
  const links=Array.from({length:50},(_,i)=>{
    const a=i%10*2+Math.floor(i/10)*25
    return {id:'rod'+i,kind:'hinge',a:'ball'+a,b:'ball'+(a+1),
      pivotA:[1,0,0],pivotB:[-1,0,0],axisA:[0,1,0],axisB:[0,1,0]}
  })
  for(let i=0;i<20;i++)bodies.push({id:'lift'+i,kinematic:true,continuous:true,
    position:[i*2,.2,32],geometry:{kind:'box',halfExtents:[.8,.1,.8]}})
  const world=new PhysicsWorld3D({bodies,links,hz:60,iterations:4,floor:0})
  const ticks=[],hash=createHash('sha256')
  const states=new Float64Array(13*bodies.length)
  for(let tick=0;tick<36000;tick++){
    const start=performance.now()
    if(tick%60===0)for(let i=0;i<20;i++)
      world.setKinematicVelocity('lift'+i,[0,tick%120?-.3:.3,0])
    world.step()
    const elapsed=performance.now()-start
    let penetration=0,gap=0
    for(let i=0;i<bodies.length;i++){
      const s=world.state(bodies[i].id),j=i*13
      states.set(s.position,j);states.set(s.rotation,j+3);states.set(s.velocity,j+7);states.set(s.angular,j+10)
      if(i<500)penetration=Math.max(penetration,.25-s.position[1])
      if(i>=400&&i<420)penetration=Math.max(penetration,.35+world.state('lift'+(i-400)).position[1]-s.position[1])
    }
    for(const link of links){
      const [x,y,z]=world.state(link.a).position,[u,v,w]=world.state(link.b).position
      gap=Math.max(gap,Math.abs(Math.hypot(x-u,y-v,z-w)-2))
    }
    hash.update(states)
    const {impacts,remaining}=world.lastSweep
    ticks.push([tick,elapsed,penetration,gap,impacts,remaining])
    assert.ok(penetration<=.005&&gap<=.01,JSON.stringify({tick,penetration,gap}))
  }
  return {ticks,digest:hash.digest('hex')}
}

function trials(){
  return Array.from({length:1000},(_,i)=>{
    const speed=150+2*i,r=.005+(i%20)*.002
    const world=new PhysicsWorld3D({hz:60,gravity:[0,0,0],bodies:[
      {id:'thin',position:[0,0,0],geometry:{kind:'box',halfExtents:[.003,1,1]}},
      {id:'fast',position:[-1,0,0],velocity:[speed,0,0],mass:1,continuous:true,geometry:{kind:'sphere',radius:r}}
    ]})
    const hit=world.sweep('fast')
    world.step()
    const x=world.state('fast').position[0]
    assert.equal(hit?.obstacle,'thin')
    assert.ok(Math.abs(hit.seconds-(1-r-.003)/speed)<1e-7&&x<=-r-.003+1e-6)
    return [i,speed,r,x,world.lastSweep.impacts,world.lastSweep.remaining]
  })
}

if(!isMainThread)parentPort.postMessage(simulate())
else{
  const fast=trials()
  // Time the game and its verification replay separately. Running two
  // simulations at once measures CPU contention instead of the game.
  const {ticks,digest}=simulate()
  const replay=new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url))
    w.once('message',resolve);w.once('error',reject)
  })
  const other=await replay
  assert.equal(other.digest,digest)
  const times=ticks.map(t=>t[1]).sort((a,b)=>a-b)
  const summary={ticks:ticks.length,trials:fast.length,digest,p95ms:times[Math.ceil(times.length*.95)-1],
    penetration:Math.max(...ticks.map(t=>t[2])),gap:Math.max(...ticks.map(t=>t[3])),
    withheldSeconds:[...ticks,...fast].reduce((s,t)=>s+t[5],0)}
  mkdirSync('.artifacts',{recursive:true})
  writeFileSync('.artifacts/physics-endurance-018.json',JSON.stringify({summary,ticks,fast,worker:other.ticks}))
  console.log(summary)
  assert.ok(summary.p95ms<=8)
}
