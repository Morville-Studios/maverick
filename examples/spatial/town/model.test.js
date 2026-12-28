import assert from 'node:assert/strict'
import test from 'node:test'
import {actor,createTown,select,setWalkers,advance,release,timing,home,basketPost,cratePosition,crateSize,walkRadius,walkerRadius} from './model.js'
import {townSession} from './report.js'
test('hand requests distinguish unavailable evidence from denial and controller fallback',()=>{
  const session=townSession('auto')
  assert.deepEqual(session.report().features,{requested:['hand-tracking'],granted:null})
  session.features.granted=['local-floor']
  for(let i=0;i<10;i++)session.event({handedness:'left'},'select')
  const report=session.report()
  assert.equal(report.features.granted.includes('hand-tracking'),false)
  assert.deepEqual(report.interactions,{'left controller select':10})
})
test('session reports separate presets and exclude intervals crossing a switch',()=>{
  const session=townSession('1.25')
  session.change('1.25',{scale:1.25,antialias:'fxaa'})
  session.sample('head',0,90)
  session.sample('head',12,90)
  session.change('.8',{scale:.8,antialias:'none'})
  session.sample('head',110,90)
  session.sample('head',10,90)
  session.sample('walk',14,0)
  const report=session.report()
  assert.equal(report.drawn,5)
  assert.equal(report.frames['head@90'].spikes,1)
  const [sharp,balanced]=report.changes
  assert.deepEqual(sharp.frames['head@90'],{frames:1,overBudget:1,spikes:0,maxMs:12})
  assert.equal(balanced.frame,2)
  assert.equal(balanced.drawn,3)
  assert.equal(balanced.frames['head@90'].maxMs,10)
  assert.equal(balanced.frames['walk@0'].overBudget,null)
})
test('headset setup and first tracked draw have independent diagnostics',()=>{
  const session=townSession('.8')
  session.error='test failure'
  assert.equal(session.report().failedPhase,'request')
  session.phase='setup'
  assert.equal(session.report().failedPhase,'setup')
  session.change('.8',{scale:.8})
  assert.equal(session.report().failedPhase,'first-frame')
  assert.equal(session.report().firstDrawMs,undefined)
  session.sample('head',0,90)
  const first=session.report()
  assert.ok(first.firstDrawMs>=first.readyMs)
  session.change('1',{scale:1})
  session.sample('walk',11,90)
  const later=session.report()
  assert.equal(later.failedPhase,'drawing')
  assert.equal(later.failedPreset,'1')
  assert.equal(later.readyMs,first.readyMs)
  assert.equal(later.firstDrawMs,first.firstDrawMs)
})

test('greetings and queues keep idle playback live without advancing the route',()=>{
  const s=createTown()
  advance(s,1)
  const walker=actor(s,0)
  select(s,0,'desktop')
  const start=actor(s,0)
  assert.equal(start.motion.clip,'idle')
  advance(s,.512)
  const blink=actor(s,0)
  assert.deepEqual(blink.position,walker.position)
  assert.ok(Math.abs(blink.motion.seconds-start.motion.seconds-.512)<1e-8)
  select(s,0,'desktop')
  assert.equal(actor(s,0).motion.seconds,blink.motion.seconds)
  advance(s,0)
  assert.deepEqual(actor(s,0),blink)
  advance(s,2.3)
  assert.equal(actor(s,0).motion.clip,'walk')
  assert.ok(actor(s,0).motion.seconds-walker.motion.seconds<.3)
  s.waiting[1]=true
  const waiting=actor(s,1)
  s.time+=.5
  assert.deepEqual(actor(s,1).position,waiting.position)
  assert.equal(actor(s,1).motion.seconds,waiting.motion.seconds+.5)
})

test('three walkers, one timed wave and an independent destination',()=>{
  const s=createTown()
  assert.equal(actor(s,0).asset,'celia')
  const positions=[0,1,2].map(i=>actor(s,i).position)
  assert.ok(select(s,0,'left'))
  const initial=actor(s,0).jointOffsets.forearm_r
  advance(s,1)
  assert.notDeepEqual(actor(s,0).jointOffsets.forearm_r,initial)
  assert.equal(actor(s,1).jointOffsets,undefined)
  assert.deepEqual(actor(s,0).position,positions[0])
  for(const i of [1,2])assert.notDeepEqual(actor(s,i).position,positions[i])
  assert.ok(select(s,'pad2','right'))
  assert.equal(s.pad,2)
  advance(s,2)
  assert.equal(actor(s,0).jointOffsets,undefined)
  assert.equal(actor(s,0).motion.clip,'walk')
  assert.notDeepEqual(actor(s,0).position,positions[0])
})
test('walkers wait behind a waving neighbour and then resume around the fountain',()=>{
  for(const people of [3,6,9])for(const hz of [12.5,30,60,72]){
    const s=createTown()
    setWalkers(s,people)
    for(let frame=0;frame<12*hz;frame++){
      if(frame%(2*hz)===0)select(s,0,'left')
      advance(s,1/hz)
      const actors=Array.from({length:people},(_,i)=>actor(s,i))
      for(const [i,a] of actors.entries()){
        const [x,,z]=a.position
        for(let j=0;j<i;j++){
          const [u,,v]=actors[j].position
          assert.ok(Math.hypot(x-u,z-v)>=.8,`overlap at ${hz} Hz, ${people} walkers, frame ${frame}, actors ${i} and ${j}`)
        }
      }
    }
    assert.equal(actor(s,people-1).motion.clip,'idle')
    advance(s,3)
    const before=s.clocks.slice(0,people)
    advance(s,.5)
    assert.ok(before.every((t,i)=>s.clocks[i]>t))
  }
})
test('changing the walker count clears the queue and anchors the new formation on Celia',()=>{
  const s=createTown()
  for(const n of [9,6,0,1,3,9]){
    const origin=actor(s,0).position
    setWalkers(s,n)
    assert.deepEqual(actor(s,0).position,origin)
    assert.equal(s.waiting.some(Boolean),false)
    for(let k=0;k<3;k++){
      if(n)select(s,k%n,'left')
      advance(s,1.8)
    }
    advance(s,10)
    const before=s.clocks.slice(0,n)
    advance(s,1)
    assert.ok(before.every((t,i)=>s.clocks[i]>t))
  }
})
test('exclusive pickup, owner release and unreachable ball recovery',()=>{
  const s=createTown()
  assert.ok(select(s,'ball','left'))
  assert.ok(!select(s,'ball','right'))
  assert.ok(!release(s,'right'))
  advance(s,.12,[1,1,1])
  release(s,'left',[0,0,0])
  advance(s,.08)
  assert(s.sphere.position[1]>.19)
  s.sphere.reset([12,3,3]);advance(s,.01)
  assert.deepEqual(s.sphere.position,home)
})
test('frame spikes use the reported refresh budget',()=>{
  const m=timing()
  m.add('head',13,90);m.add('head',13,72)
  assert.equal(m.report()['head@90'].spikes,1)
  assert.equal(m.report()['head@72'].spikes,0)
})

test('the full walker path clears the crate and basket support',()=>{
  for(const [[x,,z],half] of [[cratePosition,crateSize/2],[basketPost,.07]]){
    const nearest=Math.hypot(Math.max(0,Math.abs(x)-half),Math.max(0,Math.abs(z)-half))
    assert.ok(nearest>walkRadius+walkerRadius)
  }
})
test('the ball bounces off the relocated support and clears the old centre line',()=>{
  const {sphere}=createTown()
  for(const x of [basketPost[0],2.55]){
    sphere.reset([x,1,.95])
    sphere.release([0,0,-6])
    sphere.advance(.2)
    assert.equal(sphere.velocity[2]>0,x===basketPost[0])
  }
})
test('one score on a downward basket crossing, none for a miss or held ball',()=>{
  const s=createTown()
  s.sphere.reset([2.55,2.4,.55])
  advance(s,.6)
  assert.equal(s.score,1)
  s.sphere.reset([3.6,2.4,.55])
  advance(s,.5)
  select(s,'ball','hand')
  advance(s,.35,[2.55,3,.55])
  advance(s,.35,[2.55,1,.55])
  assert.equal(s.score,1)
})

test('a hand swing scores once, a wide throw misses and stopping before release drops the ball',()=>{
  for(const hz of [30,60,72,90,120]){
    for(const [x,stop,expected] of [[2.55,false,1],[3.8,false,0],[2.55,true,0]]){
      const world=createTown()
      const hand=t=>[x,1.95+4.65*t,2.95-3*t]
      const tick=1/hz
      assert.ok(select(world,'ball','left',hand(-1/6)))
      advance(world,.5,hand(-1/6))
      for(let i=1;i<=hz/6;i++)advance(world,tick,hand(i*tick-1/6))
      if(stop)for(let i=0;i<hz/2;i++)advance(world,tick,hand(0))
      assert.ok(release(world,'left'))
      if(stop)assert.ok(Math.hypot(...world.sphere.velocity)<.001)
      else assert.ok(world.sphere.velocity[1]>4)
      for(let i=0;i<3*hz;i++)advance(world,tick)
      assert.equal(world.score,expected,JSON.stringify({hz,x,stop}))
    }
  }
})

test('session retains delayed GPU samples and distinguishes absent refresh and timers',()=>{
  const session=townSession('1')
  session.change('1',{scale:1})
  session.sample('walk',0,72,{settings:{eyes:[{width:1920}]}})
  const profile={draws:31,triangles:512,gpuMs:null}
  session.sample('walk',2000/72,72,{cpuMs:4,profile})
  session.sample('head',12,0,{cpuMs:3})
  const read=()=>session.report().changes[0]
  assert.equal(read().metrics.gpuMs.count,0)
  profile.gpuMs=3
  const {metrics,eyes}=read()
  assert.equal(metrics.gpuMs.p95,3)
  assert.equal(metrics.cpuMs.p95,4)
  assert.equal(metrics.estimatedMissed,1)
  assert.equal(metrics.estimatedMissRate,.5)
  assert.equal(metrics.unknownRate,1)
  assert.equal(eyes[0].width,1920)
})

import {nativeTimingIssues,reviewTown,reviewInput} from './acceptance.js'

test('FIX12-05 verifies both sides and separates unknown, denied and granted hands',()=>{
  function entry(hand){
    const s=townSession('auto')
    s.change('auto',{scale:1,direct:true})
    s.sample('head',0,72,{stereoDrawn:true,settings:{comparison:null}})
    s.features.granted=hand?['hand-tracking']:[]
    for(const handedness of ['left','right']){
      const source={handedness,hand},pointer={visible:true}
      s.track(pointer,source,true)
      if(hand){
        s.cancel(pointer,source)
        s.track(pointer,source,true)
      }else{
        s.event(source,'squeeze',pointer);s.event(source,'release',pointer)
        for(const action of ['turn','teleport','pickup','release'])s.action(action)
      }
      for(let i=0;i<10;i++){
        s.event(source,hand?'pinch':'select',pointer)
        s.event(source,'up',pointer)
      }
    }
    s.completed=true
    return s.report()
  }
  const hands=entry(true),controllers=entry(false)
  const pass=(run,mode)=>reviewInput([run],mode).inputEvidence
  assert(pass(hands,'hands'))
  assert(pass(controllers,'controllers'))
  assert(pass(controllers,'fallback'))
  assert(!pass(controllers,'hands'))
  controllers.features.granted=null
  assert(!pass(controllers,'fallback'))
  assert(pass(controllers,'controllers'))
  controllers.actions=[]
  assert(!pass(controllers,'controllers'))
  for(const bad of [{cycles:9},{cycles:'10'},{visibleFrames:0},{targetFrames:0},{duplicates:1},
    {held:true},{gripping:true},{unmatched:1},{reacquired:0},{trackingLosses:0}]){
    const runs=[0,1].map(side=>{
      const run=entry(true)
      Object.assign(run.devices[side],bad)
      return run
    })
    assert(!reviewInput(runs,'hands').inputEvidence)
  }
})
import {headsetQuality3D} from '@morvillestudios/maverick/production'

test('native headset Auto recovers at display cadence and retains its native floor',()=>{
  const auto=headsetQuality3D(72)
  const sample=(count,ms,hidden=false)=>{for(let i=0;i<count;i++)auto.observe(ms,hidden)}
  sample(200,28,true)
  assert.equal(auto.settings.level,'quality')
  sample(12,28)
  assert.equal(auto.settings.level,'balanced')
  sample(160,28)
  assert.equal(auto.settings.reason,'floor-miss')
  assert.equal(auto.settings.scale,1)
  sample(180,1000/72)
  assert.equal(auto.settings.level,'balanced')
  sample(180,1000/72)
  assert.equal(auto.settings.level,'quality')
  assert.equal(auto.settings.direct,true)
  const fixed=headsetQuality3D(90,'balanced')
  for(let i=0;i<300;i++)fixed.observe(100)
  assert.equal(fixed.settings.level,'balanced')
  assert.equal(fixed.settings.scale,1)
})

function nativeFrame(){
  const settings={comparison:null,initialActors:3,capabilities:{backend:'webgl2'},
    eyes:['left','right'].map(eye=>({eye,width:1024,height:1024,renderWidth:1024,renderHeight:1024}))}
  return {settings,stereoDrawn:true,updates:2,reused:1,cpuMs:4,profile:{draws:10,triangles:20}}
}

test('synthetic five-minute receipt includes Auto switches and rejects incomplete evidence',()=>{
  const session=townSession('auto')
  const segment=()=>session.change('auto',{scale:1,direct:true})
  const frame=nativeFrame()
  segment()
  session.sample('walk',0,72,frame)
  for(let i=1;i<=21600;i++){
    if(i===5000)segment()
    session.sample('walk',(i===5000?2000:1000)/72,72,frame)
  }
  session.completed=true
  const result=session.report()
  assert.equal(result.aggregate.estimatedMissed,1)
  assert.equal(result.aggregate.intervalMs.count,21600)
  assert.equal(result.changes[1].metrics.estimatedMissed,0)
  assert.equal(result.changes[0].motionSamples,10000)
  assert.deepEqual(nativeTimingIssues(result),[])
  for(const override of [{estimatedMissed:220},{elapsedMs:299999},{ratesHz:[90]},{unknownRate:1},{dropped:1}])
    assert.ok(nativeTimingIssues({...result,aggregate:{...result.aggregate,...override}}).length)
  assert.ok(nativeTimingIssues({...result,interrupted:true}).length)
  for(const override of [{completed:'false'},{interrupted:undefined}])
    assert.ok(nativeTimingIssues({...result,...override}).length)
  for(const override of [{direct:'false'},{stereoFrames:undefined},{firstStereoMs:-1}]){
    const changes=[{...result.changes[0],...override},result.changes[1]]
    assert.ok(nativeTimingIssues({...result,changes}).length)
  }
  const input={...result,actions:['head','turn','teleport','pickup','release','npc']}
  const synthetic={agent:'synthetic',headsetAndFirmware:'Synthetic test fixture',
    assetSHA256:Object.fromEntries(['celia','amara','rowan'].map(id=>[id+'.glb','a'.repeat(64)])),
    sessions:[input,result,result]}
  const review=reviewTown(synthetic)
  assert.deepEqual(review.issues,[])
  assert.ok(reviewTown({...synthetic,sessions:[input,result,{...result,interrupted:true}]}).issues.length)
  assert.ok(reviewTown({...synthetic,modelSet:'adaptive'}).issues.length)
  assert.ok(reviewTown(synthetic,'adaptive').issues.length)
  assert.match(review.physicalReview,/Required/)
  result.changes[0].minActors=1
  assert.ok(nativeTimingIssues(result).length)
  result.changes[0].minActors=3
  result.changes[0].eyes[1].renderWidth=768
  assert.ok(nativeTimingIssues(result).length)
  assert.ok(reviewTown({sessions:[result]}).issues.length)
})

test('FIX12-03 rejects a 90 Hz draw stream labeled as 72 Hz',()=>{
  const session=townSession('auto')
  session.change('auto',{scale:1,direct:true})
  const frame=nativeFrame()
  session.sample('walk',0,72,frame)
  for(let i=0;i<27001;i++)session.sample('walk',1000/90,72,frame)
  session.completed=true
  const result=session.report()
  assert.ok(result.aggregate.elapsedMs>=300000)
  assert.equal(result.aggregate.estimatedMissed,0)
  assert.match(nativeTimingIssues(result).join(),/cadence/)
})

test('FIX12-04 checks individual Full and Sharp entries and all stereo draws separately',()=>{
  function entry(preset){
    const session=townSession(preset),scale=Number(preset)
    session.change(preset,{direct:false,scale,samples:0,antialias:'fxaa'})
    const eyes=['right','left'].map(eye=>({eye,width:1024,height:800,renderWidth:1024*scale,renderHeight:800*scale}))
    session.sample('head',0,72,{stereoDrawn:true,settings:{eyes}})
    session.sample('head',14,72,{stereoDrawn:true})
    session.completed=true
    return session
  }
  const sessions=['1','1','1','1.25','1.25','1.25'].map(id=>entry(id).report())
  const check=()=>reviewTown({sessions}).presets
  assert.equal(check().full.drawEvidence,true)
  assert.equal(check().sharp.drawEvidence,true)
  for(const bad of [{completed:'false'},{interrupted:undefined},
    {changes:[{...sessions[0].changes[0],firstStereoMs:-1}]}]){
    const runs=[{...sessions[0],...bad},...sessions.slice(1)]
    assert.equal(reviewTown({sessions:runs}).presets.full.drawEvidence,false)
  }
  sessions[0].changes[0].eyes[1].renderWidth--
  sessions[1].changes[0].samples=4
  sessions[2].completed=false
  assert.deepEqual(check().full.failures,[1,2,3])
  assert.equal(check().sharp.drawEvidence,true)
  const failed=entry('1.25')
  failed.sample('head',14,72,{stereoDrawn:false})
  sessions.push(failed.report())
  assert.deepEqual(check().sharp.failures,[4])
  assert.equal(check().sharp.drawEvidence,false)
  assert.equal(reviewTown({sessions:sessions.slice(3,5)}).presets.sharp.drawEvidence,false)
})

test('FIX12-05 distinguishes real releases from tracking loss, duplicates and exit cleanup',()=>{
  const session=townSession('auto')
  const hand={handedness:'left',hand:{}},p={visible:true}
  session.track(p,hand,true)
  session.event(hand,'pinch',p)
  session.cancel(p,undefined)
  session.event(undefined,'up',p)
  session.track(p,hand)
  for(let n=0;n<10;n++){
    session.event(hand,'pinch',p)
    session.event(hand,'up',p)
  }
  const controller={handedness:'right'},q={visible:true}
  session.track(q,controller)
  session.event(controller,'release',q)
  session.event(controller,'squeeze',q)
  session.event(controller,'squeeze',q)
  session.stopInput()
  session.cancel(q,controller)
  session.event(controller,'release',q)
  const [left,right]=session.report().devices
  assert.equal(left.cycles,10)
  assert.equal(left.cancelled,1)
  assert.equal(left.held,false)
  assert.equal(left.targetFrames,1)
  assert.equal(left.trackingLosses,1)
  assert.equal(left.reacquired,1)
  assert.equal(left.unmatched,0)
  assert.equal(right.duplicates,1)
  assert.equal(right.unmatched,1)
  assert.equal(right.gripping,true)
  assert.equal(right.grips,0)
})
