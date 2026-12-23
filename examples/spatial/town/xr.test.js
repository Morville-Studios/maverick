import assert from 'node:assert/strict'
import test from 'node:test'
import {Group} from 'three'
import {attachXR} from './xr.js'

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
