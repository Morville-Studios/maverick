import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as flush} from 'node:timers/promises'
import {startXRSession3D,supportsVR3D} from '../dist/xr/index.js'

function fixture(t){
  const canvas=new EventTarget(),session=new EventTarget()
  const log=[],timers=new Map()
  let now=0,id=0,callback
  t.mock.method(performance,'now',()=>now)
  t.mock.method(globalThis,'setTimeout',(fn,ms)=>{timers.set(++id,{at:now+ms,fn});return id})
  t.mock.method(globalThis,'clearTimeout',key=>timers.delete(key))
  function advance(ms){
    now+=ms
    for(const [key,{at,fn}] of timers)if(at<=now){timers.delete(key);fn()}
  }
  const gl={isContextLost:()=>false,getContextAttributes:()=>({xrCompatible:false}),
    makeXRCompatible:async()=>log.push('compatible')}
  canvas.getContext=kind=>{assert.equal(kind,'webgl2');return gl}
  const system={isSessionSupported:async mode=>mode==='immersive-vr',
    requestSession:async(mode,options)=>{
      assert.equal(mode,'immersive-vr')
      assert.deepEqual(options,{requiredFeatures:['local-floor'],optionalFeatures:['hand-tracking']})
      return session
    }}
  for(const [name,value] of Object.entries({navigator:{xr:system},isSecureContext:true})){
    const old=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
  }
  Object.assign(session,{
    visibilityState:'visible',
    requestReferenceSpace:async type=>{assert.equal(type,'local-floor');return 'space'},
    requestAnimationFrame:fn=>{callback=fn;return 1},
    cancelAnimationFrame:()=>{callback=undefined},
    end:async()=>{log.push('exit');session.dispatchEvent(new Event('end'))}
  })
  const headset={
    start(xr,scale,space,direct){
      assert.equal(xr,session)
      assert.deepEqual([scale,space,direct],[1,'space',true])
      return [1024,512]
    },
    prepare(frame){this.stereoDrawn=frame.pair;return frame.tracked},
    dispose:()=>log.push('dispose')
  }
  const options={
    optionalFeatures:['hand-tracking'],
    setup:()=>({headset,input:{setEnabled:v=>log.push(v)},direct:true}),
    onFrame:(time,focused)=>log.push([time,focused]),
    onEnd:error=>log.push(error?.message??'done')
  }
  return {canvas,session,system,log,options,advance,timers,gl,
    frame:(pair=true,tracked=true)=>callback(now,{pair,tracked}),
    start:()=>startXRSession3D(canvas,options),
    visibility:state=>{session.visibilityState=state;session.dispatchEvent(new Event('visibilitychange'))}}
}

test('VR draws under overlays, suspends hidden deadlines and recovers from tracking loss',async t=>{
  const f=fixture(t)
  assert.equal(await supportsVR3D(),true)
  f.session.visibilityState='visible-blurred'
  const run=f.start()
  assert.throws(f.start,/already/)
  await flush()
  f.frame()
  assert.deepEqual(f.log,[false,'compatible',[0,false]])
  f.visibility('hidden')
  f.advance(20000)
  f.frame()
  assert(!run.signal.aborted)
  f.visibility('visible')
  f.advance(9000)
  f.frame()
  f.advance(1000)
  assert(!run.signal.aborted)
  f.frame(false,false)
  f.advance(9000)
  assert.match(f.log.at(-1),/No tracked frame/)
  assert.equal(f.timers.size,0)
  assert(run.signal.aborted)
  run.end()
  assert.equal(f.log.filter(v=>v==='dispose').length,1)
})

test('VR distinguishes reference-space timeout from missing stereo and ignores late setup',async t=>{
  const f=fixture(t)
  let resume
  f.session.requestReferenceSpace=()=>new Promise(resolve=>{resume=resolve})
  f.start()
  await flush()
  f.advance(10000)
  assert.match(f.log.at(-1),/setup timed out/)
  resume('space')
  f.session.requestReferenceSpace=async()=>'space'
  f.start()
  await flush()
  f.advance(9999)
  f.frame(false)
  f.advance(1)
  assert.match(f.log.at(-1),/No stereo frame/)
  assert.equal(f.log.filter(v=>v==='dispose').length,2)
  assert.equal(f.timers.size,0)
})

test('denial, late permission and browser exit release the canvas exactly once',async t=>{
  const f=fixture(t)
  f.system.requestSession=async()=>{throw Error('denied')}
  f.start()
  await flush()
  assert.deepEqual(f.log,['denied'])
  let grant
  f.system.requestSession=()=>new Promise(resolve=>{grant=resolve})
  f.start().end()
  grant(f.session)
  await flush()
  assert.deepEqual(f.log,['denied','done','exit'])
  f.system.requestSession=async()=>f.session
  f.start()
  await flush()
  f.session.dispatchEvent(new Event('end'))
  assert.deepEqual(f.log.slice(-2),['dispose','done'])
  assert.equal(f.timers.size,0)
})

test('graphics loss and draw failures restore ownership for the next entry',async t=>{
  const f=fixture(t)
  f.start()
  await flush()
  f.canvas.dispatchEvent(new Event('webglcontextlost'))
  assert.match(f.log.at(-1),/context lost/)
  f.options.onFrame=()=>{throw Error('draw failed')}
  f.start()
  await flush()
  f.frame()
  assert.equal(f.log.at(-1),'draw failed')
  assert.equal(f.timers.size,0)
})
