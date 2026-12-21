import assert from 'node:assert/strict'
import test from 'node:test'
import {starterRoom,duplicateRoomObject,landscapeNodes,createRoomSimulation,validateRoom} from '@morvillestudios/maverick-render3d/production'

function scene(){
  const r=starterRoom()
  r.assets=[{id:'model',sha256:'a'.repeat(64),bytes:1}]
  r.landscape=Array.from({length:8},(_,i)=>({x:i-3,z:3,y:Math.min(i+1,7)*.3,bridge:i===7}))
  r.actors=[{id:'player',asset:'model',control:'player',position:[-4,0,3]}]
  return r
}
test('stairs, slopes and bridge use one shared world in patrol and player travel',()=>{
  const r=scene()
  r.landscape[0].riseX=.4
  r.actors.push({id:'patrol',asset:'model',control:'patrol',position:[-4,0,3],route:[[4,2.1,3]]})
  const game=createRoomSimulation(r)
  assert.equal(game.frame().nodes.length,r.nodes.length+8)
  assert.ok(landscapeNodes(r)[0].rotation[2]>0)
  for(let i=0;i<240;i++)game.step({x:1})
  assert.deepEqual(game.frame().actors[0].position,[4,2.1,3])
  assert.deepEqual(game.frame().actors[1].position,[4,2.1,3])
  const under=scene()
  under.actors[0].position=[4,0,2]
  const second=createRoomSimulation(under)
  for(let i=0;i<28;i++)second.step({z:1})
  assert.deepEqual(second.frame().actors[0].position,[4,0,3])
})
test('bad tiles and invalid patrol destinations fail before play',()=>{
  const r=scene()
  r.landscape.push(r.landscape[0])
  assert.throws(()=>validateRoom(r),/duplicate/)
  r.landscape=[{x:1,z:1,y:10}]
  Object.assign(r.actors[0],{control:'patrol',route:[[1,10,1]]})
  assert.throws(()=>createRoomSimulation(r),/Unreachable/)
  r.landscape=[{x:1,z:1,y:.1,riseZ:.6}]
  assert.throws(()=>validateRoom(r),/Invalid/)
})
test('subtree duplication preserves internal links and animates only non-colliders',()=>{
  const room=starterRoom()
  room.nodes.push({id:'root',shape:'group',travel:{offset:[0,1,0],seconds:2}},
    {id:'child',parent:'root',shape:'sphere'})
  const copy=duplicateRoomObject(room,'root','copy')
  assert.equal(copy.nodes.at(-1).parent,'copy')
  assert.equal(room.nodes.length,6)
  const game=createRoomSimulation(copy)
  for(let i=0;i<60;i++)game.step()
  assert.deepEqual(game.frame().nodes.find(n=>n.id==='copy').position,[1,1,0])
  copy.nodes.at(-1).solid=true
  assert.throws(()=>validateRoom(copy),/collider/)
})
