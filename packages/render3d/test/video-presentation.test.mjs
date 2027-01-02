import test from 'node:test'
import assert from 'node:assert/strict'
import {GameVideo} from '../dist/game-video.js'

// The decoder announces a seek before the paused frame reaches the canvas.
test('paused video waits for presentation and cancels pending work',async t=>{
  const media=Object.assign(new EventTarget(),{
    paused:true,readyState:4,duration:1,currentTime:0,videoWidth:1,videoHeight:1,
    pause(){},removeAttribute(){},load(){}
  })
  let decoded=0,pixels
  class Frame { constructor(){pixels=decoded} close(){} }
  const tasks=new Map()
  let id=0
  const schedule=fn=>{tasks.set(++id,fn);return id}
  const cancel=key=>tasks.delete(key)
  const globals={VideoFrame:Frame,document:{createElement:tag=>{assert.equal(tag,'video');return media}},
    requestAnimationFrame:schedule,cancelAnimationFrame:cancel,
    window:{setTimeout:schedule,clearTimeout:cancel}}
  for(const [name,value] of Object.entries(globals)){
    const old=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
  }
  const load=GameVideo.load('fixture')
  media.dispatchEvent(new Event('loadeddata'))
  const player=await load
  t.after(()=>player.dispose())
  const seek=(seconds,signal)=>{
    const pending=player.seek(seconds,signal)
    media.dispatchEvent(new Event('seeked'))
    return pending
  }
  const first=seek(.5)
  await Promise.resolve()
  assert.equal(tasks.size,2)
  const replacement=player.seek(.5)
  await assert.rejects(first,{name:'AbortError'})
  decoded=12
  player.frame()
  assert.equal(pixels,0)
  tasks.values().next().value()
  await replacement
  player.frame()
  assert.equal(pixels,12)
  assert.equal(tasks.size,0)
  const controller=new AbortController()
  const interrupted=seek(.75,controller.signal)
  controller.abort()
  await assert.rejects(interrupted,{name:'AbortError'})
  assert.equal(tasks.size,0)
  const throttled=seek(.25)
  decoded=6
  Array.from(tasks.values()).at(-1)()
  await throttled
  player.frame()
  assert.equal(pixels,6)
  assert.equal(tasks.size,0)
  const last=seek(.6)
  player.dispose()
  await assert.rejects(last,{name:'AbortError'})
  assert.equal(tasks.size,0)
})
