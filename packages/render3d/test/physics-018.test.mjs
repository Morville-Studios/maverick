import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PhysicsWorld3D} from '../dist/runtime-physics.js'
import {GroundController3D} from '../dist/ground-controller.js'
import {SolidSurface3D,castBox3D} from '../dist/solid-surface.js'
import {CompoundBody3D,FractureTree3D} from '../dist/compound.js'
import {PhysicsEffects3D,ForceField3D,buoyancy3D,sliderJoint3D} from '../dist/physics-effects.js'
import {applyWheels3D} from '../dist/wheels.js'

const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<=tol,a+' expected '+b+' ±'+tol)
const rotation=[0,0,0,1],origin=[0,0,0],geometry={kind:'sphere',radius:.1}
const body=(id,position=origin,mass=1)=>({id,position,mass,geometry})
const box=(id,position,halfExtents)=>({id,position,rotation,geometry:{kind:'box',halfExtents}})
const points=[[-1,0,-1],[-1,0,1],[1,0,-1],[1,0,1]]

test('G009 independent rays, drops and contacts on three surfaces plus heightfield hole',()=>{
  const surfaces=[
    new SolidSurface3D('mesh',{kind:'triangles',points,indices:[0,1,2,2,1,3]}),
    new SolidSurface3D('hull',{kind:'hull',points:[...points,[0,-1,0]]}),
    new SolidSurface3D('height',{kind:'heightfield',columns:3,origin:[-1,0,-1],spacing:2,heights:[0,0,0,0,0,0],holes:[1]})]
  for(const surface of surfaces)for(let i=0;i<100;i++){
    const x=i%10*.18-.81,z=Math.floor(i/10)*.18-.81
    const ray=surface.ray([x,4,z],[x,-1,z])
    near(ray.point[1],0,.005)
    near(surface.castSphere([x,.099,z],[x,.099,z],.1).center[1],.1,.005)
    const world=new PhysicsEffects3D({surfaces:[surface],hz:60,bodies:[{...body('drop',[x,2,z]),velocity:[0,-160,0]}]})
    world.step();world.step()
    near(world.state('drop').position[1],.1,.005)
    assert.equal(surface.ray([x+2,4,z],[x+2,-1,z]),undefined)
    assert.equal(surface.castSphere([x+2,4,z],[x+2,-1,z],.05),undefined)
  }
})

test('G010 four equal spheres around one mass retain local shape offsets',()=>{
  const parts=points.map(([x,y,z],i)=>({...body(String(i),[x+2,y,z]),rotation}))
  const compound=new CompoundBody3D(parts)
  assert.deepEqual(compound.center,[2,0,0])
  near(compound.inertia[0],4*(1+.004));near(compound.inertia[4],4*(2+.004));near(compound.inertia[8],4*(1+.004))
  for(let i=0;i<1000;i++){
    const p=compound.position
    compound.impulse([0,.001,0],[p[0]+1,p[1],p[2]])
    compound.step(1/60)
    const [a,b,c,d]=compound.colliders()
    for(const [u,v,expected] of [[a,b,2],[a,c,2],[b,c,Math.sqrt(8)],[a,d,Math.sqrt(8)]]){
      near(Math.hypot(...u.position.map((x,j)=>x-v.position[j])),expected,.001)
    }
  }
  near(compound.angular[2],1/compound.inertia[8])
})

test('G011 rotating and translating box casts against two walls',()=>{
  const walls=[box('far',[15,0,0],[.1,4,4]),box('near',[10,0,0],[.1,4,4])]
  const copy=structuredClone(walls)
  for(let i=0;i<500;i++){
    const angle=i*.013,spin=i%2?.42:0
    const probe={halfExtents:[1,.3,.4],rotation:[0,Math.sin(angle/2),0,Math.cos(angle/2)],spin:[0,spin,0]}
    const result=castBox3D(walls,origin,[20,0,0],probe)
    let lo=0,hi=1
    for(let j=0;j<40;j++){
      const t=(lo+hi)/2,a=angle+spin*t
      if(20*t+Math.abs(Math.cos(a))+.4*Math.abs(Math.sin(a))<9.9)lo=t
      else hi=t
    }
    assert.equal(result.id,'near');near(result.fraction,hi,.001)
    assert.equal(castBox3D(walls,origin,[-20,0,0],probe),undefined)
  }
  assert.deepEqual(walls,copy)
})

test('G012 all six relative axes, slider and break events',()=>{
  const setup=(drive)=>new PhysicsEffects3D({hz:120,gravity:origin,drives:[drive],
    bodies:[{...body('a',origin,0),accepts:0},body('b')]})
  for(let i=0;i<3;i++)for(const angular of [false,true]){
    const drive={limits:[-.5,.5],speed:1}
    const joint=sliderJoint3D('test','a','b',i,angular?{limits:[0,0]}:drive)
    if(angular)joint.angular[i]=drive
    const world=setup(joint)
    for(let k=0;k<120;k++){
      world.step()
      const s=world.state('b')
      if(k===10)near((angular?s.angular:s.velocity)[i],1,.05)
      if(k>=62)near(angular?2*Math.asin(s.rotation[i]):s.position[i],.5,angular?.017:.002)
      for(let j=0;j<3;j++)if(j!==i){near(s.position[j],0,.002);near(s.rotation[j],0,.008)}
    }
  }
  const broken=setup({...sliderJoint3D('fuse','a','b',0,{limits:[0,0]}),breakImpulse:2})
  broken.impulse('b',[1,0,0]);broken.step();assert.deepEqual(broken.takeBreaks(),[])
  broken.impulse('b',[2,0,0]);broken.step();assert.deepEqual(broken.takeBreaks(),['fuse'])
  broken.impulse('b',[3,0,0]);broken.step();assert.deepEqual(broken.takeBreaks(),[])
})

test('G013 spring sag, acceleration, braking, steering, slip, ramps and flight',()=>{
  const mass=1000,hz=240,stiffness=25000
  const wheels=points.map(mount=>({mount,travel:.4,radius:.3,stiffness,damping:4200,grip:1}))
  const road=(slope=0)=>(a,b)=>{
    const t=(a[1]-a[2]*slope)/(a[1]-b[1]-(a[2]-b[2])*slope)
    if(t<0||t>1)return
    return {point:a.map((v,i)=>v+t*(b[i]-v)),distance:.7*t,normal:[0,1,-slope].map(v=>v/Math.hypot(1,slope))}
  }
  const make=()=>new PhysicsWorld3D({hz,bodies:[{...box('car',[0,.68,0],[1,.5,2]),mass}]})
  const world=make()
  const step=(settings={},cast=road())=>{
    const contacts=applyWheels3D(world,'car',mass,wheels.map(w=>({...w,...settings})),cast)
    world.step();return contacts
  }
  for(let i=0;i<1000;i++)step()
  near(step()[0].compression,mass*9.81/(4*stiffness),.005)
  for(let i=0;i<hz*2;i++)step({drive:500})
  const before=world.state('car')
  near(before.velocity[2],4,.02)
  for(let i=0;i<hz*2;i++)step({brake:500})
  near(world.state('car').position[2]-before.position[2],4,.2)
  const corner=grip=>{
    const car=make()
    car.impulse('car',[0,0,5000])
    const contacts=applyWheels3D(car,'car',mass,wheels.map(w=>({...w,grip,steering:w.mount[2]>0?.4:0})),road())
    return {yaw:car.state('car').angular[1],slip:contacts[1].slip}
  }
  const normal=corner(1)
  assert.ok(normal.yaw>0&&corner(.1).slip>normal.slip)
  const ramp=step({},road(.003))
  assert.ok(ramp[1].compression>ramp[0].compression)
  assert.ok(step({drive:10000},()=>undefined).every(w=>!w.traction&&!w.normalForce))
})

test('G014 all six zone orders and entry/exit boundaries',()=>{
  const zones=[0,1,2].map(i=>({id:String(i),min:[i,-1,-1],max:[i+3,1,1],mode:i===1?'replace':'add',
    priority:i,gravity:[i+1,0,0],damping:i+1}))
  for(const a of zones)for(const b of zones)if(a!==b){
    const field=new ForceField3D([a,b,zones.find(v=>v!==a&&v!==b)])
    for(const [x,expected] of [[-1,0],[0,1],[1,2],[2,5],[3,5],[4,5],[4.001,3],[5,3],[5.001,0]]){
      const sample=field.sample([x,0,0],origin)
      assert.deepEqual(sample,{gravity:[expected,0,0],damping:expected})
    }
    const world=new PhysicsEffects3D({hz:60,gravity:origin,field,bodies:[{...body('probe',[5,0,0]),velocity:[1,0,0]}]})
    world.step();const vx=world.state('probe').velocity[0]
    near(vx,Math.exp(-3/60)+3/60);world.step();near(world.state('probe').velocity[0],vx)
  }
})

test('G015 three levels, 100 leaves, thresholds, conservation and reset',()=>{
  const tree=new FractureTree3D({body:body('root',origin,100),threshold:10,
    children:Array.from({length:10},(_,i)=>({body:body('part'+i,origin,10),threshold:5,
      children:Array.from({length:10},(_,j)=>({body:body('sub'+i+'-'+j)}))}))})
  assert.equal(tree.impact('root',9).length,0)
  for(const p of tree.impact('root',10)){
    assert.equal(tree.impact(p.id,4).length,0)
    assert.equal(tree.impact(p.id,5).length,10)
    assert.equal(tree.impact(p.id,8).length,0)
  }
  assert.equal(tree.bodies().length,100);near(tree.bodies().reduce((m,b)=>m+b.mass,0),100)
  tree.reset();assert.deepEqual(tree.bodies().map(b=>b.id),['root'])
})

test('G016 still and moving equilibrium, quasi-static waves and dry force',()=>{
  for(const [shape,volume] of [[{kind:'box',size:[2,2,2]},8],[{kind:'sphere',radius:1},4*Math.PI/3],
    [{kind:'cylinder',radius:1,height:2},2*Math.PI]]){
    const water={density:1000,level:0,velocity:[0,0,0],drag:5000}
    const world=new PhysicsEffects3D({hz:60,bodies:[body('float',[0,.4,0],500*volume)],
      floats:[{id:'float',shape,water:()=>water}]})
    for(let i=0;i<600;i++)world.step()
    near(world.state('float').position[1],0,.02)
    let peak=-Infinity,trough=Infinity
    for(let i=0;i<2400;i++){
      water.level=.2*Math.sin(i*Math.PI/600)
      water.velocity=[.5,.2*Math.PI/10*Math.cos(i*Math.PI/600),0]
      world.step()
      const y=world.state('float').position[1]
      if(i>1200){peak=Math.max(peak,y);trough=Math.min(trough,y)}
    }
    near((peak-trough)/2,.2,.01);near(world.state('float').velocity[0],.5,.01)
    assert.deepEqual(buoyancy3D(shape,[0,2,0],origin,water).force,origin)
  }
})

test('G017 translating and rotating platform carry, stops and release',()=>{
  for(const hz of [30,60,120])for(const release of ['jump','walk','stop']){
    const c=new GroundController3D({position:[1,1,0]})
    const slab=(t)=>({platform:'lift',platformYaw:t*Math.PI,min:[t-1.1,0,-1.1],max:[t+1.1,1,1.1]})
    c.step(1/hz,{},[slab(0)])
    for(let i=1;i<=20*hz;i++){
      const t=i/hz,s=c.step(1/hz,{},[slab(t)])
      assert.ok(s.grounded);near(s.x,t+Math.cos(t*Math.PI),.01);near(s.z,-Math.sin(t*Math.PI),.01)
    }
    if(release==='stop'){
      c.step(1/hz,{},[slab(20)]);assert.deepEqual(c.platformVelocity,[0,0,0]);continue
    }
    if(release==='jump')c.step(1/hz,{jump:true},[slab(20+1/hz)])
    else c.step(1/hz,{x:1},[])
    assert.ok(!c.state.grounded)
    const a=release==='jump'?Math.PI/hz:0
    near(c.platformVelocity[0],1-Math.PI*Math.sin(a),.01)
    near(c.platformVelocity[2],-Math.PI*Math.cos(a),.01)
  }
})
