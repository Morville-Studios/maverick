import {createMixerGraph, type MixerRoute} from './MixerGraph';
import { setListener, spatialVoice, type Listener3D, type SoundPoint3D, type SpatialSound3D, type SpatialSoundOptions3D } from './SpatialAudio';
import { appendCacheBust } from './CacheBust';
import { GameLog } from './GameLog';
import { SoundChannel } from './SoundChannel';
import { MusicLoops, type MusicLoopRegion } from './MusicLoop';
export type { MusicLoopRegion } from './MusicLoop';

export interface MusicOptions extends Omit<SoundPlayOptions,'bus'> {
  /** Play from zero once, then repeat the authored frame interval. Requires preloaded Web Audio. */
  region?: MusicLoopRegion;
}

/** Options for `SoundMixer.addSource`. */
export interface SoundSourceOptions {
  /** Override cache-bust token for this source (`false` disables mixer-level cache busting). */
  cacheBust?: string | false;
  /** Query parameter name for cache busting (default `'v'`). */
  cacheBustParam?: string;
}

/** Loading state of an audio asset preloaded by `SoundMixer`. */
export type SoundLoadState = 'idle' | 'loading' | 'ready' | 'error';

/** Options for playing a sound via `SoundMixer.play`. */
export interface SoundPlayOptions {
  /** Target audio bus name (defaults to `'sfx'`). */
  bus?: string;
  /** Per-playback gain multiplier in `0..1` (defaults to `1`). */
  volume?: number;
  /** Whether the sound loops continuously (defaults to `false`). */
  loop?: boolean;
  /** Playback rate multiplier (defaults to `1`). */
  rate?: number;
  /** Stereo pan in `-1` (full left) to `1` (full right); defaults to `0` (center). */
  pan?: number;
}

/** One playback measured on the mixer clock. Elapsed is in source seconds. */
export interface ScheduledSound {
  readonly startTime: number;
  readonly elapsed: number;
  /** Source seconds including the starting offset, wrapped at the loop end. */
  readonly position: number;
  readonly finished: Promise<'ended' | 'cancelled'>;
  cancel(): void;
}

/** Options for 2D positional audio via `SoundMixer.playSpatial`. */
export interface SpatialSoundOptions extends Omit<SoundPlayOptions, 'pan'> {
  /** Maximum audible distance in world pixels (default `600`). */
  maxDistance?: number;
  /** Horizontal distance for full left/right stereo pan (defaults to `maxDistance * 0.6`). */
  panRange?: number;
}

interface BusState {
  volume: number;
  muted: boolean;
  gainNode: GainNode | null;
}

/**
 * Manages registered audio sources, Web Audio API buses (`master`, `sfx`, `music`),
 * `AudioBuffer` preloading, and pooled `SoundChannel` fallback playback.
 */
export class SoundMixer {
  private logger: GameLog;
  private sources: { [key: string]: string };
  private sourceRegistrations: { [key: string]: object };
  private sourceStates: { [key: string]: SoundLoadState };
  private buffers: { [key: string]: AudioBuffer };
  private channels: SoundChannel[];
  private routes = new Map<SoundChannel, {bus:string, gain:number}>();
  private audioCtx: AudioContext | null;
  private buses: { [name: string]: BusState };
  private spatialVoices = new Set<SpatialSound3D>();
  private scheduled = new Set<ScheduledSound>();
  private transports = new Set<() => void>();
  private loops = new MusicLoops();
  private musicGeneration = 0;
  private musicSources = new Set<AudioBufferSourceNode>();
  private activeDecodes = new WeakMap<object,number>();
  private decodes = new WeakMap<object,Promise<void>>();
  private activeWebSources: Set<AudioBufferSourceNode>;
  private activeMusicSource: AudioBufferSourceNode | null;
  private activeMusicGain: GainNode | null = null;
  private cacheBustToken: string | null = null;
  private cacheBustParam = 'v';
  private fetchCacheMode: RequestCache | undefined;

  /**
   * Creates a new `SoundMixer` with `master`, `sfx`, and `music` buses plus fallback channels.
   * @param logger - Game logger instance.
   * @param channelCount - Number of fallback `SoundChannel` slots to reserve (default `10`).
   */
  constructor(logger: GameLog, channelCount = 10) {
    this.logger = logger;
    this.sources = {};
    this.sourceRegistrations = {};
    this.sourceStates = {};
    this.buffers = {};
    this.channels = [];
    this.buses = {};
    this.activeWebSources = new Set();
    this.activeMusicSource = null;
    this.audioCtx = this.createAudioContext();

    this.initBus('master', 1);
    this.initBus('sfx', 1);
    this.initBus('music', 1);

    this.logger.info(`Initiating ${channelCount} Audio Channels...`);
    for (let i = 0; i < channelCount; i += 1) {
      this.channels[i] = new SoundChannel();
      this.channels[i].mute();
    }
  }

  private routeBuffer(ctx: AudioContext, buffer: AudioBuffer, busName: string, options: SoundPlayOptions & {region?:MusicLoopRegion}) {
    const source = ctx.createBufferSource();
    source.loop = Boolean(options.loop);
    this.loops.configure(ctx,source,buffer,options.region);
    if (options.rate !== undefined) {
      source.playbackRate.value = options.rate;
    }
    const gain = ctx.createGain();
    gain.gain.value = Math.min(1, Math.max(0, options.volume ?? 1));
    this.connectSource(ctx,source,gain,busName,options.pan);
    return source;
  }

  private connectSource(ctx:AudioContext,source:AudioBufferSourceNode,gain:GainNode,busName:string,pan?:number) {
    source.connect(gain);
    const dest = this.buses[busName].gainNode ?? ctx.destination;
    if (pan !== undefined && typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.min(1, Math.max(-1, pan));
      gain.connect(panner);
      panner.connect(dest);
      return panner;
    }
    gain.connect(dest);
  }

  /** Update the listener once per camera frame. False means Web Audio is unavailable. */
  setListener3D(pose: Listener3D): boolean {
    const ctx = this.audioCtx;
    return !!ctx?.listener && ctx.state !== 'closed' && setListener(ctx.listener, pose);
  }

  /** Play a decoded source on the existing bus. Unlock from a gesture first. */
  playSpatial3D(id: string, position: SoundPoint3D, options: SpatialSoundOptions3D = {}): SpatialSound3D | null {
    const ctx = this.audioCtx, bus = options.bus ?? 'sfx';
    if (!Object.prototype.hasOwnProperty.call(this.sources, id)) throw new Error('Unknown audio source ' + id);
    if (!ctx || ctx.state !== 'running' || this.loading || !this.buffers[id] || !ctx.createPanner || !ctx.createBiquadFilter) return null;
    if (!Object.prototype.hasOwnProperty.call(this.buses, bus)) this.initBus(bus, 1);
    const destination = this.buses[bus].gainNode;
    if (!destination) return null;
    return spatialVoice(ctx, this.buffers[id], destination, position, options, this.spatialVoices);
  }

  /** Absolute Web Audio time, frozen during suspension. Call unlock from a user gesture. */
  get audioTime(): number | null { return this.audioCtx?.currentTime ?? null; }

  /** @internal Include pending loads and paused cues in stopAll, even without a live voice. */
  onTransportStop(stop: () => void) {
    this.transports.add(stop);
    return () => this.transports.delete(stop);
  }

  /** Schedule a decoded source. Offset and exclusive endOffset use source seconds. Loops repeat until cancelled. */
  schedule(input: AudioBuffer | string, options: SoundPlayOptions & { at?: number, offset?: number, endOffset?: number, region?:MusicLoopRegion } = {}): ScheduledSound | null {
    const ctx = this.audioCtx;
    if (!ctx || ctx.state === 'closed') return null;
    const buffer = typeof input === 'string' ? this.buffers[input] : input;
    if (!buffer) return null;
    const bus = options.bus ?? 'sfx', rate = options.rate ?? 1, at = options.at ?? ctx.currentTime;
    const offset = options.offset ?? 0, limit = options.endOffset ?? buffer.duration;
    if (!Number.isFinite(at) || at < 0 || !Number.isFinite(rate) || rate <= 0 || !Number.isFinite(offset) || offset < 0 ||
        (options.region && options.loop === false) ||
        (options.endOffset !== undefined && (options.loop || options.region || !Number.isFinite(limit) ||
          limit <= offset || limit > buffer.duration)) ||
        !Number.isFinite(buffer.duration) || buffer.duration <= 0) throw new RangeError('Invalid sound timing');
    if (!Object.prototype.hasOwnProperty.call(this.buses,bus)) this.initBus(bus, 1);
    const source = this.routeBuffer(ctx, buffer, bus, options);
    const first = source.loopStart || 0, last = source.loopEnd || limit;
    const position = (time:number) => !source.loop ? Math.min(time,last)
      : time < last ? time : first + (time - last) % (last - first);
    const startTime = Math.max(ctx.currentTime, at);
    let settle!: (state:'ended'|'cancelled') => void;
    const finished = new Promise<'ended'|'cancelled'>(resolve => { settle = resolve; });
    const duration = source.loop ? Infinity : Math.max(0, limit - offset);
    const elapsed = () => Math.min(duration, Math.max(0, ctx.currentTime-startTime)*rate);
    let end: number | undefined;
    const finish = (cancel: boolean) => {
      if (end !== undefined) return;
      end = cancel || source.loop ? elapsed() : duration;
      this.scheduled.delete(handle);
      source.onended = null;
      if (cancel) source.stop();
      source.disconnect();
      settle(cancel && end < duration ? 'cancelled' : 'ended');
    };
    const handle = {startTime, finished, get elapsed() { return end ?? elapsed(); },
      get position() { return position(offset + this.elapsed); }, cancel: () => finish(true)};
    source.onended = () => finish(false);
    this.scheduled.add(handle);
    try {
      if (options.endOffset === undefined) source.start(startTime, position(offset));
      else source.start(startTime, offset, duration);
    }
    catch (error) { this.scheduled.delete(handle); source.disconnect(); throw error; }
    return handle;
  }

  private createAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }
    const Ctor =
      (window as any).AudioContext ??
      (window as any).webkitAudioContext ??
      (globalThis as any).AudioContext;
    if (typeof Ctor !== 'function') {
      return null;
    }
    try {
      return new Ctor() as AudioContext;
    } catch {
      return null;
    }
  }

  private initBus(name: string, volume: number) {
    let gainNode: GainNode | null = null;
    if (this.audioCtx && typeof this.audioCtx.createGain === 'function') {
      gainNode = this.audioCtx.createGain();
      gainNode.gain.value = volume;
      if (name === 'master') {
        gainNode.connect(this.audioCtx.destination);
      } else {
        const master = this.buses['master']?.gainNode;
        if (master) {
          gainNode.connect(master);
        } else {
          gainNode.connect(this.audioCtx.destination);
        }
      }
    }
    this.buses[name] = { volume, muted: false, gainNode };
  }

  /** @internal */
  aliasLoaded(from:string,id:string) {
    if (this.sources[id] || this.sourceStates[from] !== 'ready') throw Error('Invalid sound alias')
    this.sources[id] = this.sources[from]
    this.sourceStates[id] = 'ready'
    if (this.buffers[from]) this.buffers[id] = this.buffers[from]
    return this.sourceRegistrations[id] = {}
  }

  private loading = false;
  private pageSuspended = false;
  private resumeContext = false;
  private pausedChannels = new Set<SoundChannel>();

  /** @internal Keep the audio clock frozen through page suspension without unlocking autoplay. */
  setPageSuspended(active:boolean) {
    if (this.pageSuspended === active) return;
    this.pageSuspended = active;
    const ctx = this.audioCtx;
    if (active) {
      if (ctx?.state === 'running' && typeof ctx.suspend === 'function') {
        this.resumeContext = true;
        void ctx.suspend().catch(() => {});
      }
      for (const channel of this.channels) {
        if (channel.Status !== 'playing') continue;
        this.pausedChannels.add(channel);
        channel.pause();
      }
    } else {
      if (this.resumeContext && ctx && typeof ctx.resume === 'function') void ctx.resume().catch(() => {});
      this.resumeContext = false;
      this.pausedChannels.forEach(channel => {
        if (channel.Status === 'ready') return;
        if (!this.loading) channel.unmute();
        void channel.play();
      });
      this.pausedChannels.clear();
    }
  }
  /** @internal */
  setLoading(active:boolean) {
    this.loading = active;
    for (const channel of this.channels) {
      if (channel.Status === 'playing') active ? channel.mute() : channel.unmute();
    }
    for (const name of Object.keys(this.buses)) this.applyBusGain(name);
  }

  private applyBusGain(name: string) {
    this.routes.forEach(({bus, gain}, channel) => {
      if (name !== 'master' && name !== bus) return;
      const muted = this.isBusMuted('master') || this.isBusMuted(bus);
      const master = bus === 'master' ? 1 : this.getBusVolume('master');
      channel.setVolume(muted ? 0 : master * this.getBusVolume(bus) * gain);
    });
    const bus = this.buses[name];
    if (!bus || !bus.gainNode) return;
    const target = this.loading || bus.muted ? 0 : bus.volume;
    bus.gainNode.gain.value = target;
    if (this.audioCtx && typeof bus.gainNode.gain.setValueAtTime === 'function') {
      bus.gainNode.gain.setValueAtTime(target, this.audioCtx.currentTime);
    }
  }

  /**
   * Resumes the underlying `AudioContext` if suspended (call on user gesture).
   */
  async unlock(): Promise<void> {
    if (this.pageSuspended) return;
    if (this.audioCtx && ['suspended','interrupted'].includes(this.audioCtx.state) && typeof this.audioCtx.resume === 'function') {
      try {
        await this.audioCtx.resume();
      } catch {
        // Ignore resume errors in restricted environments.
      }
    }
  }

  /**
   * Sets the volume (`0..1`) of a named audio bus (creating it if needed).
   * @param bus - Bus name (e.g. `'master'`, `'sfx'`, `'music'`).
   * @param volume - Clamped gain in `0..1`.
   */
  setBusVolume(bus: string, volume: number) {
    const clamped = Math.min(1, Math.max(0, volume));
    if (!this.buses[bus]) {
      this.initBus(bus, clamped);
    } else {
      this.buses[bus].volume = clamped;
      this.applyBusGain(bus);
    }
  }

  /** Returns the configured volume (`0..1`) for `bus` (defaults to `1`). */
  getBusVolume(bus: string): number {
    return this.buses[bus]?.volume ?? 1;
  }

  /**
   * Mutes or unmutes a named audio bus.
   * @param bus - Bus name.
   * @param muted - Whether the bus should be muted.
   */
  setBusMuted(bus: string, muted: boolean) {
    if (!this.buses[bus]) {
      this.initBus(bus, 1);
    }
    this.buses[bus].muted = muted;
    this.applyBusGain(bus);
  }

  /** Returns `true` if `bus` is muted. */
  isBusMuted(bus: string): boolean {
    return Boolean(this.buses[bus]?.muted);
  }

  /** Returns the preload state (`'idle' | 'loading' | 'ready' | 'error'`) for `id`. */
  getSourceState(id: string): SoundLoadState {
    if (!this.sources[id]) {
      throw new Error(`Sound source '${id}' does not exist`);
    }
    return this.sourceStates[id] ?? 'idle';
  }

  /** Stable identity of a registered source, or null if absent. Useful to reconcile generated registrations. */
  getSourceRegistration(id: string): object | null {
    return this.sourceRegistrations[id] ?? null;
  }

  private getNextAvailableChannel() {
    const index = this.channels.findIndex((c) => c.Status === 'ready');
    if (index < 0) throw new Error('Too much audio playing at once');
    return index;
  }

  /**
   * Configures a default cache-busting token for all subsequent `addSource()` URLs
   * and an optional `fetch()` cache mode (e.g., `'no-store'` or `'reload'`).
   * Pass `null` to disable URL cache busting.
   */
  setCacheBust(token: string | null, paramName = 'v', fetchCache?: RequestCache) {
    this.cacheBustToken = token;
    this.cacheBustParam = paramName;
    this.fetchCacheMode = fetchCache;
  }

  /**
   * Registers an audio source URI under a unique identifier.
   * @param id - Unique sound identifier.
   * @param path - Audio file URL or relative path.
   * @param options - Optional per-source cache-busting overrides.
   * @throws Error if `id` is already registered.
   */
  addSource(id: string, path: string, options: SoundSourceOptions = {}) {
    if (this.sources[id]) {
      throw new Error(`Sound source '${id}' already exists`);
    }
    const token = options.cacheBust === false ? null : (options.cacheBust ?? this.cacheBustToken);
    const param = options.cacheBustParam ?? this.cacheBustParam;
    const resolvedPath = appendCacheBust(path, token, param);
    this.sources[id] = resolvedPath;
    this.sourceRegistrations[id] = Object.freeze({ url: resolvedPath });
    this.sourceStates[id] = 'idle';
    this.logger.debug(`Added sound '${id}' with source '${resolvedPath}'`);
  }

  /**
   * Fetches and decodes audio into `AudioBuffer` for low-latency Web Audio playback.
   * @param id - Optional sound ID; preloads all registered sources when omitted.
   */
  async preload(id?: string, signal?: AbortSignal): Promise<void> {
    const ids = id !== undefined ? [id] : Object.keys(this.sources);
    for (const targetId of ids) {
      const path = this.sources[targetId];
      if (!path) {
        throw new Error(`Sound source '${targetId}' does not exist`);
      }
      if (this.buffers[targetId]) continue;
      if (!this.audioCtx || typeof fetch !== 'function') {
        if (signal && typeof fetch === 'function') {
          const response = await fetch(path,{signal})
          if (!response.ok) throw Error('Audio unavailable')
          await response.arrayBuffer()
          if (signal.aborted) return
        }
        this.sourceStates[targetId] = 'ready';
        continue;
      }
      const registration = this.sourceRegistrations[targetId];
      const cache = this.decodes;
      const pending = !signal && cache.get(registration);
      if (pending) { await pending; continue; }
      const load = this.decode(targetId,registration,this.audioCtx,path,signal);
      if (!signal) cache.set(registration,load);
      try { await load; }
      finally { if (!signal) cache.delete(registration); }
    }
  }

  private async decode(targetId:string,registration:object,ctx:AudioContext,path:string,signal?:AbortSignal) {
    const stale = () => signal?.aborted || this.audioCtx !== ctx || this.sourceRegistrations[targetId] !== registration;
    const active = this.activeDecodes;
    active.set(registration, (active.get(registration) ?? 0) + 1);
    this.sourceStates[targetId] = 'loading';
    try {
      const res = signal ? await fetch(path,{cache:this.fetchCacheMode,signal}) : this.fetchCacheMode
        ? await fetch(path, { cache: this.fetchCacheMode })
        : await fetch(path);
      if (res.ok === false) throw Error('Audio unavailable')
      const arrayBuf = await res.arrayBuffer();
      if (stale()) return;
      const decoded = await ctx.decodeAudioData(arrayBuf);
      if (stale()) return;
      this.buffers[targetId] = decoded;
      this.sourceStates[targetId] = 'ready';
    } catch (err) {
      if (stale()) return;
      if (!this.buffers[targetId]) this.sourceStates[targetId] = 'error';
      this.logger.warn(`Failed to preload sound '${targetId}' from '${path}'.`);
      throw err;
    } finally {
      const remaining = active.get(registration)! - 1;
      if (remaining) active.set(registration, remaining);
      else {
        active.delete(registration);
        if (active === this.activeDecodes && this.sourceRegistrations[targetId] === registration &&
            this.sourceStates[targetId] === 'loading') this.sourceStates[targetId] = 'idle';
      }
    }
  }

  /**
   * Plays a registered sound using Web Audio (if preloaded) or fallback `SoundChannel`.
   * @param id - Registered sound identifier.
   * @param options - Optional bus, volume, loop, and playback rate settings.
   * @returns `true` if playback started, `false` if blocked or in a non-DOM environment.
   */
  async play(id: string, options: SoundPlayOptions = {}): Promise<boolean> {
    if (!this.sources[id]) {
      throw new Error(`Sound source '${id}' does not exist`);
    }
    if (typeof window === 'undefined') {
      return false;
    }

    if (this.loading || this.pageSuspended) return false;
    const busName = options.bus ?? 'sfx';
    if (!this.buses[busName]) {
      this.initBus(busName, 1);
    }
    if (this.buses['master']?.muted || this.buses[busName]?.muted) {
      return false;
    }

    if (this.audioCtx && this.buffers[id]) {
      await this.unlock();
      const source = this.routeBuffer(this.audioCtx, this.buffers[id], busName, options);
      this.activeWebSources.add(source);
      source.onended = () => {
        this.activeWebSources.delete(source);
      };
      source.start(0);
      return true;
    }

    if (this.buses['master']?.muted || this.buses[busName]?.muted) {
      return false;
    }

    const sourceIndex = this.getNextAvailableChannel();
    this.logger.debug(`Playing ${id} on channel#${sourceIndex}`);
    this.channels[sourceIndex].Source = this.sources[id];
    this.routes.set(this.channels[sourceIndex], {bus:busName, gain:Math.min(1,Math.max(0,options.volume ?? 1))});
    this.applyBusGain(busName);
    this.channels[sourceIndex].unmute();
    const started = await this.channels[sourceIndex].play();
    if (!started) {
      this.channels[sourceIndex].mute();
      this.logger.warn(`Failed to play sound '${id}' on channel#${sourceIndex}`);
    }
    return started;
  }

  /**
   * Starts looping background music on the `'music'` bus, stopping any previous music track.
   * @param id - Registered sound identifier.
   * @param options - Optional volume/loop overrides (`loop` defaults to `true`).
   */
  async playMusic(id: string, options: MusicOptions = {}): Promise<boolean> {
    return this.crossfadeMusic(id,0,options);
  }

  /**
   * Computes 2D spatial `{ volume, pan }` from `sourcePos` relative to `listenerPos`.
   */
  static computeSpatialMix(
    sourcePos: { x: number; y: number },
    listenerPos: { x: number; y: number },
    maxDistance = 600,
    baseVolume = 1,
    panRange = maxDistance * 0.6
  ): { volume: number; pan: number } {
    const dx = sourcePos.x - listenerPos.x;
    const dy = sourcePos.y - listenerPos.y;
    const dist = Math.hypot(dx, dy);
    if (maxDistance <= 0 || dist >= maxDistance) {
      return { volume: 0, pan: 0 };
    }
    const attenuation = Math.max(0, 1 - dist / maxDistance);
    const panDenom = Math.max(1, panRange);
    const pan = Math.min(1, Math.max(-1, dx / panDenom));
    return {
      volume: Math.min(1, Math.max(0, baseVolume * attenuation)),
      pan,
    };
  }

  /**
   * Plays a sound with automatic 2D stereo panning and distance volume attenuation.
   */
  async playSpatial(
    id: string,
    sourcePos: { x: number; y: number },
    listenerPos: { x: number; y: number },
    options: SpatialSoundOptions = {}
  ): Promise<boolean> {
    if (!this.sources[id]) {
      throw new Error(`Sound source '${id}' does not exist`);
    }
    const maxDistance = options.maxDistance ?? 600;
    const mix = SoundMixer.computeSpatialMix(
      sourcePos,
      listenerPos,
      maxDistance,
      options.volume ?? 1,
      options.panRange ?? maxDistance * 0.6
    );
    if (mix.volume <= 0) return false;
    return this.play(id, { ...options, volume: mix.volume, pan: mix.pan });
  }

  /**
   * Smoothly crossfades from the active Web Audio music track to `id` over `durationSeconds`.
   */
  async crossfadeMusic(id:string, durationSeconds = 1, options:MusicOptions = {}): Promise<boolean> {
    if (typeof window === 'undefined' || this.pageSuspended) return false;
    if (options.region && options.loop === false) throw new RangeError('A music loop region requires looping');
    if (!Number.isFinite(durationSeconds) || (options.rate !== undefined && (!Number.isFinite(options.rate) || options.rate <= 0)))
      throw new RangeError('Invalid music timing');
    const ctx = this.audioCtx, buffer = this.buffers[id];
    if (!ctx || !buffer) {
      if (options.region) return false;
      this.stopMusic();
      return this.play(id,{...options,bus:'music'});
    }
    const generation = ++this.musicGeneration;
    await this.unlock();
    if (generation !== this.musicGeneration || this.audioCtx !== ctx || this.pageSuspended || buffer !== this.buffers[id]) return false;
    const source = ctx.createBufferSource();
    source.loop = options.loop ?? true;
    this.loops.configure(ctx,source,buffer,options.region);
    if (options.rate !== undefined) source.playbackRate.value = options.rate;
    const now = ctx.currentTime, gain = ctx.createGain();
    const volume = Math.min(1,Math.max(0,options.volume ?? 1));
    if (durationSeconds > 0) {
      const until = now + Math.max(.02,durationSeconds);
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(volume,until);
      const old = this.activeMusicGain?.gain;
      if (old && this.activeMusicSource) {
        old.cancelScheduledValues(now);
        old.setValueAtTime(old.value,now);
        old.linearRampToValueAtTime(0,until);
        this.activeMusicSource.stop(until + .02);
      }
    } else {
      this.stopMusic();
      gain.gain.value = volume;
    }
    const pan = this.connectSource(ctx,source,gain,'music',options.pan);
    this.activeMusicSource = source;
    this.activeMusicGain = gain;
    this.musicSources.add(source);
    const release = () => {
      this.musicSources.delete(source);
      source.disconnect?.();
      gain.disconnect?.();
      pan?.disconnect();
      if (this.activeMusicSource === source) {
        this.activeMusicSource = null;
        this.activeMusicGain = null;
      }
    };
    source.onended = release;
    try { source.start(0); }
    catch (error) { release(); throw error; }
    return true;
  }

  /** Stop the music track and fading predecessors. Independent scheduled cues retain their handles. */
  stopMusic() {
    ++this.musicGeneration;
    for (const source of this.musicSources) {
      try { source.stop(); } catch { /* Already stopped. */ }
      source.disconnect?.();
    }
    this.musicSources.clear();
    this.activeMusicSource = this.activeMusicGain = null;
    this.routes.forEach((route,channel) => {
      if (route.bus !== 'music') return;
      this.pausedChannels.delete(channel);
      channel.stop();
      this.routes.delete(channel);
    });
  }

  /** Stops all Web Audio sources and fallback channels, returning every channel to `'ready'`. */
  stopAll() {
    this.pageSuspended = this.resumeContext = false;
    this.pausedChannels.clear();
    this.logger.info('Stopping audio channels');
    for (const stop of Array.from(this.transports)) stop();
    this.stopMusic();
    for (const voice of Array.from(this.spatialVoices)) voice.stop();
    for (const playback of Array.from(this.scheduled)) playback.cancel();
    const webSources = Array.from(this.activeWebSources);
    for (let i = 0; i < webSources.length; i += 1) {
      try {
        webSources[i].stop();
      } catch {
        // Ignore if already stopped.
      }
    }
    this.activeWebSources.clear();
    for (const c of this.channels) {
      c.stop();
      c.mute();
    }
    if (this.audioCtx && typeof this.audioCtx.suspend === 'function' && this.audioCtx.state === 'running') {
      void this.audioCtx.suspend().catch(() => {});
    }
  }

  private outputs = new Map<AudioNode, () => void>();

  /** Create destinations on this context. Reacquire after reopen(). */
  get outputContext(): AudioContext | null { return this.audioCtx; }

  /** Tap stereo Web Audio after master volume while retaining speaker playback. */
  connectOutput(destination: AudioNode): () => void {
    const ctx = this.audioCtx, master = this.buses.master?.gainNode;
    if (!ctx || !master || ctx.state === 'closed') throw Error('Mixer unavailable');
    if (destination.context !== ctx || destination === ctx.destination || !destination.numberOfInputs)
      throw TypeError('Expected a separate destination on the mixer context');
    const connected = this.outputs.get(destination);
    if (connected) return connected;
    const tap = ctx.createGain();
    tap.channelCount = 2;
    tap.channelCountMode = 'explicit';
    tap.connect(destination);
    try { master.connect(tap); }
    catch (error) { tap.disconnect(); throw error; }
    const release = () => {
      if (this.outputs.get(destination) !== release) return;
      this.outputs.delete(destination);
      master.disconnect(tap);
      tap.disconnect();
    };
    this.outputs.set(destination, release);
    return release;
  }

  private removeGraph?:()=>void;
  /** Process named buses between their user volume and master. */
  routeEffects(routes:readonly MixerRoute[]){
    const ctx=this.audioCtx,master=this.buses.master.gainNode;
    if(!ctx||!master||this.removeGraph)throw Error('Mixer unavailable or graph already connected');
    if(routes.some(r=>r.id==='master'||r.id in Object.prototype))throw Error('Reserved mixer bus');
    const graph=createMixerGraph(ctx,routes,master);
    const sources:GainNode[]=[];
    const dispose=()=>{
      if(this.removeGraph!==dispose)return;
      this.removeGraph=undefined;
      sources.forEach(source=>{source.disconnect();source.connect(master);});
      graph.dispose();
    };
    this.removeGraph=dispose;
    try{
      for(const {id} of routes){
        if(!this.buses[id])this.initBus(id,1);
        const source=this.buses[id].gainNode!;
        sources.push(source);
        source.disconnect();
        source.connect(graph.input(id));
      }
      return {...graph,dispose};
    }catch(error){dispose();throw error;}
  }

  dispose() {
    this.outputs.forEach(disconnect => disconnect());
    this.removeGraph?.();
    this.stopAll();
    if (this.audioCtx && typeof this.audioCtx.close === 'function' && this.audioCtx.state !== 'closed') {
      void this.audioCtx.close().catch(() => {});
    }
    this.audioCtx = null;
    this.loops = new MusicLoops();
    this.decodes = new WeakMap();
    this.activeDecodes = new WeakMap();
    for (const id of Object.keys(this.sourceStates)) {
      if (this.sourceStates[id] === 'loading') this.sourceStates[id] = 'idle';
    }
  }

  /** Recreates the Web Audio context after disposal, preserving registered assets and bus settings. */
  reopen() {
    if (this.audioCtx) return;
    const settings = Object.entries(this.buses).map(([id, bus]) => ({ id, volume: bus.volume, muted: bus.muted }));
    this.audioCtx = this.createAudioContext();
    if (!this.audioCtx) return;
    this.buses = {};
    for (const { id, volume, muted } of settings.sort((a, b) => Number(b.id === 'master') - Number(a.id === 'master'))) {
      this.initBus(id, volume);
      this.setBusMuted(id, muted);
    }
  }

  /** Unloads a registered sound source and its decoded `AudioBuffer`. */
  unload(id: string): boolean {
    const existed = Boolean(this.sources[id]);
    delete this.sources[id];
    delete this.sourceRegistrations[id];
    delete this.sourceStates[id];
    delete this.buffers[id];
    return existed;
  }

  /** Unloads all registered sound sources and decoded `AudioBuffer`s. */
  unloadAll() {
    this.stopAll();
    this.sources = {};
    this.sourceRegistrations = {};
    this.sourceStates = {};
    this.buffers = {};
  }
}
