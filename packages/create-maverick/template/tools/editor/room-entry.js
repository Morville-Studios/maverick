import {LoadingSession,mountGameShell,SoundMixer,GameLog,GameLogLevels} from '@morvillestudios/maverick'
import {mountViewport,prepareFrame} from '@morvillestudios/maverick-render3d'
import {roomDisplay,prepareRoom,createRoomSimulation} from '@morvillestudios/maverick-render3d/production'
import {roomInput} from '../../src/game/RoomBehavior.ts'

const host=document.getElementById('game-root')
host.style.cssText='position:relative;width:100vw;height:100dvh;overflow:hidden'
host.replaceChildren()
let paused=false,scale=1,shading,particles
const keys=new Set()
const mixer=new SoundMixer(new GameLog('Room',GameLogLevels.warn))
const shell=mountGameShell(host,{
  title:document.title,shading:'original',brightness:100,shadows:true,
  onMenuChange(open){paused=open;keys.clear();previous=undefined},
  onSettings(s){
    for(const bus of ['master','sfx','music'])mixer.setBusVolume(bus,s[bus])
    scale=s.renderScale
    resizeView()
  }
})
const surface=shell.surface
// The shell is mounted before the room camera is known.
const shadingMenu=host.querySelector('select[aria-label="Shading"]')
if(shadingMenu)shadingMenu.disabled=true
const view=mountViewport(surface,{studio:true})
const display=roomDisplay(view)
function resizeView(){view.resize(surface.clientWidth,surface.clientHeight,Math.min(devicePixelRatio,2)*scale)}
const resize=new ResizeObserver(resizeView)
resize.observe(surface)
const events=new AbortController()
const loading=new LoadingSession({target:surface})
let frameId,game,previous,elapsed=0
function frame(now){
  if(!paused)elapsed+=Math.min(.1,(now-(previous??now))/1000)
  previous=now
  const held=code=>Number(keys.has(code))
  while(elapsed>=1/60){
    game.step({x:held('KeyD')-held('KeyA'),z:held('KeyS')-held('KeyW'),jump:keys.has('Space'),run:keys.has('ShiftLeft')})
    elapsed-=1/60
  }
  const settings=shell.settings
  const scene=game.frame()
  if(!settings.shadows && scene.sun)scene.sun={...scene.sun,shadows:false}
  const override=scene.camera.kind==='perspective'&&settings.shading!=='original'
  display.draw(scene,override?{...shading,look:settings.shading}:shading,particles,game.tick/60)
  frameId=requestAnimationFrame(frame)
}
function destroy(){
  loading.dispose()
  events.abort()
  cancelAnimationFrame(frameId)
  resize.disconnect()
  display.dispose()
  view.dispose()
  mixer.dispose()
  shell.dispose()
}
window.addEventListener('pagehide',e=>{if(!e.persisted)destroy()},{signal:events.signal})
if(import.meta.hot)import.meta.hot.dispose(destroy)
async function read(path,signal){
  const r=await fetch(new URL(path,location.href),{signal})
  if(!r.ok)throw Error('Missing room file '+path)
  return r
}
loading.run('Room',batch=>batch.task('room',async signal=>{
  const data=await (await read('room.json',signal)).json()
  shading=data.shading
  particles=data.particles
  game=createRoomSimulation(data,roomInput)
  if(shadingMenu)shadingMenu.disabled=data.world.camera.kind!=='perspective'
  const assets=await prepareRoom(view,data,async hash=>(await read('models/'+hash+'.glb',signal)).arrayBuffer(),signal)
  try{prepareFrame(view,game.frame());return assets}catch(error){assets.release();throw error}
},false,assets=>assets.release()),()=>{
  const options={signal:events.signal}
  window.addEventListener('keydown',e=>{if(!paused&&!e.target.closest?.('button,dialog'))keys.add(e.code)},options)
  window.addEventListener('keyup',e=>keys.delete(e.code),options)
  window.addEventListener('blur',()=>keys.clear(),options)
  frameId=requestAnimationFrame(frame)
}).ready.catch(error=>console.error('Room loading',error))
