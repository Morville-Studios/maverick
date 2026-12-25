import test from 'node:test'
import assert from 'node:assert/strict'
import {SolidSurface3D} from '../dist/solid-surface.js'
import {PhysicsEffects3D} from '../dist/physics-effects.js'

const sphere={kind:'sphere',radius:.1}
const box={kind:'box',halfExtents:[.2,.1,.15]}
const capsule={kind:'capsule',axis:[0,1,0],radius:.1,height:.6}
const floor=y=>new SolidSurface3D('floor'+y,{kind:'triangles',points:[[-2,y,-2],[-2,y,2],[2,y,-2],[2,y,2]],indices:[0,1,2,2,1,3]})
function drop(geometry,surfaces,options={},ticks=1){
  const world=new PhysicsEffects3D({surfaces,hz:60,gravity:[0,0,0],bodies:[
    {id:'drop',mass:1,geometry,position:[0,2,0],velocity:[0,-160,0],...options}
  ]})
  for(let i=0;i<ticks;i++)world.step()
  return world.state('drop')
}
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-6,actual+' expected '+expected)

test('G009 the first surface blocks a fast body independent of registration order',()=>{
  for(const geometry of [sphere,box,capsule]){
    const h=geometry===capsule?.3:.1
    for(const surfaces of [[floor(0),floor(1)],[floor(1),floor(0)]]){
      const state=drop(geometry,surfaces,{velocity:[12,-160,0]},2)
      near(state.position[1],1+h)
      near(state.position[0],.4)
      near(state.velocity[1],0)
    }
  }
})
test('G009 static surface sweeps preserve orientation, openings and back faces',()=>{
  const surface=new SolidSurface3D('ground',{kind:'heightfield',columns:4,origin:[-3,0,-1],spacing:2,heights:Array(8).fill(0),holes:[1]})
  const angle=Math.PI/4,rotation=[0,0,Math.sin(angle/2),Math.cos(angle/2)]
  for(const geometry of [box,capsule]){
    const height=geometry===box?.3*Math.SQRT1_2:.1+.2*Math.SQRT1_2
    for(const sign of [-1,1]){
      const options={rotation,position:[-2,sign*2,0],velocity:[0,-sign*160,0]}
      near(drop(geometry,[surface],options).position[1],sign*height)
      near(drop(geometry,[surface],{...options,position:[0,sign*2,0]}).position[1],sign*(2-160/60))
    }
  }
})
test('G009 departure from a touching surface does not mask another hit',()=>{
  for(const geometry of [sphere,box,capsule]){
    const height=geometry===capsule?.3:.1
    const state=drop(geometry,[floor(0),floor(1)],{position:[0,height,0],velocity:[0,160,0]})
    near(state.position[1],1-height)
  }
})

test('G009 residual travel slides from a floor to a wall in the same mesh',()=>{
  const room=new SolidSurface3D('room',{kind:'triangles',
    points:[[-3,0,-3],[-3,0,3],[1,0,-3],[1,0,3],[1,4,-3],[1,4,3]],
    indices:[0,1,2,2,1,3,2,3,4,4,3,5]})
  for(const geometry of [box,capsule,sphere]){
    const state=drop(geometry,[room],{position:[0,.7,0],velocity:[90,-90,12]})
    near(state.position[0],geometry===box?.8:.9)
    near(state.position[1],geometry===capsule?.3:.1)
    near(state.position[2],.2)
    near(state.velocity[0],0)
    near(state.velocity[1],0)
    near(state.velocity[2],12)
  }
})
test('G009 a capsule spine hits a narrow ledge when both hemispheres miss',()=>{
  const ledge=new SolidSurface3D('ledge',{kind:'hull',
    points:[[-.2,0,-.2],[-.2,0,.2],[.2,0,-.2],[.2,0,.2],[0,-1,0]]})
  near(drop({...capsule,axis:[1,0,0],height:2},[ledge]).position[1],.1)
  near(drop(box,[ledge]).position[1],.1)
  for(const geometry of [box,capsule]){
    const state=drop(geometry,[ledge],{position:[1,2,0]})
    near(state.position[1],2-160/60)
  }
})
