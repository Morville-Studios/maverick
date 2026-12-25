import test from 'node:test'
import assert from 'node:assert/strict'
import RAPIER from '@dimforge/rapier3d-compat'
import { PhysicsWorld3D } from '../dist/runtime-physics.js'

// Existing lockfile dependency used by @types/three. Never imported by the runtime.
// Compare observables in SI units. Bounds fixed for 120 Hz before collecting results.
const bounds={fall:.042,impulse:1e-5,bounceHeight:.09,impactSpeed:.08,rest:.005,restSpeed:.025,
  stack:.015,rope:.015,spring:.01,hinge:.005}
const zero=[0,0,0],gravity=[0,-9.81,0],hz=120,iterations=12
const sphere={kind:'sphere',radius:.25},box={kind:'box',halfExtents:[.25,.25,.25]}
const ground={id:'base',position:[0,-.5,0],geometry:{kind:'box',halfExtents:[5,.5,5]}}
const pin={id:'base',position:zero,geometry:sphere}
const ball=(position,velocity=zero,mass=1)=>({id:'ball',mass,position,velocity,geometry:sphere})
const xyz=([x,y,z])=>({x,y,z})
const list=({x,y,z})=>[x,y,z]

await RAPIER.init()

function compare(name,expected,tolerance,values){
  const [actual,reference]=values
  if(process.env.MAVERICK_PHYSICS_REPORT==='1')console.log('reference',name,expected,actual,reference,tolerance)
  for(const value of values)assert.ok(Math.abs(value-expected)<=tolerance,name+' '+value+' vs '+expected)
  assert.ok(Math.abs(actual-reference)<=tolerance,name+' diverged '+actual+' vs '+reference)
}

function run({bodies,links=[],g=gravity,ticks=hz,impulse,before},observe){
  const world=new PhysicsWorld3D({bodies,links,gravity:g,hz,iterations})
  const reference=new RAPIER.World(xyz(g))
  reference.timestep=1/hz
  reference.numSolverIterations=iterations
  const byId=new Map()
  try{
    for(const {id,geometry,position,mass=0,velocity=zero,surface={},kinematic,continuous=false} of bodies){
      const body=reference.createRigidBody((mass?RAPIER.RigidBodyDesc.dynamic():
        kinematic?RAPIER.RigidBodyDesc.kinematicVelocityBased():RAPIER.RigidBodyDesc.fixed()).setCcdEnabled(continuous)
        .setTranslation(...position).setLinvel(...velocity).setCanSleep(false))
      const shape=geometry.kind==='sphere'?RAPIER.ColliderDesc.ball(geometry.radius):RAPIER.ColliderDesc.cuboid(...geometry.halfExtents)
      reference.createCollider(shape.setMass(mass).setRestitution(surface.restitution??0).setFriction(surface.friction??.5),body)
      byId.set(id,body)
    }
    const o=xyz(zero)
    for(const link of links){
      const joint=link.kind==='spring'?RAPIER.JointData.spring(link.length,link.stiffness,link.damping,o,o):
        link.kind==='rope'?RAPIER.JointData.rope(link.length,o,o):
        RAPIER.JointData.revolute(xyz(link.pivotA),xyz(link.pivotB),xyz(link.axisA))
      reference.createImpulseJoint(joint,byId.get(link.a),byId.get(link.b),true)
    }
    if(impulse){
      world.impulse('ball',impulse)
      byId.get('ball').applyImpulse(xyz(impulse),true)
    }
    const results=[[],[]]
    const read=id=>({position:list(byId.get(id).translation()),velocity:list(byId.get(id).linvel())})
    for(let i=0;i<ticks;i++){
      before?.(i,{
        move(id,v){world.setKinematicVelocity(id,v);byId.get(id).setLinvel(xyz(v),true)},
        push(id,j){world.impulse(id,j);byId.get(id).applyImpulse(xyz(j),true)}
      })
      world.step()
      reference.step()
      results[0].push(observe(id=>world.state(id)))
      results[1].push(observe(read))
    }
    return results
  }finally{reference.free()}
}

const last=series=>series.map(samples=>samples.at(-1))

test('independent fall, impulse and replay',()=>{
  const config={bodies:[ball([0,5,0],zero,2)],impulse:[4,0,0]}
  const sequence=()=>run(config,state=>state('ball'))
  const first=sequence()
  assert.deepEqual(sequence(),first)
  compare('fall',5-9.81/2,bounds.fall,last(first).map(s=>s.position[1]))
  compare('impulse',2,bounds.impulse,last(first).map(s=>s.velocity[0]))
})

test('independent rebound height after dropping two metres',()=>{
  const surface={restitution:.75}
  const trajectory=run({bodies:[{...ground,surface},{...ball([0,2.25,0]),surface}],ticks:160},state=>state('ball').position[1])
  compare('bounce',.25+2*.75**2,bounds.bounceHeight,trajectory.map(samples=>Math.max(...samples.slice(85))))
})

test('independent equal mass collision conserves momentum and restitutes',()=>{
  const surface={restitution:1}
  const bodies=[{...ball([-1,0,0],[2,0,0]),surface},{...ball([1,0,0],[-2,0,0]),id:'other',surface}]
  const result=last(run({bodies,g:zero},state=>[state('ball').velocity[0],state('other').velocity[0]]))
  compare('momentum',0,bounds.impulse,result.map(([a,b])=>a+b))
  compare('impact',-2,bounds.impactSpeed,result.map(([a])=>a))
})

test('independent sphere rest',()=>{
  const result=last(run({bodies:[ground,ball([0,1,0])],ticks:360},state=>state('ball')))
  compare('rest',.25,bounds.rest,result.map(s=>s.position[1]))
  compare('rest speed',0,bounds.restSpeed,result.map(s=>Math.hypot(...s.velocity)))
})

test('independent three-box stack remains supported',()=>{
  const bodies=[ground,...[0,1,2].map(i=>({...ball([0,.25+.5*i,0]),id:String(i),geometry:box}))]
  const result=last(run({bodies,ticks:600},state=>[state('0'),state('1'),state('2')]))
  for(let i=0;i<3;i++){
    compare('stack '+i,.25+.5*i,bounds.stack,result.map(s=>s[i].position[1]))
    compare('stack speed '+i,0,bounds.restSpeed,result.map(s=>Math.hypot(...s[i].velocity)))
  }
})

for(const kind of ['rope','spring','hinge'])test('independent '+kind+' constraint residual',()=>{
  const link={kind,id:'joint',a:'base',b:'ball',length:1,stiffness:100,damping:24,
    pivotA:zero,pivotB:[-1,0,0],axisA:[0,1,0],axisB:[0,1,0]}
  const bodies=[pin,ball([kind==='spring'?2:1,0,0])]
  const result=run({bodies,g:zero,links:[link],impulse:kind==='hinge'?[0,0,-2]:[2,0,0],ticks:360},
    state=>Math.hypot(...state('ball').position))
  compare(kind,1,bounds[kind],kind==='spring'?last(result):result.map(samples=>Math.max(...samples)))
})

for(const mode of ['floor','sphere CCD','capsule CCD'])test(mode+' preserves outgoing speed independently of impact phase',()=>{
  const surface={restitution:.75}
  let worst=0
  for(let i=0;i<10;i++){
    const drop=2+i*.005,offset=mode==='capsule CCD'?.5:.25
    const body={...ball([0,drop+offset,0]),continuous:mode!=='floor',surface}
    if(mode==='capsule CCD')body.geometry={kind:'capsule',radius:.25,height:1,axis:[0,1,0]}
    const world=new PhysicsWorld3D({bodies:mode==='floor'?[body]:[{...ground,surface},body],
      floor:mode==='floor'?0:undefined,hz,gravity,iterations})
    let peak=-Infinity
    for(let tick=0;tick<160;tick++){
      world.step()
      if(tick>85)peak=Math.max(peak,world.state('ball').position[1])
    }
    worst=Math.max(worst,Math.abs(peak-offset-drop*.75**2))
  }
  if(process.env.MAVERICK_PHYSICS_REPORT==='1')console.log('reference',mode,'worst error',worst)
  assert.ok(worst<=bounds.bounceHeight,mode+' worst rebound error '+worst)
})

test('fast moving pair collides midstep with correct end velocities, positions and momentum',()=>{
  const surface={restitution:1}
  const a={...ball([-1,0,0],[180,0,0]),continuous:true,surface}
  const b={...ball([1,0,0],[-180,0,0]),continuous:true,id:'second',surface}
  const world=new PhysicsWorld3D({bodies:[a,b],gravity:zero,hz,iterations})
  world.step()
  assert.equal(world.state(a.id).velocity[0],-180)
  assert.equal(world.state(b.id).velocity[0],180)
  assert.ok(Math.abs(world.state(a.id).position[0]+1)<1e-6)
  assert.ok(Math.abs(world.state(b.id).position[0]-1)<1e-6)
})

test('a distant wall behind the first impact must not change restitution',()=>{
  const body={...ball([0,0,0],[600,0,0]),continuous:true,surface:{restitution:1}}
  const wall=(id,x,e)=>({id,position:[x,0,0],geometry:{kind:'box',halfExtents:[.1,2,2]},surface:{restitution:e}})
  const near=wall('near',1,.25),far=wall('far',1.5,.95)
  for(const bodies of [[near,far,body],[body,far,near]]){
    const world=new PhysicsWorld3D({bodies,gravity:zero,hz})
    world.step()
    assert.ok(Math.abs(world.state(body.id).velocity[0]+150)<1e-6)
  }
})

const slider={...ball([0,.25,0],[2,0,0]),geometry:box}

test('slide to rest under Coulomb friction',()=>{
  const end=last(run({bodies:[ground,{...slider,velocity:zero}],ticks:180,before(i,{push}){if(i===60)push('ball',[2,0,0])}},state=>state('ball')))
  compare('slide',2**2/(2*.5*9.81),.06,end.map(s=>s.position[0]))
  compare('slide speed',0,.025,end.map(s=>Math.hypot(...s.velocity)))
})

test('translating platform picks up and stops a box',()=>{
  const bodies=[{...ground,kinematic:true},{...slider,velocity:zero}]
  const result=run({bodies,ticks:300,before(i,{move}){
    if(i===60)move('base',[.5,0,0])
    if(i===180)move('base',zero)
  }},state=>state('ball'))
  compare('carried position',.5,.05,result.map(s=>s[179].position[0]))
  compare('carried velocity',.5,.04,result.map(s=>s[179].velocity[0]))
  compare('stopped speed',0,.025,last(result).map(s=>Math.hypot(...s.velocity)))
})

for(const stagger of [0,.03])test('six box tower, offset '+stagger+' m, remains supported for ten seconds',()=>{
  const stack=Array.from({length:6},(_,i)=>({...ball([i%2*stagger,.25+.5*i,0]),id:String(i),geometry:box}))
  const end=last(run({bodies:[ground,...stack],ticks:1200},state=>stack.map(b=>state(b.id))))
  for(const [i,b] of stack.entries()){
    compare('height '+i,b.position[1],.03,end.map(s=>s[i].position[1]))
    compare('residual '+i,0,.025,end.map(s=>Math.hypot(...s[i].velocity)))
  }
})

test('three suspended rope links under repeated loads',()=>{
  const chain=['first','second','third'].map((id,i)=>({...ball([0,-1-i,0]),id}))
  const bodies=[pin,...chain]
  const links=chain.map(({id},i)=>({id,kind:'rope',a:bodies[i].id,b:id,length:1}))
  const result=run({bodies,links,ticks:600,before(i,{push}){if(i%60===0)push('third',[.2,-1,0])}},
    state=>Math.max(...links.map(({a,b})=>Math.hypot(...state(a).position.map((x,i)=>x-state(b).position[i])))))
  compare('chain worst',1,.03,result.map(s=>Math.max(...s)))
})

test('door stays on hinge under repeated pushes',()=>{
  const link={kind:'hinge',id:'door',a:'base',b:'ball',pivotA:zero,pivotB:[-1,0,0],axisA:[0,1,0],axisB:[0,1,0]}
  const bodies=[pin,{...ball([1,0,0]),geometry:{kind:'box',halfExtents:[.65,1,.05]}}]
  const result=run({bodies,links:[link],ticks:600,before(i,{push}){if(i%60===0)push('ball',[0,0,-1])}},
    state=>Math.abs(1-Math.hypot(...state('ball').position)))
  compare('door radius error',0,.015,result.map(s=>Math.max(...s)))
})

test('fast box stops against a thin wall',()=>{
  const surface={friction:0}
  const bodies=[{...slider,surface,position:[-1,0,0],velocity:[300,0,0],continuous:true},
    {id:'wall',surface,position:zero,geometry:{kind:'box',halfExtents:[.01,2,2]}}]
  const samples=run({bodies,g:zero,ticks:10},state=>state('ball'))
  const end=last(samples)
  compare('box CCD at impact',-.26,.01,samples.map(series=>series[0].position[0]))
  // The reference clips the first step then rebounds despite zero restitution.
  // Require Maverick to meet the resting target regardless of that discrepancy.
  const speed=({velocity})=>Math.hypot(...velocity)
  if(process.env.MAVERICK_PHYSICS_REPORT==='1')console.log('reference box resting',end.map(s=>[s.position[0],speed(s)]))
  assert.ok(Math.abs(end[0].position[0]+.26)<=.01)
  assert.ok(speed(end[0])<=.025)
  assert.ok(samples.every(series=>series.every(s=>s.position[0]<=-.25)))
})

test('oblique frictionless billiards preserve vector momentum, energy and normal restitution',()=>{
  // Contact normal (0.6,0.8). Equal masses exchange normal components and retain tangent speeds.
  const surface={friction:0,restitution:1}
  const bodies=[{...ball([-.31,-.4,0],[1.2,0,0]),surface},
    {...ball(zero),id:'other',surface}]
  const sequence=()=>run({bodies,g:zero,ticks:30},state=>[state('ball').velocity,state('other').velocity])
  const frames=sequence()
  assert.deepEqual(sequence(),frames)
  const result=last(frames)
  for(const axis of [0,1,2])compare('momentum '+axis,axis===0?1.2:0,bounds.impulse,
    result.map(([a,b])=>a[axis]+b[axis]))
  compare('kinetic energy',.72,.001,result.map(([a,b])=>(Math.hypot(...a)**2+Math.hypot(...b)**2)/2))
  compare('normal separation',.72,.025,result.map(([a,b])=>.6*(b[0]-a[0])+.8*(b[1]-a[1])))
  compare('deflection',.576,.025,result.map(([,b])=>b[1]))
})

test('mixed stack retains all three levels over five seconds',()=>{
  const bodies=[ground,...[box,box,sphere].map((geometry,i)=>({
    ...ball([0,.25+.5*i,0]),id:String(i),geometry}))]
  const result=last(run({bodies,ticks:600},state=>[0,1,2].map(i=>state(String(i)).position[1])))
  for(let i=0;i<3;i++) compare('mixed level '+i,.25+.5*i,bounds.stack,result.map(level=>level[i]))
})
