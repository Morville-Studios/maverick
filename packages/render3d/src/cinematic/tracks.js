import {Vector3} from 'three'
import {validateViews} from './views.js'

const smooth=t=>t*t*(3-2*t)
const curves=new Map([['smooth',smooth],['linear',t=>t],['hold',()=>0]])
const fields=['lens','focus','roll','pan','tilt','truck','rise','dolly']

function vector(point){
  if(!point||point.length!==3||!Array.from(point).every(Number.isFinite))
    throw RangeError('Expected three finite coordinates')
  return new Vector3().fromArray(point)
}

// Each channel has its own key times. Inserting a focus key cannot change a lens move.
function channels(keys,defaultEase){
  const tracks=new Map()
  let last=-1
  for(const key of keys){
    if(!Number.isFinite(key.at)||key.at<0||key.at<last)throw RangeError('Invalid camera key order')
    last=key.at
    const ease=curves.get(key.ease??defaultEase)
    if(!ease)throw RangeError('Invalid camera easing')
    for(const field of fields){
      const value=key[field]
      if(value===undefined)continue
      const track=tracks.get(field)??[]
      if(!Number.isFinite(value)||((field==='lens'||field==='focus')&&value<=0)||track.at(-1)?.at===key.at)
        throw RangeError('Invalid or duplicate '+field+' key')
      track.push({at:key.at,value,ease})
      tracks.set(field,track)
    }
  }
  return tracks
}

function sample(track,time){
  let lo=0,hi=track.length-1
  if(time<=track[lo].at)return track[lo].value
  if(time>=track[hi].at)return track[hi].value
  while(hi-lo>1){
    const mid=(lo+hi)>>>1
    if(track[mid].at<=time)lo=mid
    else hi=mid
  }
  const a=track[lo],b=track[hi]
  return a.value+(b.value-a.value)*a.ease((time-a.at)/(b.at-a.at))
}

// Reconstruct the filter from absolute target samples. The fixed history is bounded even
// for a long sequence and never depends on the previous frame or another panel's clock.
function follow(at,time,damping){
  if(!damping)return vector(at(time))
  const dt=damping/4
  const result=new Vector3()
  let remaining=1
  for(let i=0;i<32;i++){
    const t=Math.max(0,time-i*dt)
    const weight=t===0||i===31?remaining:remaining*(1-Math.exp(-.25))
    result.addScaledVector(vector(at(t)),weight)
    remaining-=weight
    if(!remaining)break
  }
  return result
}

export function cameraTrack3D(panel,keys,{
  space='world',ease='smooth',targetAt,damping=0,limitDistance,precision
}={}){
  validateViews([panel])
  if(!['world','camera'].includes(space)||!curves.has(ease)||
    !(Number.isFinite(damping)&&damping>=0)||damping&&!targetAt||
    (precision!==undefined&&!(precision>0&&Number.isFinite(precision))))throw RangeError('Invalid camera track options')
  if(panel.track&&(targetAt||limitDistance||keys.some(k=>k.pan!==undefined||k.tilt!==undefined||panel.track.boom&&
    (k.truck!==undefined||k.dolly!==undefined||k.rise!==undefined))))
    throw Error('Resolve the joint via targetAt before composing target or boom offsets')
  const tracks=channels(keys,ease)
  if(panel.focusOn&&tracks.has('focus'))throw Error('Choose either keyed focus or focusOn')
  const base=vector(panel.position),mark=vector(panel.target)
  const forward=new Vector3(0,0,-1),right=new Vector3(1,0,0),up=new Vector3(0,1,0)
  if(space==='camera'){
    forward.subVectors(mark,base).normalize()
    if(Math.abs(forward.y)<.999999)right.crossVectors(forward,up).normalize()
    up.crossVectors(right,forward).normalize()
  }
  return seconds=>{
    if(!Number.isFinite(seconds))throw RangeError('Invalid camera time')
    const t=Math.max(0,precision?Math.round(seconds/precision)*precision:seconds)
    const values={}
    for(const [field,track] of tracks)values[field]=sample(track,t)
    const position=base.clone().addScaledVector(right,values.truck??0)
      .addScaledVector(up,values.rise??0).addScaledVector(forward,values.dolly??0)
    const target=(targetAt?follow(targetAt,t,damping):mark.clone())
      .addScaledVector(right,values.pan??0).addScaledVector(up,values.tilt??0)
    if(limitDistance){
      const limit=limitDistance(target.toArray(),position.toArray(),t)
      if(limit!==undefined){
        if(!(Number.isFinite(limit)&&limit>0))throw RangeError('Invalid camera distance limit')
        position.sub(target).clampLength(0,limit).add(target)
      }
    }
    const settings={...panel.settings}
    if(values.lens!==undefined)settings.focalLength=values.lens
    if(values.focus!==undefined)settings.focus=values.focus
    if(values.roll!==undefined)settings.roll=values.roll
    const view={...panel,position:position.toArray(),target:target.toArray(),settings}
    validateViews([view])
    return view
  }
}

// The area under a trapezoidal speed curve gives distance. Stride follows distance
// through braking and reaches the exact authored mark at the end of the segment.
export function timedTravel3D(from,to,{duration,ramp=.24,stride,yaw=0}){
  if(![duration,ramp,stride,yaw].every(Number.isFinite)||duration<=0||ramp<0||stride<=0)
    throw RangeError('Invalid travel segment')
  const start=vector(from),end=vector(to),delta=end.clone().sub(start)
  const distance=delta.length(),r=Math.min(.35,ramp/duration)
  const angle=delta.x||delta.z?Math.atan2(delta.x,delta.z)-yaw:0
  const turn=Math.atan2(Math.sin(angle),Math.cos(angle))
  return seconds=>{
    if(!Number.isFinite(seconds))throw RangeError('Invalid travel time')
    const u=Math.min(1,Math.max(0,seconds/duration))
    const fraction=(u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r/2)/(1-r)
    const weight=r?smooth(Math.min(1,u/r,(1-u)/r)):seconds>=0&&u<1?1:0
    return {position:u===1?end.toArray():start.clone().addScaledVector(delta,fraction).toArray(),
      yaw:yaw+turn*weight,distance:distance*fraction,cycles:distance*fraction/stride}
  }
}

export function mediaClock({now,seconds=0,rate=24}){
  if(![now,seconds,rate].every(Number.isFinite)||seconds<0||rate<=0)throw RangeError('Invalid clock')
  let origin=now-seconds*1000,last=seconds
  return {
    seek(time,at){
      if(!Number.isFinite(time)||time<0||!Number.isFinite(at))throw RangeError('Invalid seek')
      origin=at-time*1000
      last=time
    },
    sample(stamp,current,media){
      if(!Number.isFinite(stamp)||!Number.isFinite(current))throw RangeError('Invalid timestamp')
      if(media!==undefined){
        if(!Number.isFinite(media)||media<0)throw RangeError('Invalid media time')
        const drift=current-media*1000-origin
        if(Math.abs(drift)>1000/rate)origin+=drift
        else if(Math.abs(drift)>10)origin+=Math.sign(drift)*.5
      }
      last=Math.max(last,(Math.max(stamp,current-3)-origin)/1000)
      return last
    }
  }
}
