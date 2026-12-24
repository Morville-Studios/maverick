import { test } from 'node:test'
import assert from 'node:assert/strict'
import {BehaviorTree3D,PatrolPursuit3D} from '../dist/npc-behavior.js'
import {steerCrowd3D} from '../dist/steering.js'

test('reactive priority preempts one active action and reset is idempotent',()=>{
  const stops=[]
  const patrol={kind:'action',run:()=> 'running',stop:()=>stops.push('patrol')}
  const chase={kind:'action',run:()=> 'running',stop:()=>stops.push('chase')}
  const tree=new BehaviorTree3D({kind:'selector',children:[
    {kind:'sequence',children:[{kind:'condition',test:c=>c.alarm},chase]},patrol
  ]})
  tree.tick({alarm:false},.1)
  tree.tick({alarm:false},.1)
  assert.deepEqual(stops,[])
  tree.tick({alarm:true},.1)
  assert.deepEqual(stops,['patrol'])
  tree.reset({})
  tree.reset({})
  assert.deepEqual(stops,['patrol','chase'])
  assert.throws(()=>new BehaviorTree3D({kind:'selector',children:[patrol,patrol]}),RangeError)
})

test('patrol, nearest visible target, last known position, return to route',()=>{
  const npc=new PatrolPursuit3D({route:[{x:0,z:0},{x:3,z:0}],range:8,fieldOfView:Math.PI/2,memorySeconds:.25})
  const eye={x:0,y:1,z:0,heading:0}
  const wall={min:[-1,0,1],max:[1,2,2]}
  const targets=[{id:'a',x:0,y:1,z:-2},{id:'b',x:0,y:1,z:5},{id:'c',x:0,y:1,z:3}]
  assert.equal(npc.tick(.1,eye,targets,[wall]).mode,'patrol')
  const seen=npc.tick(.1,eye,targets)
  assert.equal(seen.mode,'pursue')
  assert.equal(seen.targetId,'c')
  assert.equal(npc.tick(.1,eye,targets).changed,false)
  targets[2].z=6
  const lost=npc.tick(.125,eye,targets,[wall])
  assert.equal(lost.mode,'search')
  assert.equal(lost.goal.z,3)
  assert.deepEqual(npc.tick(.125,eye,targets,[wall]).goal,{x:3,z:0})
})

const agent=(id,x,dx)=>({id,x,y:0,z:0,radius:.2,height:1.8,velocity:{x:dx,z:0}})
test('head-on agents pass each other without overlap, independent of input order',()=>{
  const a=agent('a',-1,1),b=agent('b',1,-1)
  for(let tick=0;tick<150;tick++){
    const step=steerCrowd3D([a,b],1/60)
    assert.deepEqual([...steerCrowd3D([b,a],1/60)], [...step])
    for(const actor of [a,b]){
      const v=step.get(actor.id)
      actor.x+=v.x/60;actor.z+=v.z/60
    }
    assert.ok(Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z))>=.4-1e-8)
  }
  assert.ok(a.x>0&&b.x<0)
})
test('diagonal reservation leaves room for a stationary neighbour',()=>{
  const a={...agent('a',0,4),radius:.1,velocity:{x:4,z:4}}
  const b={...agent('b',.1,0),radius:.1,z:.9}
  const step=steerCrowd3D([a,b],.25)
  assert.deepEqual([...steerCrowd3D([b,a],.25)],[...step])
  assert.deepEqual(step.get('b'),{x:0,z:0})
  const v=step.get('a')
  assert.ok(v.x>0 && v.z*.25<=.7)
})

test('thin obstacle, stationary reservation and independent levels',()=>{
  const wall={min:[.26,0,-4],max:[.27,3,4]}
  const a=agent('runner',0,8),b=agent('idle',.6,0)
  assert.ok(steerCrowd3D([a],.25,[wall]).get('runner').x<.01)
  assert.ok(steerCrowd3D([a,b],.25).get('runner').x<.01)
  b.y=3
  assert.equal(steerCrowd3D([a,b],.25).get('runner').x,8)
  assert.throws(()=>steerCrowd3D([a,a],.1),RangeError)
})
