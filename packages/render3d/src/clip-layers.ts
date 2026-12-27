import {roots} from './clip-ownership.js'
import { Quaternion, Vector3, type AnimationClip, type Bone, type KeyframeTrack } from 'three'
import { AssetError, type Actor3D, type AssetInfo, type LocalPose3D, type Motion, type Vec3 } from './scene.js'
import { motionClock } from './motion-clock.js'
import { sub } from './rig-math.js'

// GLTFLoader installs custom interpolants for cubic splines. Use the same
// factory as AnimationAction so we never resample or approximate authored keys.
interface Sampler { evaluate(time:number):ArrayLike<number> }
const samplers=new WeakMap<KeyframeTrack,Sampler>()
function sampler(track:KeyframeTrack):Sampler {
  const known=samplers.get(track)
  if(known)return known
  if(!('createInterpolant' in track)||typeof track.createInterpolant!=='function')
    throw new TypeError('Unsupported animation track')
  const value:Sampler=track.createInterpolant()
  samplers.set(track,value)
  return value
}

const sources=new WeakMap<AssetInfo,AnimationClip[]>()
/** @internal */
export function registerClips(info:AssetInfo,clips:AnimationClip[],bones:readonly Bone[]){
  sources.set(info,clips)
  roots.set(info,new Set(bones.filter(b=>!(b.parent && 'isBone' in b.parent)).map(b=>b.name)))
}
/** @internal Inspect only the bound source, without resampling the clip. */
export function clipChannels(info:AssetInfo,name:string){
  const clip=sources.get(info)?.find(c=>c.name===name)
  if(!clip)throw new AssetError(info.id,'Missing loaded clip '+name)
  return clip.tracks.map(t=>t.name)
}
/** @internal A session exposes the first load result across successful viewport changes. */
export function rebindClips(handle:AssetInfo,replay:AssetInfo){
  sources.set(handle,sources.get(replay)!)
  roots.set(handle,roots.get(replay)!)
}
export function forgetClips(info:AssetInfo){sources.delete(info);roots.delete(info)}

export function clipTime(motion:Motion,duration:number){
  return motion.loop===false?Math.min(duration,Math.max(0,motion.seconds)):
    ((motion.seconds%duration)+duration)%duration
}

/** Apply only authored channels. Restore the exact mixer values before the next sample. */
/** @internal */
export function applyLayers(actor:Actor3D,info:AssetInfo,bones:Map<string,Bone>,restore:(()=>void)[]){
  const clips=sources.get(info)!
  const q=new Quaternion(),v=new Vector3()
  for(const layer of actor.clipLayers!){
    const clip=clips.find(c=>c.name===layer.clip)!
    const time=clipTime(layer,clip.duration)
    for(const track of clip.tracks){
      const dot=track.name.lastIndexOf('.'),name=track.name.slice(0,dot)
      if(!Object.hasOwn(layer.mask,name))continue
      const w=layer.mask[name]*(layer.weight??1)
      if(!w)continue
      const bone=bones.get(name)!,channel=track.name.slice(dot+1)
      if(channel==='quaternion'){
        const old=bone.quaternion.clone()
        restore.push(()=>bone.quaternion.copy(old))
        bone.quaternion.slerp(q.fromArray(sampler(track).evaluate(time)).normalize(),w).normalize()
      }else if(channel==='position'||channel==='scale'){
        const target=bone[channel],old=target.clone()
        restore.push(()=>target.copy(old))
        target.lerp(v.fromArray(sampler(track).evaluate(time)),w)
      }
    }
  }
}

/** Use the original loadGLB result. Root displacement is in joint-parent metres.
 * Rotate and scale it once for the controller, then apply sample() to the actor. */
export function bindLoadedMotion3D(info:AssetInfo,options:{
  clip:string; root?:string; loop?:boolean; events?:readonly {name:string;time:number}[]
}){
  const {clip,root,loop=true,events}=options
  const source=sources.get(info),animation=source?.find(c=>c.name===clip)
  if(!source||!animation)throw new AssetError(info.id,'Missing loaded clip '+clip)
  const track=animation.tracks.find(t=>t.name===root+'.position')
  if(root!==undefined&&(!roots.get(info)?.has(root)||!track))
    throw new AssetError(info.id,'Missing root translation '+root)
  const position=root!==undefined&&track?(time:number):Vec3=>{
    const p=sampler(track).evaluate(time)
    return [p[0],p[1],p[2]]
  }:undefined
  const origin=position?.(0)
  const {cursor,split}=motionClock(animation.duration,loop,events,position)
  return {
    cursor,
    sample(seconds:number):{motion:Motion;localPose?:LocalPose3D}{
      const {local}=split(seconds)
      const motion={clip,seconds:local,loop}
      if(!position||!origin||!root)return {motion}
      return {motion,localPose:{joints:[root],rotations:new Float32Array([0,0,0,1]),
        translations:new Float32Array(sub(origin,position(clipTime(motion,animation.duration))))}}
    }
  }
}
