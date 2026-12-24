import { test } from 'node:test'
import assert from 'node:assert/strict'
import {GroundController3D} from '../dist/ground-controller.js'
import {NavigationMesh3D} from '../dist/navigation-mesh.js'
import {generateTerrain3D} from '../dist/terrain-generation.js'

const floor={min:[-20,-.5,-20],max:[20,0,20]}
const stair=(x,y)=>({min:[x,0,-1],max:[x+1,y,1]})
const tick=(actor,input,boxes,n=1)=>{for(let i=0;i<n;i++)actor.step(1/60,input,boxes);return actor.state}
const surface=(rise)=>new NavigationMesh3D({
  ...generateTerrain3D({columns:6,rows:2,cellSize:1,elevation:x=>x*rise}),
  radius:.25,height:1.8,maxSlopeRadians:.5
})

test('stepping requires sufficient headroom and limited riser height',()=>{
  const actor=new GroundController3D({walkSpeed:1})
  const boxes=[floor,stair(.5,.2),stair(1.5,.4),stair(2.5,.9)]
  const s=tick(actor,{x:1},boxes,180)
  assert.ok(Math.abs(s.x-2.25)<1e-5)
  assert.equal(s.y,.4)
  assert.equal(s.grounded,true)
  const low=new GroundController3D()
  const ceiling={min:[0,1.85,-1],max:[3,3,1]}
  assert.ok(tick(low,{x:1},[...boxes,ceiling],50).x<=.25)
  assert.equal(low.state.y,0)
})

test('crouching retains clearance until the character can stand again',()=>{
  const actor=new GroundController3D()
  const ceiling={min:[.5,1.2,-1],max:[2,2,1]},boxes=[floor,ceiling]
  assert.ok(tick(actor,{x:1,crouch:true},boxes,60).x>.5)
  tick(actor,{x:1},boxes)
  assert.ok(actor.crouching)
  tick(actor,{x:1},boxes,85)
  assert.equal(actor.activeHeight,actor.height)
})

test('translating platform carries a standing passenger and releases them on jump',()=>{
  const actor=new GroundController3D()
  const platform=(x,y)=>({platform:'lift',min:[x-1,y-.5,-1],max:[x+1,y,1]})
  tick(actor,{},[platform(0,0)])
  assert.equal(actor.platform,'lift')
  tick(actor,{},[platform(.25,.5)])
  assert.equal(actor.state.x,.25)
  assert.equal(actor.state.y,.5)
  tick(actor,{jump:true},[platform(.25,.5)])
  assert.equal(actor.platform,undefined)
  tick(actor,{},[platform(.5,.5)])
  assert.equal(actor.state.x,.25)
  assert.ok(actor.state.y>.5)
})

test('a fast character stays on the lower path when running under a bridge',()=>{
  const mesh=new NavigationMesh3D({
    vertices:[[-4,0,-4],[4,0,-4],[0,0,4],[0,.5,-4],[4,.5,-4],[0,.5,4]],
    triangles:[[0,1,2],[3,4,5]],radius:.1,height:.3,maxSlopeRadians:.5
  })
  const actor=new GroundController3D({surface:mesh,position:[-.05,0,0],height:.3,
    radius:.1,maxStep:.1,runSpeed:10})
  const state=actor.step(1/120,{x:1,run:true},[])
  assert.ok(state.x>0)
  assert.equal(state.y,0)
  assert.ok(state.grounded)
})

test('grounding follows ascending and descending slopes, steep slopes slide downhill',()=>{
  const actor=new GroundController3D({surface:surface(.25),position:[1,.25,.5]})
  tick(actor,{x:1},[],60)
  assert.ok(actor.state.x>3)
  assert.ok(actor.state.grounded)
  assert.ok(Math.abs(actor.state.y-.25*actor.state.x)<1e-6)
  tick(actor,{x:-1},[],60)
  assert.ok(Math.abs(actor.state.y-.25)<1e-6)
  const slide=new GroundController3D({surface:surface(1),position:[4,4,.5]})
  tick(slide,{},[],30)
  assert.equal(slide.sliding,true)
  assert.ok(slide.state.x<3.2)
  assert.equal(slide.state.grounded,false)
  assert.ok(Math.abs(slide.state.y-slide.state.x)<1e-6)
  assert.throws(()=>slide.step(.3,{},[]),RangeError)
})

test('a zero-step walker stops at the foot of a steep rise',()=>{
  const mesh=new NavigationMesh3D({
    ...generateTerrain3D({columns:4,rows:2,cellSize:1,elevation:x=>Math.max(0,x-1)}),
    radius:.25,height:1.8,maxSlopeRadians:.5
  })
  const actor=new GroundController3D({surface:mesh,position:[1,0,.5],maxStep:0})
  const state=tick(actor,{x:1},[],4)
  assert.equal(state.x,1)
  assert.equal(state.y,0)
})
