import {headingTo3D} from '@morvillestudios/maverick/render3d'

export const pads = [[0,5],[-4,1],[4,1],[0,-4]]
export const home = [1.45,1.14,2.6]
export const turns = Math.PI/6
export function createTown() {
  return {time:0, yaw:0, pad:0, owner:null, ball:[...home], wave:[0,0,0], clocks:[0,0,0], last:'walk'}
}
export function select(world, target, source) {
  if(world.owner === source) return false
  if (target === 'ball') {
    if(world.owner !== null) return false
    world.owner = source
  } else if(Number.isInteger(target) && target>=0 && target<3) {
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
export function release(world,source) {
  if(world.owner!==source) return false
  world.owner=null
  const [x,,z]=world.ball
  if(!Number.isFinite(x+z)||Math.hypot(x,z)<1.35||Math.hypot(x,z)>6||Math.hypot(x-home[0],z-home[2])<.55) world.ball=[...home]
  else world.ball[1]=.19
  world.last='release'
  return true
}
export function advance(world,seconds) {
  world.time+=seconds
  world.clocks.forEach((t,i)=>{ if(world.wave[i]<=world.time)world.clocks[i]=t+seconds })
}
export function actor(world,i) {
  const angle = i*2*Math.PI/3 + world.clocks[i]*.34
  const x = 2.35*Math.sin(angle), z = 2.35*Math.cos(angle)
  const left = Math.max(0,world.wave[i]-world.time)
  const [px,pz]=pads[world.pad]
  const heading=angle+Math.PI/2
  const wave=Math.sin(world.time*12)
  return {id:'local'+i, asset:i===1?'amara':'rowan', position:[x,0,z],
    rotation:[0,left?headingTo3D({x,z,heading},{x:px,z:pz}):heading,0],
    jointOffsets:left?{
      upper_arm_r:[0,.025,-1.73],
      forearm_r:[-.85-.32*wave,-.26+.24*wave,-1.2-.34*wave]
    }:undefined,
    colors:{top:[0xe98834,0x238b86,0x7354bb][i]},
    motion:{clip:left?'idle':'walk',seconds:world.clocks[i]*.88+i}}
}
export function timing() {
  const buckets = new Map()
  return {
    add(label,ms,hz) {
      if(!(ms>0)) return
      const key = label+'@'+hz
      if(!buckets.has(key)) buckets.set(key,{frames:0,spikes:0,maxMs:0})
      const data=buckets.get(key)
      data.frames++
      if(hz && ms>1100/hz) data.spikes++
      data.maxMs=Math.max(data.maxMs,Math.round(ms*10)/10)
    },
    report:()=>Object.fromEntries(buckets)
  }
}
