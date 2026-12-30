import test from 'node:test'
import assert from 'node:assert/strict'
import {starterRoom,createRoomSimulation} from '@maverick/renderer-internal/production'

const actor=(id,position,route)=>({id,asset:'model',position,control:route?'patrol':'player',
  route,idle:'idle',walk:'walk',run:'run'})
const room=(...actors)=>({...starterRoom(),nodes:[],actors,assets:[{id:'model',sha256:'b'.repeat(64),bytes:1}],
  landscape:[{x:0,y:0,z:0}]})
const create=(scene,actorCollisions=false)=>createRoomSimulation(scene,undefined,{actorCollisions})
const json=value=>JSON.parse(JSON.stringify(value))

function compare(scene,live,collisions,input=()=>({})){
  const copy=create(json(scene),collisions),checkpoint=json(live.snapshot())
  assert.equal(copy.validateSnapshot(checkpoint),true)
  copy.restore(checkpoint)
  assert.deepEqual(copy.snapshot(),live.snapshot())
  const seen=new Set()
  for(let i=0;i<600;i++){
    live.step(input(i))
    copy.step(input(i))
    assert.deepEqual(copy.frame(),live.frame())
    const snap=copy.snapshot()
    assert.deepEqual(snap,live.snapshot())
    for(const a of snap.terrain.agents){
      if(a?.target)seen.add('granted')
      if(a&&!a.target)seen.add('released')
      if(a?.traffic?.request)seen.add('waiting')
      if(a?.traffic?.retreat)seen.add('retreat')
    }
    if(collisions)for(const [n,{state:a}] of snap.actors.entries()){
      for(const {state:b} of snap.actors.slice(0,n))
        assert(Math.abs(a.x-b.x)>=.5||Math.abs(a.y-b.y)>=1.8||Math.abs(a.z-b.z)>=.5)
    }
  }
  return seen
}

test('R13-23 painted walk, running player, snapped starts and underpass survive a JSON round trip',()=>{
  const scene=room(actor('player',[4,0,2]),actor('above',[-4.2,.6,3],[[4,2.1,3],[-4,0,3]]))
  scene.landscape=Array.from({length:8},(_,i)=>({x:i-3,z:3,y:Math.min(i+1,7)*.3,bridge:i===7}))
  scene.landscape[0].riseX=.4
  const live=create(scene)
  live.restore(json(live.snapshot()))
  for(let i=0;i<49;i++)live.step(i<40?{}:{z:1,run:true})
  const [player,patrol]=live.snapshot().terrain.agents
  assert.equal(player.target,'land:4:3')
  assert(patrol.segment>1)
  compare(scene,live,false,i=>({z:i%200<100?-1:1,run:i%15===0}))
})

test('R13-24 queued, active and released traffic retain their exact ticks and passing bay',()=>{
  const scene=room(actor('a',[-4,0,0],[[4,0,0]]),actor('b',[4,0,0],[[-4,0,0]]))
  scene.bounds=[-5,-.5,5,1.5]
  for(let x=-4;x<=4;x++)if(x!==-3)
    scene.nodes.push({id:'wall'+x,shape:'box',position:[x,.5,1],scale:[1,1,1],solid:true})
  const uninterrupted=create(scene,true),snapshots=new Map()
  for(let i=0;i<600;i++){
    uninterrupted.step()
    const s=uninterrupted.snapshot()
    for(const a of s.terrain.agents){
      for(const [label,active] of Object.entries({waiting:a.traffic.request,retreat:a.traffic.retreat,
        moving:a.target,arrived:!a.target&&!a.traffic.request})){
        if(active&&!snapshots.has(label))snapshots.set(label,s)
      }
    }
  }
  assert.equal(snapshots.size,4)
  for(const checkpoint of snapshots.values()){
    const reference=create(scene,true)
    for(let i=0;i<checkpoint.tick;i++)reference.step()
    assert.deepEqual(checkpoint,reference.snapshot())
    const seen=compare(scene,reference,true)
    assert(seen.has('granted')&&seen.has('released'))
  }
})

test('R13-24 an in-flight detour uses the obstacle snapshot from search start',()=>{
  const scene=room(actor('npc',[0,0,0],[[36,0,0]]),actor('player',[1,0,0]),
    {...actor('statue',[5,0,1]),control:'static'})
  scene.bounds=[-20,-24,40,24]
  const live=create(scene,true)
  live.step({z:1})
  live.step({z:1})
  const search=live.snapshot().terrain.agents[0].traffic.search
  assert.equal(search.steps,2)
  assert.equal(search.boxes[0].max[2],.25)
  const checkpoint=live.snapshot()
  for(const change of [s=>s.boxes.pop(),s=>s.steps=3,s=>s.boxes[0].max[0]=NaN]){
    const bad=structuredClone(checkpoint)
    change(bad.terrain.agents[0].traffic.search)
    assert.throws(()=>live.restore(bad))
    assert.deepEqual(live.snapshot(),checkpoint)
  }
  compare(scene,live,true,()=>({z:1}))
})

test('R13-23/24 reject incompatible, corrupted, orphaned and colliding state before mutation',()=>{
  const scene=room(actor('npc',[-1,0,0],[[1,0,0]]),actor('player',[1,0,0]))
  const sim=create(scene,true)
  sim.step({x:-1})
  const good=json(sim.snapshot())
  const other=json(scene)
  other.landscape[0].y=.1
  assert(!create(other,true).validateSnapshot(good))
  assert(!create(scene).validateSnapshot(good))
  for(const corrupt of [
    s=>delete s.terrain,s=>s.terrain.agents.pop(),s=>s.terrain.agents[0].cell='unknown',
    s=>s.terrain.agents[0].segment=8,s=>s.terrain.agents[1].owner='npc',
    s=>s.terrain.agents[1].owner='absent',s=>s.terrain.agents[0].traffic.request='invalid',
    s=>s.terrain.agents[0].traffic.path=['unknown'],s=>s.actors[0].state.y=.1,
    s=>{ // Player claims the patrol's destination, with otherwise valid motion.
      const a=s.actors[1].state
      a.x=1-2.15/60;a.distance=2.15/60;a.moving=true;a.heading=-Math.PI/2
      s.actors[1].clip='walk';s.actors[1].elapsed=0
      Object.assign(s.terrain.agents[1],{target:'land:0:0',segment:1})
    }
  ]){
    const bad=json(good)
    corrupt(bad)
    assert(!sim.validateSnapshot(bad))
    assert.throws(()=>sim.restore(bad))
    assert.deepEqual(json(sim.snapshot()),good)
  }
  compare(scene,sim,true,i=>i<40?{x:1}:{})
})
