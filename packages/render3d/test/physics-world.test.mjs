import test from 'node:test'
import assert from 'node:assert/strict'
import {PhysicsWorld3D,raycast3D} from '../dist/runtime-physics.js'
const sphere={kind:'sphere',radius:.1}
const origin=[0,0,0]
const pin={id:'pin',position:origin,geometry:sphere,accepts:0}
const ball={id:'ball',geometry:sphere,position:[2,0,0],mass:2}
const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)
test('free fall and impulse agree with analytical motion to one integration step',()=>{
  const w=new PhysicsWorld3D({bodies:[ball]})
  w.impulse('ball',[2,0,0])
  for(let i=0;i<120;i++)w.step()
  const {velocity,position}=w.state('ball')
  close(velocity[1],-9.81)
  close(position[0],3)
  close(position[1],-4.905,.042)
  assert.equal(w.tick,120)
})
test('rope limits extension and leaves slack free, spring converges',()=>{
  for(const kind of ['rope','spring']){
    const w=new PhysicsWorld3D({gravity:origin,bodies:[pin,ball],
      links:[{id:'s',kind,a:'pin',b:'ball',length:kind==='rope'?2.5:1,stiffness:100,damping:24}]})
    w.impulse('ball',[4,0,0])
    for(let i=0;i<600;i++)w.step()
    close(w.state('ball').position[0],kind==='rope'?2.5:1)
    close(w.state('ball').velocity[0],0)
  }
})
test('off-centre impulse opens hinged door and respects angular stops',()=>{
  const w=new PhysicsWorld3D({gravity:origin,bodies:[pin,{...ball,position:[1,0,0],geometry:{kind:'box',halfExtents:[1,1,.05]}}],
    links:[{kind:'hinge',id:'door',a:'pin',b:'ball',pivotA:origin,pivotB:[-1,0,0],axisA:[0,1,0],axisB:[0,1,0],limits:[0,1]}]})
  w.impulse('ball',[0,0,-3],[2,0,0])
  for(let i=0;i<220;i++)w.step()
  const state=w.state('ball')
  close(Math.hypot(...state.position),1,.001)
  close(2*Math.asin(state.rotation[1]),1,.005)
})
test('fast sphere stops on a millimetre wall and surface cues are accessible',()=>{
  const w=new PhysicsWorld3D({gravity:origin,bodies:[{...ball,velocity:[-900,0,0],continuous:true},
    {id:'wall',geometry:{kind:'box',halfExtents:[.0005,2,2]},position:origin,surface:{impact:'metal',footstep:'clang'}}]})
  for(let i=0;i<4;i++)w.step()
  close(w.state('ball').position[0],.1005)
  assert.equal(w.surface('wall').impact,'metal')
  assert.throws(()=>w.impulse('wall',[1,0,0]))
})
test('invalid links, geometry and timestep fail before simulation',()=>{
  assert.throws(()=>new PhysicsWorld3D({bodies:[ball],links:[{kind:'rope',id:'s',a:'ball',b:'missing',length:1}]}))
  assert.throws(()=>new PhysicsWorld3D({bodies:[{...ball,mass:-1}]}))
  assert.throws(()=>new PhysicsWorld3D({bodies:[ball],hz:0}))
})

test('world queries preserve gameplay roles independently of contact response',()=>{
  const world=new PhysicsWorld3D({bodies:[pin,{...ball,role:'collectible'}]})
  const shapes=world.colliders()
  assert.equal(raycast3D(shapes,[-1,0,0],[3,0,0],{roles:['collectible']})?.id,'ball')
  assert.equal(raycast3D(shapes,[-1,0,0],[3,0,0],{roles:['solid']})?.id,'pin')
})
