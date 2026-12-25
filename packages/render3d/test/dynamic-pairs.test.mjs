import test from 'node:test'
import assert from 'node:assert/strict'
import {PhysicsWorld3D} from '../dist/runtime-physics.js'

import {convexGeometry3D,compoundGeometry3D} from '../dist/solid-geometry.js'
const cube=h=>[-h,h].flatMap(x=>[-h,h].flatMap(y=>[-h,h].map(z=>[x,y,z])))
const hull=convexGeometry3D(cube(.25))
const box={kind:'box',halfExtents:[.25,.25,.25]}
const child=(x,i)=>({id:String(i),mass:1,position:[x,0,0],rotation:[0,0,0,1],geometry:{kind:'box',halfExtents:[.125,.25,.25]}})
const pair=compoundGeometry3D([-.125,.125].map(child))
const shapes=[hull,pair,
  {kind:'sphere',radius:.25},
  {kind:'box',halfExtents:[.25,.25,.25]},
  {kind:'capsule',height:.8,axis:[0,1,0],radius:.25}
]
// Equal masses, central elastic impact, no slip or external force. The X velocities exchange.
for(const a of shapes)for(const b of shapes)test('019-B1 '+a.kind+' into '+b.kind,()=>{
  const common={mass:1,surface:{friction:0,restitution:1}}
  for(const continuous of [false,true])for(const enabled of [true,false])for(const reverse of [false,true]){
    const speed=continuous?360:3
    const bodies=[{...common,continuous,id:'a',geometry:a,position:[-1,0,0],velocity:[speed,0,0]},
      {...common,id:'b',geometry:b,position:[0,0,0],accepts:enabled?-1:0}]
    const world=new PhysicsWorld3D({gravity:[0,0,0],bodies:reverse?bodies.reverse():bodies})
    for(let i=0;i<(continuous?1:40);i++)world.step()
    const left=world.state('a'),right=world.state('b')
    const detail=JSON.stringify({reverse,continuous,enabled,left,right})
    assert.ok(Math.abs(left.velocity[0]-(enabled?0:speed))<1e-5,detail)
    assert.ok(Math.abs(right.velocity[0]-(enabled?speed:0))<1e-5,detail)
    assert.ok(enabled?left.position[0]<right.position[0]:left.position[0]>right.position[0],detail)
  }
})

const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)
const place=(geometry,id='a',y=0)=>({id,geometry,mass:1,position:[0,y,0]})
const gravity=[0,0,0]
for(const g of [hull,pair]){
  test('019-B1 '+g.kind+' uniform inertia, off-centre impulse and friction',()=>{
    const world=new PhysicsWorld3D({gravity,bodies:[place(g)]})
    world.impulse('a',[1,0,0],[0,.25,0])
    near(world.state('a').angular[2],-6)
    const sliding=new PhysicsWorld3D({floor:0,bodies:[{...place(g,'a',.25),velocity:[1,0,0]}]})
    for(let i=0;i<20;i++)sliding.step()
    assert.ok(sliding.state('a').velocity[0]<.95)
  })
  test('019-B1 '+g.kind+' mixed stack and hinge under gravity',()=>{
    const world=new PhysicsWorld3D({floor:0,bodies:[place(box,'base',.25),place(g,'top',.75)]})
    for(let i=0;i<480;i++)world.step()
    near(world.state('top').position[1],.75,.002)
    near(world.state('top').velocity[1],0,.02)
    const hinge=new PhysicsWorld3D({bodies:[place(g),{...place(box,'fixed',1),mass:0}],
      links:[{id:'pin',a:'fixed',b:'a',kind:'hinge',pivotA:[0,-1,0],pivotB:gravity,axisA:[1,0,0],axisB:[1,0,0]}]})
    for(let i=0;i<120;i++)hinge.step()
    near(hinge.state('a').position[1],0)
  })
  test('019-B1 '+g.kind+' 1 mm wall, 600 m/s and exact sweep',()=>{
    const bodies=[{...place(g),position:[-2,0,0],velocity:[600,0,0],continuous:true},
      {id:'wall',position:gravity,geometry:{kind:'box',halfExtents:[.0005,2,2]}}]
    const world=new PhysicsWorld3D({gravity,bodies})
    near(world.sweep('a').seconds,1.7495/600,1e-10)
    world.step()
    near(world.state('a').position[0],-.2505)
    near(world.lastSweep.remaining,0)
  })
}

import {raycast3D,castShape3D,overlapShape3D} from '../dist/runtime-physics.js'
test('019-B1 compound cavity and non-box hull survive world queries and rotation',()=>{
  const fork=compoundGeometry3D([-.5,.5].map(child))
  const world=new PhysicsWorld3D({gravity,bodies:[place(fork)]})
  const snap=world.colliders()
  const from=[0,0,-2],to=[0,0,2]
  assert.equal(raycast3D(snap,from,to),undefined)
  assert.equal(castShape3D(snap,from,to,{kind:'sphere',radius:.1}),undefined)
  assert.deepEqual(overlapShape3D(snap,[.5,0,0],{kind:'sphere',radius:.1}),['a'])
  near(raycast3D(snap,[.5,0,-2],[.5,0,2]).distance,1.75)
  const tetra=convexGeometry3D([[0,0,0],[1,0,0],[0,1,0],[0,0,1]])
  assert.deepEqual(tetra.center,[.25,.25,.25])
  const rotated=new PhysicsWorld3D({gravity,bodies:[{...place(tetra),position:tetra.center,rotation:[0,0,1,0]}]})
  const hit=raycast3D(rotated.colliders(),[.4,.4,2],[.4,.4,-1])
  near(hit.distance,1.2)
  near(hit.normal[2],1/Math.sqrt(3))
  assert.equal(raycast3D(rotated.colliders(),[-.4,-.4,2],[-.4,-.4,-1]),undefined)
})
test('019-B1 malformed geometry rejected',()=>{
  assert.throws(()=>convexGeometry3D([[0,0,0],[0,1,0],[0,0,1],[0,1,1]]))
  assert.throws(()=>compoundGeometry3D([]))
  assert.throws(()=>compoundGeometry3D([{...child(0,0),geometry:pair}]))
})

test('019-B1 rotating child sweep accounts for the parent centre of mass',()=>{
  const geometry=compoundGeometry3D([-.5,.5].map((x,i)=>({...child(x,i),geometry:{kind:'sphere',radius:.05}})))
  const world=new PhysicsWorld3D({gravity,bodies:[
    {...place(geometry),angular:[0,0,Math.PI*60],continuous:true},
    {id:'peg',geometry:{kind:'sphere',radius:.05},position:[0,.5,0]}]})
  const hit=world.sweep('a')
  near(hit.seconds,(Math.PI/2-2*Math.asin(.1))/(60*Math.PI))
  assert.equal(hit.obstacle,'peg')
  world.step()
  assert.ok(world.state('a').angular[2]<Math.PI*60)
})
test('019-B1 convex child and resettable authored breakage',async()=>{
  const {FractureTree3D}=await import('../dist/compound.js')
  const geometry=compoundGeometry3D([-.5,.5].map((x,i)=>({...child(x,i),geometry:hull})))
  const tree=new FractureTree3D({threshold:1,body:{...place(geometry),mass:2},
    children:[{body:place(hull,'one')},{body:place(hull,'two')}]})
  assert.equal(tree.bodies()[0].geometry.kind,'compound')
  assert.deepEqual(tree.impact('a',1).map(b=>b.geometry.kind),['convex','convex'])
  tree.reset()
  const world=new PhysicsWorld3D({gravity,bodies:tree.bodies()})
  near(raycast3D(world.colliders(),[.5,0,-1],[.5,0,1]).distance,.75)
})
