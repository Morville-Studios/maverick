import assert from 'node:assert/strict'
import test from 'node:test'
import {Group} from 'three'
import {attachXR} from './xr.js'
import {townSession} from './report.js'

test('Exit VR waits for its own release and ignores tracking loss and cleanup',()=>{
  const pointers=[new Group(),new Group()],hands=[new Group(),new Group()]
  const rig=new Group(),live=new Map(),capture=townSession('auto'),exits=[]
  const xr=attachXR({rig,live,renderer:{xr:{
    getController:i=>pointers[i],getHand:i=>hands[i],getCamera:()=>rig}},
    press(p,kind){
      capture.event(live.get(p),kind,p)
      return p===pointers[0]?'exit':true
    },
    up:p=>capture.event(live.get(p),'up',p),
    cancel:p=>capture.cancel(p,live.get(p)),
    exit:()=>exits.push(capture.report().devices[0]),hit:()=>null})
  const send=(i,type)=>pointers[i].dispatchEvent({type,data:{handedness:i?'right':'left'}})
  send(0,'connected');send(1,'connected');xr.update()
  send(0,'selectstart');send(1,'selectstart');send(1,'selectend')
  assert.equal(exits.length,0)
  pointers[0].visible=false;xr.update()
  assert.equal(exits.length,0)
  pointers[0].visible=true;xr.update()
  send(0,'selectstart');send(0,'selectend')
  assert.equal(exits.length,1)
  assert.equal(exits[0].held,false)
  assert.equal(exits[0].cycles,1)
  assert.equal(exits[0].cancelled,1)
  send(0,'selectstart');xr.reset()
  assert.equal(exits.length,1)
})

test('dual input, pinch deduplication, tracking loss, stick latch and session cleanup',t=>{
  const old=globalThis.document
  t.after(()=>{globalThis.document=old})
  globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
  const controllers=[new Group(),new Group()],hands=[new Group(),new Group()]
  const rig=new Group(),town={targets:[]},live=new Map(),events=[]
  const xr=attachXR({rig,town,live,renderer:{xr:{
    getController:i=>controllers[i],getHand:i=>hands[i],getCamera:()=>rig}},
    press:p=>events.push('press'+controllers.indexOf(p)),up:p=>events.push('up'+controllers.indexOf(p)),
    turn:v=>events.push(v),hit:()=>'ball'})
  const axes=[0,0,1,0]
  const send=(target,type,data)=>target.dispatchEvent({type,data})
  hands[0].joints={wrist:new Group()}
  send(controllers[0],'connected',{hand:{}})
  send(controllers[1],'connected',{gamepad:{axes}})
  xr.update();xr.update()
  assert.deepEqual(events,[-1])
  assert.equal(town.targets.length,0,'no floating controls')
  assert.equal(hands[0].joints.wrist.children.length,1)
  send(hands[0],'pinchstart');xr.update();send(controllers[0],'selectstart')
  send(controllers[1],'squeezestart')
  send(controllers[0],'selectend');send(hands[0],'pinchend')
  send(controllers[1],'disconnected')
  assert.deepEqual(events,[-1,'press0','press1','up0','up1'])
  send(controllers[0],'selectstart')
  controllers[0].visible=false
  xr.update();xr.reset()
  assert.deepEqual(events.slice(-2),['press0','up0'])
  assert.equal(live.size,0)
  assert.equal(town.targets.length,0)
  send(controllers[1],'connected',{gamepad:{axes}})
  assert.equal(live.size,0)
})
