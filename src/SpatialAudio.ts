import type { SoundPlayOptions } from './SoundMixer';

/** Right-handed metres, +Y up and -Z forward by default. */
export type SoundPoint3D = readonly [number, number, number];
export interface Listener3D {
  position: SoundPoint3D;
  forward?: SoundPoint3D;
  up?: SoundPoint3D;
}

/** Local attenuation and filtering for a doorway, underwater zone or obstruction. */
export interface AcousticZone {
  gain?: number;
  lowpassHz?: number;
}

export interface SpatialSoundOptions3D extends Omit<SoundPlayOptions, 'pan'> {
  /** Distance in metres before attenuation begins. Default 1. */
  near?: number;
  /** Distance in metres where linear attenuation reaches zero. Default 50. */
  far?: number;
  panning?: PanningModelType;
  environment?: AcousticZone;
}

export interface SpatialSound3D {
  readonly active: boolean;
  move(position: SoundPoint3D): void;
  setEnvironment(zone: AcousticZone): void;
  setDoppler?(source:number,listener:number,teleport?:boolean):void;
  stop(): void;
}

export function checkPoint(p: SoundPoint3D) {
  if (!Array.isArray(p) || p.length !== 3 || !Number.isFinite(p[0]) ||
      !Number.isFinite(p[1]) || !Number.isFinite(p[2])) throw new RangeError('Invalid audio vector');
}

function unit(v: SoundPoint3D): SoundPoint3D {
  checkPoint(v);
  const n = Math.hypot(...v);
  if (!Number.isFinite(n) || n === 0) throw new RangeError('Invalid audio orientation');
  return [v[0] / n, v[1] / n, v[2] / n];
}

function write(x: AudioParam, y: AudioParam, z: AudioParam, value: SoundPoint3D) {
  x.value = value[0]; y.value = value[1]; z.value = value[2];
}

export function setListener(listener: AudioListener, pose: Listener3D) {
  checkPoint(pose.position);
  const forward = unit(pose.forward ?? [0, 0, -1]);
  const up = unit(pose.up ?? [0, 1, 0]);
  const cosine = forward[0] * up[0] + forward[1] * up[1] + forward[2] * up[2];
  if (Math.abs(cosine) > 0.999999) throw new RangeError('Audio listener up parallel to forward');
  if (!listener.positionX || !listener.forwardX) {
    if (!listener.setPosition || !listener.setOrientation) return false;
    listener.setPosition(...pose.position);
    listener.setOrientation(...forward, ...up);
  } else {
    write(listener.positionX, listener.positionY, listener.positionZ, pose.position);
    write(listener.forwardX, listener.forwardY, listener.forwardZ, forward);
    write(listener.upX, listener.upY, listener.upZ, up);
  }
  return true;
}

function checkZone(zone: AcousticZone) {
  const { gain = 1, lowpassHz = 20000 } = zone;
  if (!Number.isFinite(gain) || gain < 0 || gain > 1 || !Number.isFinite(lowpassHz) || lowpassHz <= 0) {
    throw new RangeError('Invalid acoustic zone');
  }
}

export function configurePanner(pan:PannerNode,near=1,far=50,panning:PanningModelType='equalpower') {
  if(!Number.isFinite(near)||!Number.isFinite(far)||near<=0||far<=near)throw RangeError('Invalid sound distances');
  pan.panningModel = panning;
  pan.distanceModel = 'linear';
  pan.refDistance = near;
  pan.maxDistance = far;
  pan.rolloffFactor = 1;
}

export function spatialVoice(ctx: AudioContext, buffer: AudioBuffer, destination: AudioNode,
  position: SoundPoint3D, options: SpatialSoundOptions3D, voices: Set<SpatialSound3D>): SpatialSound3D {
  const { near = 1, far = 50, volume = 1, rate = 1, panning = 'equalpower', environment = {} } = options;
  checkPoint(position);
  checkZone(environment);
  if (![near, far, volume, rate].every(Number.isFinite) || near <= 0 || far <= near || volume < 0 ||
      volume > 1 || rate <= 0 || !['HRTF','equalpower'].includes(panning)) {
    throw new RangeError('Invalid spatial sound options');
  }
  const source = ctx.createBufferSource();
  const pan = ctx.createPanner();
  const level = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  let active = true;
  function finish(stop: boolean) {
    if (!active) return;
    active = false;
    voices.delete(voice);
    source.onended = null;
    try { if (stop) source.stop(); }
    finally {
      source.disconnect(); pan.disconnect(); level.disconnect(); filter.disconnect();
    }
  }
  const voice: SpatialSound3D = {
    get active() { return active; },
    move(point) {
      if (!active) return;
      checkPoint(point);
      if (pan.positionX) write(pan.positionX, pan.positionY, pan.positionZ, point);
      else pan.setPosition(...point);
    },
    setDoppler(sourceVelocity,listenerVelocity,teleport){
      if(active)source.playbackRate.value=rate*dopplerRate(sourceVelocity,listenerVelocity,teleport);
    },
    setEnvironment(zone) {
      if (!active) return;
      checkZone(zone);
      level.gain.value = volume * (zone.gain ?? 1);
      filter.frequency.value = Math.min(ctx.sampleRate / 2, zone.lowpassHz ?? 20000);
    },
    stop() { finish(true); },
  };
  try {
    source.buffer = buffer;
    source.loop = Boolean(options.loop);
    source.playbackRate.value = rate;
    configurePanner(pan,near,far,panning);
    filter.type = 'lowpass';
    filter.Q.value = -3;
    voice.move(position);
    voice.setEnvironment(environment);
    source.connect(filter); filter.connect(pan); pan.connect(level); level.connect(destination);
    source.onended = () => finish(false);
    voices.add(voice);
    source.start();
  } catch (error) {
    finish(false);
    throw error;
  }
  return voice;
}

/** Positive radial velocity points from listener to source. Discontinuities reset pitch. */
export function dopplerRate(source:number,listener:number,teleport=false,speed=343){
  if(teleport)return 1;
  if(![source,listener,speed].every(Number.isFinite)||speed<=0)throw RangeError('Invalid velocity');
  return Math.max(.125,Math.min(8,(speed+Math.max(-.99*speed,listener))/(speed+Math.max(-.99*speed,source))));
}

export interface AcousticRoom extends AcousticZone {
  min:SoundPoint3D; max:SoundPoint3D; reverbBus:string;
}
/** Supply obstruction hits from the game's physics query. First authored room wins overlaps. */
export function acousticPath(position:SoundPoint3D,rooms:readonly AcousticRoom[],hits:readonly AcousticZone[]){
  checkPoint(position);
  const room=rooms.find(r=>position.every((v,i)=>v>=r.min[i]&&v<r.max[i]));
  let gain=1,lowpassHz=20000;
  for(const zone of room?[room,...hits]:hits){
    checkZone(zone);
    gain*=zone.gain??1;
    lowpassHz=Math.min(lowpassHz,zone.lowpassHz??20000);
  }
  return {gain,lowpassHz,reverbBus:room?.reverbBus};
}
