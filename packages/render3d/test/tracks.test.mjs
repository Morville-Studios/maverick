import test from 'node:test'
import assert from 'node:assert/strict'
import {cameraTrack3D,timedTravel3D,mediaClock} from '../dist/cinematic/index.js'

const base={position:[0,1,4],target:[0,1,0],id:'left',rect:[0,0,.5,1],fov:.7}

test('instant turns begin on the exact launch tick and yield to the next cue at the end',()=>{
  const travel=timedTravel3D([0,0,0],[-2,0,0],{duration:2,stride:1,ramp:0})
  assert.equal(travel(-.01).yaw,0)
  assert.equal(travel(0).yaw,-Math.PI/2)
  assert.equal(travel(2).yaw,0)
  assert.equal(travel(1).cycles,1)
})

test('sparse camera channels stay independent across cuts and reverse seeks',()=>{
  const track=cameraTrack3D(base,[
    {at:0,lens:35,truck:0,focus:2,ease:'linear'},
    {at:.25,focus:3,pan:1,ease:'hold'},
    {at:.75,focus:4,roll:10},
    {at:1,lens:55,truck:2,pan:0}
  ])
  const other=cameraTrack3D({...base,id:'right',rect:[.5,0,.5,1]},[{at:0,lens:90}])
  const view=track(.5)
  assert.deepEqual(view.position,[1,1,4])
  assert.deepEqual(view.target,[1,1,0])
  assert.deepEqual(view.settings,{focus:3,roll:10,focalLength:45})
  assert.equal(track(.75).settings.focus,4)
  assert.equal(other(.5).settings.focalLength,90)
  assert.equal(track(2).settings.focalLength,55)
  assert.deepEqual(track(.5),view)
  assert.throws(()=>cameraTrack3D(base,[{at:0,focus:2},{at:0,focus:1}]),/duplicate/)
  assert.throws(()=>cameraTrack3D(base,[{at:0,lens:0}]),/lens/)
})

test('local axes, obstruction and damping are reconstructed from shot time',()=>{
  const marks={...base,position:[4,1,0]}
  assert.deepEqual(cameraTrack3D(marks,[{at:0,dolly:1,truck:2}],{space:'camera'})(1).position,[3,1,-2])
  const sample=cameraTrack3D(marks,[],{targetAt:t=>[t,1,0],damping:.2,limitDistance:()=>1})
  const before=sample(.8)
  assert.ok(before.target[0]>0&&before.target[0]<.8)
  assert.ok(Math.abs(before.position[0]-before.target[0]-1)<1e-12)
  sample(2)
  assert.deepEqual(sample(.8),before)
  assert.deepEqual(sample(0).position,[1,1,0])
})

test('travel hits the mark on time with stride driven by integrated distance',()=>{
  for(const stride of [1.31,3.1]){
    const walk=timedTravel3D([0,0,0],[3,0,4],{duration:1,stride})
    const mid=walk(.5)
    assert.equal(mid.cycles,2.5/stride)
    assert.deepEqual(walk(1).position,[3,0,4])
    assert.ok(walk(1).distance-walk(.95).distance<walk(.55).distance-mid.distance)
    assert.deepEqual(walk(-1).position,[0,0,0])
    assert.deepEqual(walk(.5),mid)
  }
})

test('external time ignores jitter and stale display stamps, supports mute and explicit loops',()=>{
  const time=mediaClock({now:500})
  assert.equal(time.sample(600,602,.099),.1)
  assert.equal(time.sample(590,601,.1),.1)
  assert.equal(time.sample(601,900,.4),.397)
  assert.equal(time.sample(910,910,.2),.397)
  time.seek(0,915)
  assert.equal(time.sample(1015,1015),.1)
  assert.throws(()=>time.sample(1015,1015,NaN),/media/)
})
