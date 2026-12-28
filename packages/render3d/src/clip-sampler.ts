import type {KeyframeTrack} from 'three'

// GLTFLoader installs custom interpolants for cubic splines. Use the same
// factory as AnimationAction so we never resample or approximate authored keys.
interface Sampler { evaluate(time:number):ArrayLike<number> }
const samplers=new WeakMap<KeyframeTrack,Sampler>()
export function sampler(track:KeyframeTrack):Sampler {
  const known=samplers.get(track)
  if(known)return known
  if(!('createInterpolant' in track)||typeof track.createInterpolant!=='function')
    throw new TypeError('Unsupported animation track')
  const value:Sampler=track.createInterpolant()
  samplers.set(track,value)
  return value
}
