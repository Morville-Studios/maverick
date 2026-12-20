import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CharacterController3D } from '../dist/character.js'
import { NavigationGrid3D, NavigationAgent3D } from '../dist/navigation.js'

const floor = {min:[-5,-1,-5],max:[5,0,5]}
const wall = {min:[-.2,0,-2],max:[.2,2,1]}
const setup = (extra = []) => {
  const obstacles=[floor,wall,...extra]
  const grid=new NavigationGrid3D({minX:-4,minZ:-4,maxX:4,maxZ:4,cellSize:.4,radius:.2,height:1.8,obstacles})
  const controller=new CharacterController3D({position:[-2,0,0],radius:.2,walkSpeed:1})
  controller.step(1/60,{},obstacles)
  return {grid,controller,agent:new NavigationAgent3D(grid,controller)}
}
test('paths route around walls and return no route to blocked or outside goals',()=>{
  const {grid}=setup(), path=grid.findPath({x:-2,z:0},{x:2,z:0})
  assert.ok(path.length>10); assert.ok(path.some(p=>p.z>1.2 || p.z< -2.2)); assert.deepEqual(path.at(-1),{x:2,z:0})
  assert.deepEqual(grid.findPath({x:-2,z:0},{x:0,z:0}),[])
  assert.deepEqual(grid.findPath({x:-2,z:0},{x:10,z:0}),[])
})
test('search preserves shortest grid paths across detours and unreachable barriers',()=>{
  const obstacles=[floor,{min:[-.2,0,-3],max:[.2,2,1]}]
  const grid=new NavigationGrid3D({minX:-4,minZ:-4,maxX:4,maxZ:4,cellSize:1,radius:.2,height:1.8,obstacles})
  const path=grid.findPath({x:-2.5,z:-.5},{x:2.5,z:-.5})
  assert.ok(path.length>0)
  const centres=path.slice(0,-1)
  assert.equal(centres.length-1,9)
  const closed=new NavigationGrid3D({minX:-4,minZ:-4,maxX:4,maxZ:4,cellSize:1,radius:.2,height:1.8,obstacles:[floor,{min:[-.2,0,-4],max:[.2,2,4]}]})
  assert.deepEqual(closed.findPath({x:-2.5,z:-.5},{x:2.5,z:-.5}),[])
})
test('agent follows path around furniture and reaches its destination',()=>{
  const {controller,agent}=setup(); agent.setGoal({x:2,z:0})
  let status
  for(let i=0;i<2000;i++){status=agent.step(1/60); if(status==='arrived')break}
  assert.equal(status,'arrived',JSON.stringify(controller.state)); assert.ok(Math.hypot(controller.state.x-2,controller.state.z)<.05)
})
test('agent advances at most one bounded planner slice per update and cancels obsolete goals',()=>{
  const {grid,controller}=setup()
  const original=grid.findPathIncremental.bind(grid), calls=[]
  grid.findPath=()=>{throw Error('Agent must not use synchronous pathfinding')}
  grid.findPathIncremental=(...args)=>{const inner=original(...args);return {next(){calls.push(args[3]);return inner.next()},[Symbol.iterator](){return this}}}
  const agent=new NavigationAgent3D(grid,controller,.4,2)
  agent.setGoal({x:2,z:0})
  for(let i=0;i<4;i++){const before=calls.length;agent.step(1/60);assert.ok(calls.length-before<=1)}
  assert.equal(agent.status,'planning')
  agent.setGoal({x:-1.5,z:0})
  for(let i=0;i<500 && agent.status!=='arrived';i++){const before=calls.length;agent.step(1/60);assert.ok(calls.length-before<=1)}
  assert.equal(agent.status,'arrived');assert.ok(Math.abs(controller.state.x+1.5)<.05)
  assert.ok(calls.every(value=>value===2))
  assert.throws(()=>new NavigationAgent3D(grid,controller,.4,0),RangeError)
})
test('incremental search yields within its budget and matches synchronous results',()=>{
  const {grid}=setup(),start={x:-2,z:0},goal={x:2,z:0}
  const expected=grid.findPath(start,goal), search=grid.findPathIncremental(start,goal,[],2)
  let result=search.next(), yields=0
  while(!result.done){yields++; result=search.next(); assert.ok(yields<5000)}
  assert.ok(yields>1); assert.deepEqual(result.value,expected)
  assert.throws(()=>grid.findPathIncremental(start,goal,[],0).next(),RangeError)
})
test('incremental search snapshots obstacles and goal on its first step',()=>{
  const {grid}=setup(), start={x:-2,z:0},goal={x:2,z:0}
  const obstacle={min:[1,0,-.2],max:[1.4,2,.2]}
  const expected=grid.findPath(start,goal,[obstacle]), search=grid.findPathIncremental(start,goal,[obstacle],1)
  let result=search.next(); assert.equal(result.done,false)
  obstacle.min[0]=100; obstacle.max[0]=101; goal.x=3
  while(!result.done) result=search.next()
  assert.deepEqual(result.value,expected)
})
test('agent waits for a blocked goal and resumes after obstacle removal',()=>{
  const {controller,agent}=setup(); agent.setGoal({x:2,z:0})
  const block={min:[1.6,0,-.5],max:[2.4,2,.5]}
  for(let i=0;i<120;i++) agent.step(1/60,[block])
  assert.notEqual(agent.status,'arrived'); assert.ok(controller.state.x < block.min[0]-.2 || Math.abs(controller.state.z) >= .7)
  for(let i=0;i<2000 && agent.status!=='arrived';i++) agent.step(1/60)
  assert.equal(agent.status,'arrived')
})
test('blocked-goal fallback stays incremental and resumes when the goal clears',()=>{
  const {grid,controller}=setup(), original=grid.findPathIncremental.bind(grid), calls=[]
  grid.findPath=()=>{throw Error('Unexpected synchronous search')}
  grid.findPathIncremental=(...args)=>{const inner=original(...args);return {next(){calls.push(args[3]);return inner.next()},[Symbol.iterator](){return this}}}
  const agent=new NavigationAgent3D(grid,controller,.1,2), block={min:[1.6,0,-.5],max:[2.4,2,.5]}
  agent.setGoal({x:2,z:0})
  for(let i=0;i<200;i++){const before=calls.length;agent.step(1/60,[block]);assert.ok(calls.length-before<=1)}
  assert.notEqual(agent.status,'arrived'); assert.ok(calls.length>2 && calls.every(n=>n===2))
  for(let i=0;i<3000 && agent.status!=='arrived';i++) agent.step(1/60)
  assert.equal(agent.status,'arrived')
})
test('invalid clearance and geometry fail explicitly',()=>{
  assert.throws(()=>new NavigationGrid3D({minX:0,maxX:0,minZ:0,maxZ:1,cellSize:.5,radius:.2,height:1,obstacles:[]}),RangeError)
  assert.throws(()=>new NavigationGrid3D({minX:0,maxX:1000,minZ:0,maxZ:1000,cellSize:1,radius:.2,height:1,obstacles:[]}),/grid size/)
  const {grid}=setup(); assert.throws(()=>grid.findPath({x:NaN,z:0},{x:0,z:0}),RangeError)
  assert.throws(()=>new NavigationAgent3D(grid,new CharacterController3D()),RangeError)
})
test('two agents can navigate toward each other without overlapping or deadlocking',()=>{
  const obstacles=[floor], grid=new NavigationGrid3D({minX:-4,minZ:-4,maxX:4,maxZ:4,cellSize:.4,radius:.2,height:1.8,obstacles})
  const a=new CharacterController3D({position:[-2,0,0],radius:.2,walkSpeed:1}),b=new CharacterController3D({position:[2,0,0],radius:.2,walkSpeed:1})
  a.step(1/60,{},obstacles); b.step(1/60,{},obstacles)
  const first=new NavigationAgent3D(grid,a),second=new NavigationAgent3D(grid,b)
  first.setGoal({x:2,z:0}); second.setGoal({x:-2,z:0})
  const box=c=>({min:[c.state.x-.2,0,c.state.z-.2],max:[c.state.x+.2,1.8,c.state.z+.2]})
  for(let i=0;i<3600 && (first.status!=='arrived'||second.status!=='arrived');i++) {
    first.step(1/60,[box(b)]); second.step(1/60,[box(a)])
    assert.ok(Math.abs(a.state.x-b.state.x)>=.4-1e-6 || Math.abs(a.state.z-b.state.z)>=.4-1e-6)
  }
  assert.equal(first.status,'arrived'); assert.equal(second.status,'arrived')
})
