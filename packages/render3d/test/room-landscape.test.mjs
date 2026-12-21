import assert from 'node:assert/strict'
import test from 'node:test'
import {starterRoom,duplicateRoomObject,landscapeNodes,createRoomSimulation,validateRoom} from '@maverick/renderer-internal/production'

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

function crossing(){
  const room=scene()
  for(let i=1;i<=7;i++)room.landscape.push({x:4,z:3-i,y:(7+i)*3/10,deck:1})
  for(let z=-4;z<=3;z++)room.landscape.push({x:3,z,y:4.5,deck:2})
  room.landscape.push({x:4,z:3,y:4.5,deck:2})
  return room
}

test('player and NPC climb stacked walkways without crossing decks at shared X/Z',()=>{
  const room=crossing()
  room.actors.push({id:'patrol',asset:'model',control:'patrol',position:[-4,0,3],route:[[4,4.5,3]]})
  const game=createRoomSimulation(JSON.parse(JSON.stringify(room)))
  const player=()=>game.frame().actors[0].position
  for(const [x,z,goal] of [[1,0,[4,2.1,3]],[0,-1,[4,4.2,-4]],[-1,0,[3,4.5,-4]],[0,1,[3,4.5,3]],[1,0,[4,4.5,3]]]){
    let steps=0
    while(++steps<=400){
      game.step({x,z})
      if(player().every((v,i)=>Math.abs(v-goal[i])<1e-8))break
    }
    assert.ok(steps<=400,'Could not reach '+goal+' at '+player())
  }
  for(let i=0;i<100;i++)game.step()
  assert.deepEqual(game.frame().actors[1].position,[4,4.5,3])
  assert.equal(game.frame().nodes.filter(node=>node.id.startsWith('land:4:3')).length,2)
})

test('low ceilings block lower travel and a thin raised obstacle only blocks its own deck',()=>{
  const room=scene()
  room.landscape=[{x:0,z:3,y:1.85,deck:1},{x:1,z:3,y:1.85,deck:1}]
  room.actors[0].position=[-1,0,3]
  let game=createRoomSimulation(room)
  for(let i=0;i<32;i++)game.step({x:1})
  assert.deepEqual(game.frame().actors[0].position,[-1,0,3])
  room.actors[0].position=[0,1.85,3]
  room.nodes.push({id:'rail',shape:'box',solid:true,position:[.5,2,3],scale:[.01,.3,1]})
  game=createRoomSimulation(room)
  for(let i=0;i<32;i++)game.step({x:1})
  assert.deepEqual(game.frame().actors[0].position,[0,1.85,3])
  room.landscape.forEach(t=>t.y=2.5)
  room.actors[0].position=[0,0,3]
  game=createRoomSimulation(room)
  for(let i=0;i<32;i++)game.step({x:1})
  assert.ok(game.frame().actors[0].position[0]>=1)
})

test('invalid deck IDs, overlapping layers and duplicate bridge aliases fail before play',()=>{
  for(const deck of [-1,1.5,8,null,'2']){
    const room=scene()
    room.landscape.push({x:4,z:3,y:5,deck})
    assert.throws(()=>validateRoom(room),/Invalid/)
  }
  for(const tile of [{deck:1,y:4.5},{deck:2,y:2.1},{deck:2,y:1.5},{deck:3,y:5,bridge:true}]){
    const room=scene()
    room.landscape.push({x:4,z:3,...tile})
    assert.throws(()=>validateRoom(room),/Invalid|Overlapping/)
  }
})

test('exact ceiling contact permits walking and a sloping underside reduces clearance',()=>{
  const room=scene()
  room.landscape=[{x:0,z:3,y:1.9,deck:1}]
  room.actors[0].position=[-1,0,3]
  function walk(){
    const game=createRoomSimulation(room)
    for(let i=0;i<30;i++)game.step({x:1})
    return game.frame().actors[0].position[0]
  }
  assert.ok(walk()>-.05)
  room.landscape[0].riseZ=-.4
  assert.equal(walk(),-1)
})
