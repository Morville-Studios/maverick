import assert from 'node:assert/strict'
import test from 'node:test'
import {Group} from 'three'
import {attachXRInput} from '../src/xr/input.js'

test('XR gestures share one press, release on tracking loss, and detach on dispose',()=>{
  const pointers=[new Group(),new Group()],hands=[new Group(),new Group()]
  const headset={getController:i=>pointers[i],getHand:i=>hands[i]}
  const sources=new Map(),events=[]
  const connect=(i,data)=>pointers[i].dispatchEvent({type:'connected',data})
  const axes=[0,0,1,0]
  const options={sources,press:p=>events.push('press'+pointers.indexOf(p)),
    up:p=>events.push('up'+pointers.indexOf(p)),turn:value=>events.push(value),
    canSqueeze:p=>p===pointers[1]}
  const input=attachXRInput(headset,options)
  connect(0,{hand:{}})
  connect(1,{gamepad:{axes}})
  input.update();input.update()
  axes[2]=.5;input.update()
  axes[2]=1;input.update()
  axes[2]=0;input.update()
  axes[2]=-1;input.update()
  assert.deepEqual(events,[-1,1])
  pointers[0].dispatchEvent({type:'squeezestart'})
  assert.equal(events.length,2)
  hands[0].dispatchEvent({type:'pinchstart'})
  pointers[0].dispatchEvent({type:'selectstart'})
  pointers[0].dispatchEvent({type:'selectend'})
  pointers[1].dispatchEvent({type:'squeezestart'})
  pointers[0].visible=false
  input.update();input.update()
  hands[0].dispatchEvent({type:'pinchend'})
  pointers[1].dispatchEvent({type:'disconnected'})
  assert.deepEqual(events.slice(2),['press0','press1','up0','up1'])
  connect(1,{gamepad:{axes}})
  input.update()
  pointers[1].dispatchEvent({type:'selectstart'})
  input.dispose();input.dispose();input.update()
  assert.equal(sources.size,0)
  assert.deepEqual(events.slice(6),[1,'press1','up1'])
  connect(1,{})
  assert.equal(sources.size,0)
  const next=attachXRInput(headset,options)
  connect(1,{})
  pointers[1].dispatchEvent({type:'selectstart'})
  next.dispose()
  assert.deepEqual(events.slice(9),['press1','up1'])
})
