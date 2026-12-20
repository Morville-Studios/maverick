import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CharacterController3D, CharacterAnimator3D } from '../dist/character.js'

const floor = { min: [-20,-1,-20], max: [20,0,20] }
const wall = { min: [1,0,-2], max: [1.1,3,2] }
const make = () => { const c = new CharacterController3D(); c.step(1/60,{},[floor]); return c }
test('controller lands, jumps once per press, falls and lands again', () => {
  const c = make(); assert.equal(c.state.grounded,true)
  c.step(1/60,{ jump:true },[floor]); assert.ok(c.state.y > 0); assert.equal(c.state.grounded,false)
  let peak = c.state.y
  for(let i=0;i<120;i++) { c.step(1/60,{ jump:true },[floor]); peak = Math.max(peak,c.state.y) }
  assert.ok(peak > .8); assert.ok(Math.abs(c.state.y) < 1e-6); assert.equal(c.state.grounded,true)
  c.step(1/60,{},[floor]); c.step(1/60,{jump:true},[floor]); assert.ok(c.state.y > 0)
})
test('sweeps do not tunnel through walls and slide along them', () => {
  const c = make()
  for(let i=0;i<50;i++) c.step(1/60,{ x:1,z:.5,run:true },[floor,wall])
  assert.ok(c.state.x <= .750001, JSON.stringify(c.state)); assert.ok(c.state.z > .5)
})
test('character lands on a box and is stopped by a ceiling', () => {
  const platform={min:[-1,1,-1],max:[1,1.2,1]}, ceiling={min:[-1,2.1,-1],max:[1,2.3,1]}
  const c=new CharacterController3D({position:[0,2,0]})
  for(let i=0;i<120;i++) c.step(1/60,{},[floor,platform])
  assert.ok(Math.abs(c.state.y-1.2)<1e-6); assert.equal(c.state.grounded,true)
  const d=make(); d.step(1/60,{jump:true},[floor,ceiling])
  for(let i=0;i<60;i++) { d.step(1/60,{},[floor,ceiling]); assert.ok(d.state.y <= .300001) }
})
test('run is faster, diagonal input is normalized, invalid data fails', () => {
  const a=make(),b=make(); a.step(.2,{x:1,z:1},[floor]); b.step(.2,{x:1,run:true},[floor])
  assert.ok(Math.abs(Math.hypot(a.state.x,a.state.z)-.43)<1e-6); assert.ok(b.state.x>a.state.x)
  assert.throws(()=>a.step(NaN,{},[floor]),RangeError); assert.throws(()=>a.step(.1,{x:NaN},[floor]),RangeError)
  assert.throws(()=>a.step(.1,{},[{min:[0,0,0],max:[0,1,1]}]),RangeError)
})
test('animator crossfades idle, walk, run and jump, then returns to idle', () => {
  const a=new CharacterAnimator3D({idle:'idle',walk:'walk',run:'run',jump:'jump'},.2)
  const state={grounded:true,moving:false,running:false}
  assert.equal(a.step(.01,state).motions[0].clip,'idle')
  let frame=a.step(.05,{...state,moving:true}); assert.deepEqual(frame.motions.map(m=>m.clip),['idle','walk']); assert.equal(frame.motions[1].weight,.25)
  frame=a.step(.2,{...state,moving:true}); assert.deepEqual(frame.motions.map(m=>m.clip),['walk'])
  frame=a.step(.05,{...state,moving:true,running:true}); assert.ok(frame.motions.some(m=>m.clip==='run'))
  const before=frame.motions.map(m=>[m.clip,m.weight]); frame=a.step(0,{...state,grounded:false})
  assert.deepEqual(frame.motions.map(m=>[m.clip,m.weight]),before)
  frame=a.step(.05,{...state,grounded:false}); assert.ok(frame.motions.some(m=>m.clip==='jump' && !m.loop))
  frame=a.step(.2,state); assert.deepEqual(frame.motions.map(m=>m.clip),['idle'])
})
