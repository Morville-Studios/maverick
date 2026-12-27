import assert from 'node:assert/strict'
import test from 'node:test'
import {CharacterQuality3D} from '../dist/character-quality.js'
import {projectedDetail3D} from '../dist/detail.js'
import {PreviewQuality3D} from '../dist/quality.js'
import {SecondaryMesh3D} from '../dist/secondary-mesh.js'
import {raycast3D} from '../dist/world-query.js'

const actor=(id,distance,size=30)=>({id,screen:{distance,size},motion:'live'})
const full={profile:'quality'}
const limited={...full,maxHigh:1,maxShadows:1,maxSecondary:1}
const modes=['performance','balanced','quality']
const strand=()=>new SecondaryMesh3D({
  group:1,accepts:2,
  points:[{position:[0,2,0],inverseMass:0,radius:.05,layer:'hair'},
    {position:[0,1.8,0],inverseMass:1,radius:.05,layer:'hair'}],
  edges:[{a:0,b:1}]
})

test('one, six and nine actors share independent budgets at three resolutions without retiming gameplay',()=>{
  const view={width:1920,height:1080,camera:{kind:'perspective',position:[0,0,0],target:[0,0,-1],fov:1}}
  for(const count of [1,6,9])for(const profile of modes){
    let baseline
    for(const scale of [.65,.8,1]){
      const {settings}=new PreviewQuality3D({mode:profile,overrides:{scale}})
      assert.equal(settings.scale,scale)
      const planner=new CharacterQuality3D()
      const actors=Array.from({length:count},(_,i)=>({
        id:String(i),screen:projectedDetail3D([0,0,-(2+i*2)],.5,[view]),motion:'live'
      }))
      const strands=actors.map(strand)
      const collider={id:'root',position:[0,0,0],rotation:[0,0,0,1],geometry:{kind:'sphere',radius:.5}}
      const trace=[]
      for(let tick=1;tick<=6;tick++){
        const seconds=tick/60
        collider.position[2]=seconds
        const plan=planner.plan(seconds,actors,{profile:settings.level})
        for(const [i,d] of plan.entries()){
          if(d.secondary)strands[i].step(new Map([[0,[seconds,2,0]]]))
          assert.equal(d.changed,tick===1)
        }
        const hit=raycast3D([collider],[0,0,-2],[0,0,2])
        assert.ok(Math.abs(hit.distance-(1.5+seconds))<1e-8)
        trace.push(plan)
      }
      if(baseline)assert.deepEqual(trace,baseline)
      baseline=trace
      const expected=[1,3,9][modes.indexOf(profile)]
      assert.equal(strands.reduce((n,s)=>n+s.frame.tick,0),Math.min(count,expected)*6)
      const last=trace.at(-1)
      assert.equal(last.filter(d=>d.castShadow).length,Math.min(count,[1,4,9][modes.indexOf(profile)]))
      assert.equal(last[0].material,profile)
      strands.forEach(s=>s.dispose())
    }
  }
})

test('Auto recovers in bounded steps without resetting gameplay on unrelated menu edits',()=>{
  const actors=[actor('near',2),actor('mid',6),actor('far',16),{...actor('clip',1),motion:'baked'}]
  for(const scale of [.65,.8,1]){
    const auto=new PreviewQuality3D({mode:'auto',overrides:{scale}})
    const planner=new CharacterQuality3D()
    const collider={id:'moving',position:[0,0,0],rotation:[0,0,0,1],geometry:{kind:'sphere',radius:.5}}
    const strands=actors.map(strand)
    let tick=0,previous=[]
    function sample(){
      const seconds=++tick/60
      collider.position[2]=seconds
      const {level,scale:actual}=auto.settings
      assert.equal(actual,scale)
      const decisions=planner.plan(seconds,actors,{profile:level})
      const active=[1,2,3][modes.indexOf(level)]
      for(const [i,d] of decisions.entries()){
        assert.equal(d.secondary,i<active)
        assert.equal(d.resetSecondary,d.secondary&&!previous[i]?.secondary)
        if(d.resetSecondary||d.id==='clip')assert.equal(d.poseTime,seconds)
        const step=strands[i].frame.tick
        if(d.secondary)strands[i].step(new Map([[0,[seconds,2,0]]]))
        assert.equal(strands[i].frame.tick,step+Number(i<active))
      }
      previous=decisions
      assert.ok(Math.abs(raycast3D([collider],[0,0,-2],[0,0,12]).distance-(1.5+seconds))<1e-8)
    }
    sample()
    // Synthetic intervals exercise the state machine independently of machine speed.
    for(const [frames,ms,next] of [[12,25,'balanced'],[80,25,'performance'],[167,12,'balanced'],[167,12,'quality']]){
      for(let i=1;i<=frames;i++){
        assert.equal(PreviewQuality3D.fromProfile('auto',auto),auto)
        assert.equal(auto.observe(ms),i===frames)
        sample()
      }
      assert.equal(auto.settings.level,next)
    }
    assert.equal(PreviewQuality3D.fromProfile('manual',auto),undefined)
    assert.equal(PreviewQuality3D.fromProfile('balanced',auto).settings.level,'balanced')
    strands.forEach(s=>s.dispose())
  }
})

test('distance and projected-size bands use hysteresis on approach and retreat including stereo',()=>{
  const planner=new CharacterQuality3D()
  const sample=(d,size)=>planner.plan(0,[actor('a',d,size)],full)[0]
  assert.equal(sample(2).material,'quality')
  for(const distance of [4,4.1,3.9,4,4.4])assert.equal(sample(distance).changed,false)
  assert.equal(sample(5).material,'balanced')
  assert.equal(sample(4).material,'balanced')
  assert.equal(sample(3.4).material,'quality')
  assert.equal(sample(15,550).material,'quality')
  assert.equal(sample(15,500).material,'balanced')
  assert.equal(sample(15,150).material,'performance')
  assert.equal(sample(15,185).changed,false)
  assert.equal(sample(15,210).material,'balanced')
  const eye=height=>({width:1600,height,camera:{kind:'perspective',position:[0,0,5],target:[0,0,0],fov:1}})
  const screen=projectedDetail3D([0,0,0],1,[eye(400),eye(2000)])
  assert.equal(planner.plan(0,[{id:'a',screen}],full)[0].material,'quality')
})

test('capacity uses stable ids, protects the focus and rejects excess explicit choices',()=>{
  const planner=new CharacterQuality3D()
  const winner=actors=>planner.plan(0,actors,limited).find(a=>a.material==='quality').id
  assert.equal(winner([actor('b',2),actor('a',2)]),'a')
  assert.equal(winner([actor('a',2.1),actor('b',2)]),'a')
  assert.equal(winner([actor('a',2.6),actor('b',2)]),'b')
  const pair=[actor('b',1),{...actor('a',30),material:'quality'}]
  assert.equal(winner(pair),'a')
  const [b,a]=planner.plan(1,pair,{...limited,focus:'b'})
  assert.deepEqual([b.material,b.reason,b.castShadow,b.secondary],['quality','focus',true,true])
  assert.deepEqual([a.material,a.reason,a.castShadow,a.secondary],['balanced','limit',false,false])
  const [,selected]=planner.plan(2,pair,{...limited,focus:'a'})
  assert.ok(selected.secondary&&selected.resetSecondary&&selected.castShadow)
  assert.equal(selected.reason,'explicit')
  const [c]=planner.plan(3,[actor('b',1)],{...limited,maxHigh:0,maxShadows:0,maxSecondary:0})
  assert.deepEqual([c.material,c.castShadow,c.secondary],['balanced',false,false])
})

test('hidden, baked, removed and returning actors keep a single writer and resume at current time',()=>{
  const planner=new CharacterQuality3D()
  const active=actor('live',6),baked={...actor('baked',1),motion:'baked',castShadow:false}
  const plan=(time,screen=active.screen)=>planner.plan(time,[baked,{...active,screen}],{...limited,profile:'balanced'})
  const [fixed,animated]=plan(.02)
  assert.deepEqual([fixed.poseTime,fixed.secondary,fixed.castShadow],[.02,false,false])
  assert.ok(animated.secondary&&animated.resetSecondary)
  assert.equal(plan(.021)[1].poseTime,.02)
  assert.equal(plan(.1)[1].resetSecondary,false)
  const hidden=plan(1,null)[1]
  assert.ok(!hidden.secondary&&!hidden.castShadow&&!hidden.visible)
  const restored=plan(8.121)[1]
  assert.equal(restored.poseTime,8.121)
  assert.ok(restored.resetSecondary)
  assert.equal(plan(8.14)[1].resetSecondary,false)
  assert.ok(plan(1)[1].resetSecondary)
  planner.plan(2,[],limited)
  assert.ok(plan(3)[1].resetSecondary)
  planner.reset()
  assert.ok(plan(4)[1].resetSecondary)
})

test('a rejected plan leaves prior assignments untouched',()=>{
  const planner=new CharacterQuality3D(),a=actor('a',2)
  planner.plan(0,[a],limited)
  for(const args of [[NaN,[a],full],[0,[a,a],full],[0,[actor('b',-1)],full],
    [0,[a],{profile:'auto'}],[0,[a],{...full,maxSecondary:-1}],[0,[{...a,material:'ultra'}],full]])
    assert.throws(()=>planner.plan(...args),RangeError)
  assert.equal(planner.plan(1,[a],limited)[0].changed,false)
})
