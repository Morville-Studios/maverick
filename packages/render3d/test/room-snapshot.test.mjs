import assert from 'node:assert/strict'
import test from 'node:test'
import {createRoomSimulation,starterRoom} from '@maverick/renderer-internal/production'

function fixture(){
  const room=starterRoom()
  room.assets=[{id:'rig',sha256:'b'.repeat(64),bytes:32}]
  room.actors=[
    {id:'player',asset:'rig',control:'player',position:[-2,0,2],idle:'idle',jump:'jump',walk:'walk',run:'run'},
    {id:'guard',asset:'rig',control:'patrol',position:[2,0,2],route:[[2,0,-2],[2,0,2]],walk:'walk'}
  ]
  room.nodes.push({id:'lift',shape:'box',position:[4,0,0],travel:{offset:[0,2,0],seconds:3}})
  return room
}
const json=value=>JSON.parse(JSON.stringify(value))
const input=i=>({x:i%220<110?-1:1,jump:i%125>=3&&i%125<100,run:i%41>20})

test('Room v1 round trip at tick 10 reproduces each of 600 steps exactly, including the first',()=>{
  const live=createRoomSimulation(fixture()),restored=createRoomSimulation(fixture())
  for(let i=0;i<10;i++)live.step(input(i))
  let previous=live.snapshot()
  const save=json(previous)
  assert.equal(save.actors[0].jumpHeld,true)
  assert.equal(save.actors[1].patrol.status,'moving')
  assert.ok(restored.validateSnapshot(save))
  restored.restore(save)
  save.actors[1].patrol.path.length=0
  assert.deepEqual(restored.frame(),live.frame())
  const transitions=(before,after)=>after.actors.flatMap(({id,state,patrol,index},i)=>{
    const was=before.actors[i],events=[]
    if(was.state.grounded!==state.grounded)events.push([id,state.grounded?'land':'leave'])
    if(was.index!==index)events.push([id,'route',index])
    if(was.patrol?.status!==patrol?.status)events.push([id,patrol.status])
    return events
  })
  const events=[]
  for(let i=10;i<610;i++){
    live.step(input(i))
    restored.step(input(i))
    const expected=live.snapshot(),actual=restored.snapshot()
    assert.deepEqual(actual,expected)
    assert.deepEqual(restored.frame(),live.frame())
    assert.deepEqual(transitions(previous,actual),transitions(previous,expected))
    events.push(...transitions(previous,actual))
    previous=expected
  }
  assert.ok(events.some(([,e])=>e==='land'))
  assert.ok(events.some(([,e])=>e==='route'))
})

test('invalid saves fail before mutation, including failures on the last patrol',()=>{
  const sim=createRoomSimulation(fixture())
  sim.step({x:1})
  const before=sim.snapshot()
  const other=fixture()
  other.nodes.at(-1).travel.seconds++
  for(const value of [null,{},createRoomSimulation(other).snapshot(),{...before,version:2},
    {...before,tick:-1},{...before,tick:.5},{...before,actors:[]}]){
    assert.equal(sim.validateSnapshot(value),false)
    assert.throws(()=>sim.restore(value))
    assert.deepEqual(sim.snapshot(),before)
  }
  for(const breakGuard of [
    a=>a.id='player',a=>a.index=2,a=>a.state.x=Infinity,a=>a.state.x=900,a=>a.state.grounded=3,
    a=>a.patrol.status='bad',a=>a.patrol.path[0].x=1000,a=>a.patrol=null
  ]){
    const bad=json(before)
    bad.actors[0].state.heading=0
    breakGuard(bad.actors[1])
    assert.throws(()=>sim.restore(bad))
    assert.deepEqual(sim.snapshot(),before)
  }
})

test('restore while incremental path search is in flight and rewind to the initial state',()=>{
  const room=fixture()
  room.bounds=[-6,-5,100,5]
  room.actors[1].route=[[95,0,2]]
  const sim=createRoomSimulation(room),copy=createRoomSimulation(room)
  const initial=sim.snapshot()
  sim.step()
  assert.equal(sim.snapshot().actors[1].patrol.status,'planning')
  copy.restore(json(sim.snapshot()))
  for(let i=0;i<10;i++){
    sim.step();copy.step()
    assert.deepEqual(copy.snapshot(),sim.snapshot())
  }
  assert.equal(sim.snapshot().actors[1].patrol.status,'moving')
  copy.restore(json(initial))
  assert.deepEqual(copy.snapshot(),initial)
})
