import test from 'node:test'
import assert from 'node:assert/strict'
import {PhysicsWorld3D} from '../dist/runtime-physics.js'

const shapes=[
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
