import test from 'node:test'
import assert from 'node:assert/strict'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {PhysicsWorld3D} from '../dist/runtime-physics.js'

const zero=[0,0,0]
const elastic={restitution:1,friction:0}
const sphere={kind:'sphere',radius:.1}
const cube={kind:'box',halfExtents:[.1,.1,.1]}
const mover={id:'m',geometry:sphere,mass:1,position:zero,velocity:[600,0,0],continuous:true,surface:elastic}
const wall=x=>({id:'wall'+x,position:[x,0,0],geometry:{kind:'box',halfExtents:[.1,2,2]},surface:elastic})
const room={gravity:zero,bodies:[mover,wall(1),wall(-1)]}
const close=(actual,target,e=1e-5)=>assert.ok(Math.abs(actual-target)<=e,actual+' vs '+target)

function playback(config,frames=[1]){
  const w=new PhysicsWorld3D(config)
  const trace=[]
  // Render intervals expressed in fixed ticks. Observe the world between batches.
  for(let frame=0;trace.length<120;frame++){
    const steps=frames[frame%frames.length]
    for(let k=0;k<steps&&trace.length<120;k++){
      if(trace.length===60)w.setKinematicVelocity('wall1',[-.03,0,0])
      w.step()
      trace.push([w.state('m'),w.state('wall1'),w.lastSweep])
    }
    w.colliders()
  }
  return trace
}

if(!isMainThread&&workerData?.replay)parentPort.postMessage(playback(workerData.replay,[3,1,0,4]))
else {
  for(const geometry of [sphere,cube,{kind:'capsule',height:.6,radius:.1,axis:[0,1,0]}]){
    test(geometry.kind+' resolves three elastic bounces in one tick',()=>{
      const w=new PhysicsWorld3D({...room,bodies:[{...mover,geometry},wall(1),wall(-1)]})
      assert.equal(w.step(),3)
      assert.deepEqual(w.lastSweep,{impacts:3,remaining:0})
      close(w.state('m').position[0],-.2)
      close(w.state('m').velocity[0],-600)
    })
  }

  test('limited impact budget withholds unsafe travel',()=>{
    const w=new PhysicsWorld3D({...room,maxImpacts:1})
    w.step()
    assert.equal(w.lastSweep.impacts,1)
    close(w.lastSweep.remaining,4.2/600)
    close(w.state('m').position[0],.8)
    assert.throws(()=>new PhysicsWorld3D({...room,maxImpacts:0}))
  })

  for(const geometry of [{kind:'box',halfExtents:[1,.1,.1]},{kind:'capsule',height:2.2,radius:.1,axis:[1,0,0]}]){
    test(geometry.kind+' hits ceiling during a half turn even with two clear endpoints',()=>{
      const speed=Math.PI*120
      const rotor={...mover,geometry,velocity:zero,angular:[0,0,speed]}
      const ceiling={id:'roof',geometry:{kind:'box',halfExtents:[3,.1,3]},position:[0,.8,0]}
      const w=new PhysicsWorld3D({bodies:[rotor,ceiling],gravity:zero})
      const initial=w.state('m')
      const angle=geometry.kind==='box'?Math.asin(.7/Math.hypot(1,.1))-Math.atan(.1):Math.asin(.6)
      const hit=w.sweep('m')
      close(hit.seconds*speed,angle)
      close(hit.normal[1],-1)
      close(hit.point[1],.7)
      assert.equal(hit.obstacle,'roof')
      assert.deepEqual(w.state('m'),initial)
      assert.equal(w.tick,0)
      assert.equal(w.sweep('m',hit.seconds*.9),undefined)
      w.step()
      assert.ok(w.lastSweep.impacts>=1)
      assert.equal(w.lastSweep.remaining,0)
      assert.ok(w.state('m').velocity[1]<0)
    })
  }

  test('oblique fast box against a thin wall, moving target and masks',()=>{
    const rotation=[0,0,Math.sin(Math.PI/8),Math.cos(Math.PI/8)]
    const w=new PhysicsWorld3D({gravity:zero,bodies:[{...mover,rotation,geometry:cube},
      {...wall(.3),accepts:0},{...wall(1),kinematic:true,velocity:[-60,0,0],geometry:{kind:'box',halfExtents:[.0005,2,2]}}]})
    const hit=w.sweep('m')
    assert.equal(hit.obstacle,'wall1')
    close(hit.seconds,(.9995-.1*Math.SQRT2)/660,1e-10)
    w.step()
    close(w.state('m').velocity[0],-720)
    close(w.state('wall1').position[0],.5)
    assert.equal(w.lastSweep.remaining,0)
    assert.throws(()=>w.setKinematicVelocity('m',zero))
    assert.throws(()=>w.sweep('m',-1))
    assert.throws(()=>new PhysicsWorld3D({bodies:[{...mover,kinematic:true}]}))
  })

  test('swept platform drives a discrete body without taking an impulse itself',()=>{
    const w=new PhysicsWorld3D({bodies:[{...wall(1),kinematic:true,continuous:true,velocity:[-300,0,0]},
      {...mover,continuous:false,velocity:zero}],gravity:zero})
    w.step()
    close(w.state('m').velocity[0],-600)
    close(w.state('wall1').velocity[0],-300)
    close(w.state('wall1').position[0],-1.5)
  })

  test('translating all poses preserves floor contact, clock and motion',()=>{
    const w=new PhysicsWorld3D({floor:0,gravity:zero,bodies:[{...mover,velocity:[0,-180,0],position:[0,1.6,0]},wall(1)]})
    close(w.sweep('m').seconds,1/120)
    w.step()
    close(w.state('m').velocity[1],180)
    w.translate([500,-100,900])
    assert.equal(w.tick,1)
    close(w.state('m').velocity[1],180)
    assert.deepEqual(w.state('wall1').position,[501,-100,900])
    close(w.sweep('m',0).seconds,0)
    w.step()
    close(w.state('m').position[1],-98.4)
    assert.throws(()=>w.translate([0,NaN,0]))
    close(w.state('m').position[1],-98.4)
  })

  test('tangential spin around the contact normal permits safe travel',()=>{
    const w=new PhysicsWorld3D({floor:0,gravity:zero,bodies:[
      {...mover,geometry:cube,angular:[0,50,0],velocity:[1,0,0],position:[0,.1,0]}]})
    assert.equal(w.sweep('m').seconds,0)
    w.step()
    assert.deepEqual(w.lastSweep,{impacts:0,remaining:0})
    close(w.state('m').position[0],1/120)
  })

  test('falling, rotating continuous boxes settle without exhausting the budget',()=>{
    for(const floor of [0,undefined])for(const spin of [0,1,10,100]){
      const bodies=[{id:'box',mass:1,geometry:{kind:'box',halfExtents:[.5,.5,.5]},angular:[0,0,spin],
        position:[0,3,0],velocity:[1,0,0],continuous:true}]
      if(floor===undefined)bodies.push({id:'base',position:[0,-.5,0],geometry:{kind:'box',halfExtents:[20,.5,20]}})
      const w=new PhysicsWorld3D({floor,bodies})
      for(let i=0;i<500;i++){
        w.step()
        assert.equal(w.lastSweep.remaining,0)
      }
      close(w.state('box').position[1],.5,.005)
      close(Math.hypot(...w.state('box').velocity),0,.025)
    }
  })

  test('main and worker replay the same moving-wall inputs for 120 ticks',async()=>{
    const replay={gravity:zero,bodies:[{...mover,geometry:cube},{...wall(1),kinematic:true},wall(-1)]}
    const expected=playback(replay)
    assert.ok(expected.every(([, ,s])=>s.remaining===0))
    assert.deepEqual(playback(replay),expected)
    for(const batches of [[2],[4],[0,3,2,1,4]])assert.deepEqual(playback(replay,batches),expected)
    const worker=new Worker(new URL(import.meta.url),{workerData:{replay}})
    const actual=await new Promise((resolve,reject)=>{
      worker.once('error',reject)
      worker.once('message',resolve)
      worker.once('exit',code=>reject(Error('No worker reply, exit '+code)))
    })
    assert.deepEqual(actual,expected)
  })
}
