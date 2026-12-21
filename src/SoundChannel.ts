/** Playback lifecycle state of a pooled `SoundChannel`. */
export type SoundChannelStatus = 'playing' | 'ready' | 'paused';

/** Single pooled `HTMLAudioElement` wrapper managed by `SoundMixer`. */
export class SoundChannel {
  /** @internal */
  setVolume(value: number) { if (this.audio) this.audio.volume = Math.max(0, Math.min(1, value)); }
  private audio: HTMLAudioElement | null;
  private status: SoundChannelStatus;

  /** Creates a channel; guards `new Audio()` when running in non-DOM environments. */
  constructor() {
    this.status = 'ready';
    if (typeof Audio !== 'undefined') {
      this.audio = new Audio();
      this.audio.onplay = () => { this.status = 'playing'; };
      this.audio.onplaying = () => { this.status = 'playing'; };
      this.audio.onwaiting = () => { this.status = 'ready'; };
      this.audio.onpause = () => {
        if (this.status === 'playing') {
          this.status = 'paused';
        }
      };
      this.audio.onended = () => { this.status = 'ready'; };
    } else {
      this.audio = null;
    }
  }

  /** Current playback status (`'ready'`, `'playing'`, or `'paused'`). */
  public get Status(): SoundChannelStatus {
    return this.status;
  }

  /** Currently assigned audio source URL. */
  public get Source(): string {
    return this.audio?.src ?? '';
  }

  /** Assigns the audio source URL to play on this channel. */
  public set Source(value: string) {
    if (this.audio) {
      this.audio.src = value;
    }
  }

  /**
   * Attempts playback on this channel. Resets status to `'ready'` if playback fails or is blocked.
   * @returns `true` if playback started, `false` otherwise.
   */
  async play(): Promise<boolean> {
    if (typeof window === 'undefined' || !this.audio) {
      return false;
    }
    try {
      await this.audio.play();
      this.status = 'playing';
      return true;
    } catch {
      this.status = 'ready';
      return false;
    }
  }

  /** Pauses playback without resetting the playback position. */
  pause() {
    if (typeof window !== 'undefined' && this.audio) {
      this.audio.pause();
    }
  }

  /** Stops playback, resets `currentTime` to `0`, and marks the channel `'ready'`. */
  stop() {
    if (typeof window !== 'undefined' && this.audio) {
      this.audio.pause();
      try {
        this.audio.currentTime = 0;
      } catch {
        // Ignore if media is not seekable yet.
      }
    }
    this.status = 'ready';
  }

  /** Mutes this audio channel. */
  mute() {
    if (typeof window !== 'undefined' && this.audio) {
      this.audio.muted = true;
    }
  }

  /** Unmutes this audio channel. */
  unmute() {
    if (typeof window !== 'undefined' && this.audio) {
      this.audio.muted = false;
    }
  }
}
