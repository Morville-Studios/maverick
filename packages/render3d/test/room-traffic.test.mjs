import test from 'node:test'
import assert from 'node:assert/strict'
import {starterRoom,createRoomSimulation} from '@maverick/renderer-internal/production'

const actor=(id,position,goal)=>({id,position,asset:'model',
  control:goal?'patrol':'player',route:goal?[goal]:undefined})
function room(...actors){
  const r=starterRoom()
  return {...r,nodes:r.nodes.slice(0,1),assets:[{id:'model',sha256:'a'.repeat(64),bytes:1}],
    landscape:[{x:0,y:0,z:0}],actors}
}
const play=r=>createRoomSimulation(r,undefined,{actorCollisions:true})
function run(game,ticks,input){
  let positions
  for(let i=0;i<ticks;i++){
    game.step(input)
    positions=game.frame().actors.map(a=>a.position)
    for(const [j,[x,y,z]] of positions.entries())for(const [a,b,c] of positions.slice(0,j))
      assert.ok(Math.abs(x-a)>=.5||Math.abs(y-b)>=1.8||Math.abs(z-c)>=.5,JSON.stringify(positions))
  }
  return positions
}

test('one patrol preserves its exact timing in traffic mode',()=>{
  const r=room(actor('solo',[-3,0,0],[3,0,0]))
  const a=play(r),b=createRoomSimulation(r)
  for(let i=0;i<200;i++){
    a.step();b.step()
    assert.deepEqual(a.frame().actors,b.frame().actors)
  }
})

test('opposed and crossing patrols reach destinations with no overlaps',()=>{
  for(const [start,end] of [[[3,0,0],[-3,0,0]],[[0,0,-3],[0,0,3]]]){
    const r=room(actor('a',[-3,0,0],[3,0,0]),actor('b',start,end))
    assert.deepEqual(run(play(r),360),[[3,0,0],end])
  }
})

test('patrol swaps break symmetry for adjacent and distant starts',()=>{
  for(let x=-3;x<=4;x++){
    const a=[-4,0,0],b=[x,0,0]
    const r=room(actor('a',a,b),actor('b',b,a))
    assert.deepEqual(run(play(r),500),[b,a])
  }
})

test('a patrol climbs ramps and steps while another walks under its bridge',()=>{
  const r=room(actor('above',[-5,0,0],[1,2,0]),actor('below',[1,0,0],[-1,0,0]))
  r.landscape=Array.from({length:5},(_,i)=>({x:i-4,z:0,y:.4*(i+1),riseX:i<2?.4:0}))
  r.landscape.push({x:1,y:2,z:0,deck:1})
  r.actors[1].route=[[1,0,1],[1,0,0]]
  const game=play(r)
  const [top]=run(game,240)
  assert.deepEqual(top,[1,2,0])
  assert.deepEqual(run(game,40)[1],[1,0,0])
})

test('a single passing bay allows a swap whichever patrol was registered first',()=>{
  for(const reverse of [false,true]){
    const a=[-2,0,0],b=[2,0,0]
    const r=room(actor('a',a,b),actor('b',b,a))
    if(reverse)r.actors.reverse()
    r.bounds=[-3,-.5,3,1.5]
    for(const x of [-1.5,1.5])r.nodes.push({id:'side'+x,position:[x,.5,1],shape:'box',solid:true,scale:[2,1,1]})
    assert.deepEqual(run(play(r),420),reverse?[a,b]:[b,a])
  }
})

function corridor(bay,reverse=false){
  const a=[-4,0,0],b=[4,0,0]
  const r=room(actor('a',a,b),actor('b',b,a))
  if(reverse)r.actors.reverse()
  r.bounds=[-5,-.5,5,1.5]
  for(let x=-4;x<=4;x++)if(x!==bay)
    r.nodes.push({id:'wall'+x,position:[x,.5,1],shape:'box',solid:true,scale:[1,1,1]})
  return r
}

test('a patrol can back up to a passing bay behind the meeting point',()=>{
  for(const reverse of [false,true])for(let bay=-3;bay<=3;bay++){
    const r=corridor(bay,reverse)
    assert.deepEqual(run(play(r),600),r.actors.map(a=>a.route[0]),JSON.stringify({bay,reverse}))
  }
})

test('without a clear bay opposing patrols wait instead of backing up indefinitely',()=>{
  for(const occupied of [false,true]){
    const r=corridor(occupied?-2:null)
    if(occupied)r.actors.push({...actor('s',[-2,0,1]),control:'static'})
    assert.deepEqual(run(play(r),600).slice(0,2),[[0,0,0],[1,0,0]])
  }
})

test('a player taking the planned bay stops a retreat until the player moves away',()=>{
  const r=corridor(-3)
  r.bounds[3]=2.5
  r.actors.push(actor('player',[-3,0,2]))
  const game=play(r)
  let prior=-4,backing=false
  for(let i=0;i<240;i++){
    const [[x]]=run(game,1)
    if(x<prior){backing=true;break}
    prior=x
  }
  assert.ok(backing)
  run(game,1,{z:-1})
  assert.deepEqual(run(game,34)[2],[-3,0,1])
  assert.deepEqual(run(game,100)[2],[-3,0,1])
  assert.deepEqual(run(game,600,{z:1}),[[4,0,0],[-4,0,0],[-3,0,2]])
})

test('one-cell passage waits, then recovers after the player leaves',()=>{
  const r=room(actor('npc',[-2,0,0],[1,0,0]),actor('player',[0,0,0]))
  r.bounds=[-3,-.5,3,.5]
  const game=play(r)
  assert.deepEqual(run(game,90),[[-1,0,0],[0,0,0]])
  assert.deepEqual(run(game,150,{x:1}),[[1,0,0],[2,0,0]])
})

test('overlapping starts fail in collision mode only, exact face contact is legal',()=>{
  const r=room(actor('p',[0,0,0]),{...actor('s',[0,0,0]),control:'static'})
  assert.doesNotThrow(()=>createRoomSimulation(r))
  assert.throws(()=>play(r),/Overlapping/)
  r.actors[1].position=[-.5,0,0]
  assert.deepEqual(run(play(r),30,{x:-1})[0],[0,0,0])
  r.landscape=[]
  assert.throws(()=>play(r),/painted/)
})
