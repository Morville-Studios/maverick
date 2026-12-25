import {ThrowableSphere3D} from '@morvillestudios/maverick/production'
import {headingTo3D} from '@morvillestudios/maverick/render3d'

export const pads = [[0,5],[-4,1],[4,1],[0,-4]]
export const home = [1.45,1.14,2.6]
export const turns = Math.PI/6
export const basket=[2.55,2.25,.55]
export const rimRadius=.46
export const maxPeople=9
const box=(position,halfExtents)=>({position,rotation:[0,0,0,1],geometry:{kind:'box',halfExtents}})
const [bx,by,bz]=basket
const obstacles=[
  box([0,-.1,0],[19,.1,19]),box([home[0],.475,home[2]],[.32,.475,.32]),
  box([bx,by+.34,bz-.5],[.82,.55,.045]),box([bx,1,bz-.63],[.07,1,.07]),
  box([0,.27,0],[1,.27,1]),
  ...Array.from({length:24},(_,i)=>{
    const a=i*Math.PI/12
    return {position:[bx+rimRadius*Math.cos(a),by,bz+rimRadius*Math.sin(a)],
      rotation:[0,0,0,1],geometry:{kind:'sphere',radius:.032}}
  })
]
export function createTown() {
  return {time:0, yaw:0, pad:0, owner:null, sphere:new ThrowableSphere3D(home,{radius:.19,obstacles}),
    score:0,people:3,wave:Array(maxPeople).fill(0),clocks:Array(maxPeople).fill(0), last:'walk'}
}
export function select(world, target, source, hand=world.sphere.position) {
  if(world.owner === source) return false
  if (target === 'ball') {
    if(world.owner !== null) return false
    world.sphere.grab(hand)
    world.owner = source
  } else if(Number.isInteger(target) && target>=0 && target<world.people) {
    world.wave[target] = world.time + 2.1
  } else if(typeof target==='string' && /^pad[0-3]$/.test(target)) {
    world.pad = Number(target.at(-1))
    const [x,z] = pads[world.pad]
    world.yaw = Math.atan2(x,z)
    world.last = 'teleport'
    return true
  } else return false
  world.last='select'
  return true
}
export function release(world,source,velocity) {
  if(world.owner!==source)return false
  world.sphere.release(velocity)
  world.owner=null
  world.last='release'
  return true
}

export function advance(world,seconds,hand) {
  const sphere=world.sphere
  // Check the scoring plane at short intervals even after a slow desktop frame.
  for(let remaining=seconds;remaining>0;){
    const dt=Math.min(remaining,sphere.held?remaining:1/60)
    const [x0,y0,z0]=sphere.position
    const [x,y,z]=sphere.advance(dt,hand)
    if(!sphere.held&&y0>by&&y<=by){
      const t=(by-y0)/(y-y0)
      if(Math.hypot(x0+(x-x0)*t-bx,z0+(z-z0)*t-bz)<rimRadius-sphere.radius)world.score++
    }
    if(!sphere.held&&(y<-.2||Math.hypot(x,z)>7))sphere.reset(home)
    remaining-=dt
  }
  world.time+=seconds
  world.clocks.forEach((t,i)=>{ if(world.wave[i]<=world.time)world.clocks[i]=t+seconds })
}
export function actor(world,i) {
  const angle = i*2*Math.PI/Math.max(3,world.people) + world.clocks[i]*.34
  const x = 2.35*Math.sin(angle), z = 2.35*Math.cos(angle)
  const left = Math.max(0,world.wave[i]-world.time)
  const [px,pz]=pads[world.pad]
  const heading=angle+Math.PI/2
  const wave=Math.sin(world.time*12)
  return {id:'local'+i, asset:i===0?'celia':i===1?'amara':'rowan', position:[x,0,z],
    rotation:[0,left?headingTo3D({x,z,heading},{x:px,z:pz}):heading,0],
    jointOffsets:left?{
      upper_arm_r:[0,.025,-1.73],
      forearm_r:[-.85-.32*wave,-.26+.24*wave,-1.2-.34*wave]
    }:undefined,
    colors:i===0?{}:{top:[0xe98834,0x238b86,0x7354bb][i%3]},
    motion:{clip:left?'idle':'walk',seconds:world.clocks[i]*.88+i}}
}
export function timing() {
  const buckets = new Map()
  return {
    add(label,ms,hz) {
      if(!(ms>0)) return
      const key = label+'@'+hz
      if(!buckets.has(key)) buckets.set(key,{frames:0,spikes:0,overBudget:hz>0?0:null,maxMs:0})
      const data=buckets.get(key)
      data.frames++
      if(hz>0 && ms>1000/hz) data.overBudget++
      if(hz && ms>1100/hz) data.spikes++
      data.maxMs=Math.max(data.maxMs,Math.round(ms*10)/10)
    },
    report:()=>Object.fromEntries(buckets)
  }
}
