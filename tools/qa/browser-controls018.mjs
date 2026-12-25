import {browserFixture} from './browser-installed018.mjs'
import assert from 'node:assert/strict'
async function check(url){
  const {InputManager,BrowserPointerLock,SensorInput,GamepadFeedback}=await import(url)
  const ok=(value,message)=>{if(!value)throw Error(message)}
  const near=(a,b)=>ok(Math.abs(a-b)<=.01,a+' should equal '+b)
  const input=new InputManager()
  input.bindAction('left',['a']);input.bindAction('right',['d']);input.bindAction('sprint',['Shift'])
  let axis=0
  Object.defineProperty(navigator,'getGamepads',{value:()=>[{connected:true,index:0,axes:[axis],buttons:[]}]})
  for(let i=0;i<100;i++){
    const holdTicks=1+i%5
    input.bindComposite('run',{all:['sprint'],axis:{negative:'left',positive:'right',stick:0},holdTicks})
    const key=i%3===0?'a':i%3===1?'d':undefined
    axis=(i%10+2)/11
    if(key)input.setKeyState(key,true)
    input.update();ok(!input.isActionPressed('run'),'modifier')
    input.setKeyState('Shift',true)
    for(let t=1;t<=holdTicks+1;t++){
      input.update()
      ok(input.isActionJustPressed('run')===(t===holdTicks),'chord edge')
      near(input.actionValue('run'),t<holdTicks?0:key==='a'?-1:key==='d'?1:axis)
    }
    input.setKeyState('Shift',false);input.update()
    ok(input.isActionJustReleased('run'),'release')
    input.setKeyState('Shift',true)
    for(let n=0;n<holdTicks;n++)input.update()
    input.bindAction('sprint',['q'])
    near(input.actionValue('run'),0)
    input.clearAll();input.bindAction('sprint',['Shift'])
    input.update();near(input.actionValue('run'),0)
  }
  for(let i=0;i<50;i++){
    const log=[],events=new EventTarget()
    let now=0
    const motor={playEffect(type,data){log.push([type,{...data}]);return new Promise(()=>{})},
      reset(){log.push('stop');return Promise.resolve('complete')}}
    const pad={index:1,connected:true,vibrationActuator:motor}
    const feedback=new GamepadFeedback(pad,events,()=>now)
    void feedback.play(i+100,.5,i/50);now+=20;await feedback.pause();void feedback.resume()
    await feedback.stop();void feedback.play(150)
    events.dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:pad}))
    ok(log[0][0]==='dual-rumble'&&log[0][1].duration===100+i&&log[0][1].weakMagnitude===.5&&
      log[0][1].strongMagnitude===i/50&&log[2][1].duration===80+i&&log[2][1].strongMagnitude===i/50,'effect')
    ok(log[1]==='stop'&&log[3]==='stop'&&log[5]==='stop'&&!await feedback.play(20),'stop')
    const unavailable=new GamepadFeedback({index:2,connected:true},events)
    ok(!await unavailable.play(100),'unsupported');unavailable.dispose()
  }
  const canvas=document.createElement('canvas')
  document.body.appendChild(canvas)
  let owner=null
  Object.defineProperty(document,'pointerLockElement',{get:()=>owner})
  document.exitPointerLock=()=>{owner=null;document.dispatchEvent(new Event('pointerlockchange'))}
  canvas.requestPointerLock=async()=>{owner=canvas;document.dispatchEvent(new Event('pointerlockchange'))}
  const pointer=new BrowserPointerLock(canvas)
  for(let i=0;i<20;i++){
    ok(await pointer.enter(),'entry')
    document.dispatchEvent(new MouseEvent('mousemove',{movementX:10+i,movementY:-i}))
    const delta=pointer.read();ok(delta.x===10+i&&delta.y===-i,'relative movement')
    document.dispatchEvent(new MouseEvent('mousemove',{movementX:88}))
    document.exitPointerLock();ok(!pointer.read().x,'escape')
    ok(await pointer.enter(),'reacquisition')
    document.dispatchEvent(new MouseEvent('mousemove',{movementX:42}))
    window.dispatchEvent(new Event('blur'))
    ok(!pointer.locked&&!pointer.read().x,'blur')
  }
  canvas.requestPointerLock=async()=>{throw Error('denied')}
  ok(!await pointer.enter(),'denial')
  canvas.dispatchEvent(new MouseEvent('mousedown',{clientX:30}))
  document.dispatchEvent(new MouseEvent('mousemove',{clientX:20}))
  ok(pointer.read().x===-10,'fallback drag')
  canvas.requestPointerLock=()=>{}
  const claim=()=>{owner=canvas;document.dispatchEvent(new Event('pointerlockchange'))}
  const legacy=pointer.enter()
  await Promise.resolve()
  claim()
  ok(await legacy&&pointer.locked,'event-only pointer lock')
  pointer.unlock()
  const denied=pointer.enter()
  document.dispatchEvent(new Event('pointerlockerror'))
  ok(!await denied,'event-only denial')
  const blurred=pointer.enter()
  window.dispatchEvent(new Event('blur'))
  claim()
  ok(!await blurred&&!pointer.locked,'late grant after blur')
  const disposed=pointer.enter()
  pointer.dispose()
  claim()
  ok(!await disposed&&!pointer.locked,'late grant after disposal')
  let granted=true
  const target=new EventTarget(),listeners=new Set()
  const add=target.addEventListener.bind(target),remove=target.removeEventListener.bind(target)
  target.addEventListener=(k,cb)=>{listeners.add(k);add(k,cb)}
  target.removeEventListener=(k,cb)=>{listeners.delete(k);remove(k,cb)}
  target.DeviceMotionEvent=target.DeviceOrientationEvent={requestPermission:async()=>granted?'granted':'denied'}
  const sensor=new SensorInput(target)
  ok(!listeners.size,'premature sensor')
  ok(await sensor.request(),'permission')
  const emit=(type,values)=>target.dispatchEvent(Object.assign(new Event(type),values))
  for(let i=1;i<=100;i++){
    const f=i/100
    emit('devicemotion',{acceleration:{x:9.81*f,y:-9.81*f},rotationRate:{alpha:360*f,beta:-360*f}})
    emit('deviceorientation',{gamma:90*f,beta:-90*f});emit('pointermove',{pressure:f})
    const {tilt,acceleration,gyro,pressure}=sensor.sample
    near(tilt[0],f);near(tilt[1],-f);near(acceleration[0],f);near(acceleration[1],-f)
    near(gyro[0],f);near(gyro[1],-f);near(pressure,f)
  }
  granted=false;ok(!await sensor.request()&&!sensor.sample.pressure&&!sensor.sample.tilt[0],'denial')
  granted=true;await sensor.request();sensor.dispose();ok(!listeners.size,'listeners')
  return {composites:100,haptics:50,pointer:20,sensors:100,agent:navigator.userAgent}
}

const report=await browserFixture(check)
assert.equal(report.sensors,100)
console.log(report)
