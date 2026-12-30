import assert from 'node:assert/strict'
import test from 'node:test'
import {Group} from 'three'
import {attachXRInput} from '../src/xr/input.js'

test('VR focus loss releases active controls and suppresses events behind the overlay',()=>{
  const rays=[new Group(),new Group()],hands=[new Group(),new Group()]
  const events=[]
  const input=attachXRInput({getController:i=>rays[i],getHand:i=>hands[i]},{
    press:()=>events.push('select'),up:()=>events.push('up'),
    grab:()=>events.push('grab'),release:()=>events.push('release'),
    tracked:()=>events.push('tracked')
  })
  const send=type=>rays[0].dispatchEvent({type,data:{}})
  send('connected')
  send('selectstart')
  send('squeezestart')
  input.setEnabled(false)
  assert.deepEqual(events.splice(0),['select','grab','release','up'])
  send('selectstart')
  send('squeezestart')
  hands[0].dispatchEvent({type:'pinchstart'})
  input.update()
  input.setEnabled(true)
  input.update()
  send('selectend')
  send('squeezeend')
  assert.deepEqual(events,['tracked'])
  input.dispose()
})

test('FIX12-05 ten cycles per hand, controller fallback and tracking reacquisition',()=>{
  const pointers=[new Group(),new Group()],hands=[new Group(),new Group()]
  const events=[[],[]],turns=[]
  const notify=kind=>p=>events[pointers.indexOf(p)].push(kind)
  const input=attachXRInput({getController:i=>pointers[i],getHand:i=>hands[i]},{
    press:notify('press'),up:notify('up'),grab:notify('grab'),release:notify('release'),turn:n=>turns.push(n)
  })
  for(const [i,handedness] of ['left','right'].entries()){
    const pointer=pointers[i]
    const send=(type,data)=>pointer.dispatchEvent({type,data})
    const pinch=type=>hands[i].dispatchEvent({type})
    send('connected',{handedness,hand:{}})
    for(let n=0;n<10;n++){
      pinch('pinchstart');input.update();send('selectstart')
      if(n%2===0){pointer.visible=false;input.update();pointer.visible=true;input.update()}
      send('selectend');pinch('pinchend');input.update()
      assert.deepEqual(events[i].splice(0),['press','up'])
    }
    send('disconnected')
    const axes=[0,0,0,0]
    send('connected',{handedness,gamepad:{axes}})
    for(let n=0;n<10;n++){
      send('selectstart');send('selectstart');send('selectend')
      send('squeezestart');send('squeezestart');send('squeezeend')
      axes[2]=i?-1:1;input.update();input.update();axes[2]=0;input.update()
      assert.deepEqual(events[i].splice(0),['press','up','grab','release'])
    }
    assert.deepEqual(turns.splice(0),Array(10).fill(i?1:-1))
    send('disconnected')
  }
  input.dispose()
  assert.deepEqual(events,[[],[]])
})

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

import {inspectSession,hasStereoPair} from '../src/xr/diagnostics.js'

test('PERF-08 reports interfaces without requesting rates or enabling extensions',()=>{
  const rates=new Float32Array([72,90])
  const session={supportedFrameRates:rates,enabledFeatures:['hand-tracking'],
    updateTargetFrameRate(){assert.fail('changed refresh rate')}}
  const gl={getSupportedExtensions:()=>['OVR_multiview2'],getExtension(){assert.fail('enabled extension')}}
  const info=inspectSession(session,gl,{fixedFoveation:0,antialias:false})
  rates[0]=60
  assert.deepEqual(info.frameRatesHz,[72,90])
  assert.equal(info.multiviewAdvertised,true)
  assert.equal(info.canRequestRate,true)
  assert.equal(info.layersGranted,false)
  assert.equal(info.fixedFoveation,0)
  assert.equal(info.layerAntialias,false)
  const unknown=inspectSession({},{},{})
  for(const key of ['multiviewAdvertised','layersGranted','frameRatesHz','fixedFoveation','layerAntialias'])
    assert.equal(unknown[key],null)
  const left={eye:'left'},right={eye:'right'}
  assert.ok(hasStereoPair([right,left]))
  assert.ok(hasStereoPair([left,right]))
  assert.ok(!hasStereoPair([left,left]))
  assert.ok(!hasStereoPair([right]))
})

test('inactive rays skip squeeze checks and held controls survive focus loss without replay',()=>{
  const rays=[new Group(),new Group()],hands=[new Group(),new Group()]
  const events=[],axes=[0,0,1],buttons=Array.from({length:5},()=>({pressed:true}))
  const input=attachXRInput({getController:i=>rays[i],getHand:i=>hands[i]},{
    canSqueeze:()=>{events.push('check');return false},
    turn:()=>events.push('turn'),menu:()=>events.push('menu')
  })
  const send=type=>rays[0].dispatchEvent({type,data:{gamepad:{axes,buttons}}})
  send('squeezestart')
  send('connected')
  rays[0].visible=false
  send('squeezestart')
  rays[0].visible=true
  input.update()
  input.setEnabled(false)
  send('squeezestart')
  input.setEnabled(true)
  input.update()
  assert.deepEqual(events.splice(0),['menu','turn'])
  buttons[4].pressed=false;axes[2]=0;input.update()
  buttons[4].pressed=true;axes[2]=-1;input.update()
  send('squeezestart')
  assert.deepEqual(events,['menu','turn','check'])
  input.dispose()
})
