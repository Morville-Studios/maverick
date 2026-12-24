import type { AssetInfo, Motion } from './scene.js'

export interface Gait3D {
  /** Authored speed in metres per second. Supply one clip per cardinal travel direction. */
  speed:number
  forward:string
  right:string
  back:string
  left:string
}

/** Interpolate speed and direction independently. Drive phase in complete cycles,
 * including through transitions, to keep the clips' matching footfalls together. */
export function bindLocomotion3D(info:AssetInfo, idle:string, gaits:readonly Gait3D[]){
  const durations=new Map(info.clips.map(c=>[c.name,c.duration]))
  const order=[idle]
  let previous=0
  const levels=gaits.map(({speed,forward,right,back,left})=>{
    if(!Number.isFinite(speed)||speed<=previous)throw RangeError('Expected increasing gait speeds')
    previous=speed
    const names=[forward,right,back,left]
    order.push(...names)
    return {speed,names}
  })
  if(!levels.length||order.some(name=>!(Number.isFinite(durations.get(name))&&durations.get(name)!>0)))
    throw RangeError('Expected known gait clips')
  const clipOrder=Object.freeze([...new Set(order)])
  return {
    /** Components of local velocity, in metres per second. Phase 1 wraps to phase 0. */
    sample(right:number,forward:number,phase:number):{
      motions:(Motion & {weight:number})[]; clipOrder:readonly string[]
    }{
      const speed=Math.hypot(right,forward)
      if(!Number.isFinite(speed)||!Number.isFinite(phase))throw RangeError('Invalid locomotion sample')
      const weights=new Map<string,number>()
      function add(name:string,w:number){if(w>0)weights.set(name,(weights.get(name)??0)+w)}
      const quarter=2*Math.atan2(right,forward)/Math.PI
      const left=Math.floor(quarter),dir=(left+4)%4,t=quarter-left
      function level(index:number,w:number){
        if(index<0){add(idle,w);return}
        const {names}=levels[index]
        add(names[dir],(1-t)*w)
        add(names[(dir+1)%4],t*w)
      }
      const next=levels.findIndex(g=>g.speed>=speed)
      if(next===-1)level(levels.length-1,1)
      else{
        const lower=levels[next-1]?.speed??0
        const fraction=(speed-lower)/(levels[next].speed-lower)
        level(next-1,1-fraction)
        level(next,fraction)
      }
      const cycle=phase-Math.floor(phase)
      const motions=clipOrder.filter(name=>weights.has(name)).map(clip=>({
        clip,seconds:cycle*durations.get(clip)!,weight:weights.get(clip)!
      }))
      return {motions,clipOrder}
    }
  }
}
