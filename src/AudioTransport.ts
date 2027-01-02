import type { MusicLoopRegion, ScheduledSound, SoundMixer, SoundPlayOptions } from './SoundMixer';

/** A registered sound, a decoded buffer, or an abortable producer of one. */
export type AudioTransportInput = string | AudioBuffer | ((signal:AbortSignal) => Promise<AudioBuffer>);

export interface AudioTransportOptions extends SoundPlayOptions {
  /** Initial source time in seconds, including any intro. */
  offset?: number;
  /** Exclusive end in seconds for a non-looping clip. */
  endOffset?: number;
  region?: MusicLoopRegion;
  /** Natural completion only. Replacing, seeking or stopping a cue never fires this callback. */
  onEnded?: () => void;
}

/** One independently seekable Web Audio cue. Use separate transports for overlapping previews. */
export class AudioTransport {
  private voice?: ScheduledSound;
  private source?: AudioBuffer | string;
  private registration?: object | null;
  private options: AudioTransportOptions = {};
  private loading?: AbortController;
  private release?: () => void;
  private paused = false;
  private cursor = 0;
  private origin = 0;

  constructor(private readonly mixer: SoundMixer) {}

  get state() {
    return this.paused ? 'paused' : this.loading ? 'loading' : this.voice ? 'playing' : 'stopped';
  }

  /** Current position in the input, wrapped across loop boundaries. */
  get position() { return this.voice?.position ?? this.cursor; }

  /** Unwrapped source seconds from the last play or seek offset, excluding pauses. */
  get elapsed() { return this.origin + (this.voice?.elapsed ?? 0); }

  /** Start from a user gesture. False means cancelled or unavailable. Active load failures reject. */
  async play(input: AudioTransportInput, options: AudioTransportOptions = {}): Promise<boolean> {
    const offset = options.offset ?? 0;
    if (!Number.isFinite(offset) || offset < 0) throw new RangeError('Invalid cue offset');
    this.stop();
    const request = this.loading = new AbortController();
    const {signal} = request;
    this.options = {...options};
    this.cursor = this.origin = offset;
    this.release = this.mixer.onTransportStop(() => this.stop());
    const cancelled = new Promise<false>(resolve => signal.addEventListener('abort', () => resolve(false), {once:true}));
    try {
      const ctx = this.mixer.outputContext;
      if (!ctx || await Promise.race([this.mixer.unlock(),cancelled]) === false ||
          ctx.state !== 'running' || signal.aborted) {
        if (!signal.aborted) this.stop();
        return false;
      }
      if (typeof input === 'string') this.registration = this.mixer.getSourceRegistration(input);
      const load = typeof input === 'string' ? this.mixer.preload(input,signal).then(() => input)
        : typeof input === 'function' ? input(signal) : input;
      const source = await Promise.race([load,cancelled]);
      if (signal.aborted || source === false) return false;
      this.loading = undefined;
      this.source = source;
      return this.paused || this.start();
    } catch (error) {
      if (signal.aborted) return false;
      this.stop();
      throw error;
    }
  }

  private start() {
    const input = this.source!;
    if (typeof input === 'string' && this.registration !== this.mixer.getSourceRegistration(input)) {
      this.stop();
      return false;
    }
    let next: ScheduledSound | null;
    try { next = this.mixer.schedule(input,{...this.options,offset:this.cursor}); }
    catch (error) { this.stop(); throw error; }
    if (!next) { this.stop(); return false; }
    this.voice = next;
    void next.finished.then(reason => {
      if (this.voice !== next) return;
      const callback = this.options.onEnded;
      this.cursor = next.position;
      this.origin += next.elapsed;
      this.clear();
      if (reason === 'ended') callback?.();
    });
    return true;
  }

  pause() {
    if (!this.release || this.paused) return;
    this.cursor = this.position;
    this.origin = this.elapsed;
    this.paused = true;
    this.voice?.cancel();
    this.voice = undefined;
  }

  /** Resume a paused cue on the same mixer clock. Unlock the mixer on interrupted devices first. */
  resume() {
    if (!this.paused) return false;
    if (this.mixer.outputContext?.state !== 'running') return false;
    this.paused = false;
    return !!this.loading || this.start();
  }

  /** Reposition in source seconds. A paused or loading cue retains only the latest seek. */
  seek(seconds: number) {
    if (!Number.isFinite(seconds) || seconds < 0 || seconds >= (this.options.endOffset ?? Infinity))
      throw new RangeError('Invalid cue offset');
    if (!this.release) return false;
    this.voice?.cancel();
    this.voice = undefined;
    this.origin = this.cursor = seconds;
    return this.paused || !!this.loading || this.start();
  }

  private clear() {
    this.release?.();
    this.release = this.voice = this.source = this.loading = this.registration = undefined;
    this.options = {};
    this.paused = false;
  }

  /** Cancel any load or playback, release its buffer and reset the clock. */
  stop() {
    const request = this.loading;
    this.voice?.cancel();
    this.clear();
    this.origin = this.cursor = 0;
    request?.abort();
  }
}
