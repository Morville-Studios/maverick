/** Inclusive frame-index window for a named animation cue. */
export interface AnimationEventWindow {
  id: string;
  startFrame: number;
  endFrame: number;
}

/** Definition of a frame-based sprite animation clip. */
export interface AnimationClip {
  /** Unique clip identifier (e.g. `'idle'`, `'walk'`, `'attack'`). */
  id: string;
  /** Ordered list of registered sprite IDs (in `SpriteManager`) for each frame. */
  frames: string[];
  /** Playback rate in frames per second (`> 0`). */
  fps: number;
  /** Whether the clip loops after reaching the last frame (default `true`). */
  loop?: boolean;
  /** Additional named directions; `frames` remains the default direction. */
  directions?: Record<string, string[]>;
  /** Cues active across inclusive frame windows; each fires on entering its start frame. */
  events?: AnimationEventWindow[];
}

/** Deterministic frame-based sprite animation state machine. */
export class AnimationPlayer {
  private _clips: { [id: string]: AnimationClip } = Object.create(null);
  private _currentClipId: string | null = null;
  private _frameIndex = 0;
  private _elapsed = 0;
  private _isPlaying = false;
  private _direction = 'default';

  /** Optional callback invoked when a non-looping clip finishes its final frame. */
  onComplete?: (clipId: string) => void;
  /** Invoked when playback enters an event's start frame, including restart and loop entry. */
  onEvent?: (clipId: string, event: AnimationEventWindow, direction: string) => void;

  /**
   * Registers an `AnimationClip`.
   * @param clip - Clip definition with non-empty `frames` and `fps > 0`.
   * @throws Error if `frames` is empty, `fps <= 0`, or `clip.id` is already registered.
   */
  addClip(clip: AnimationClip) {
    if (this._clips[clip.id]) {
      throw new Error(`Animation clip '${clip.id}' is already registered.`);
    }
    if (!clip.frames.length || clip.directions && Object.values(clip.directions).some(frames => !frames.length)) {
      throw new Error(`Animation clip '${clip.id}' must contain at least one frame.`);
    }
    if (!Number.isFinite(clip.fps) || clip.fps <= 0) {
      throw new Error(`Animation clip '${clip.id}' fps must be greater than 0.`);
    }
    for (const [direction, frames] of Object.entries(clip.directions ?? {})) {
      if (!/^[a-z][a-z0-9-]*$/.test(direction) || direction === 'default' || !Array.isArray(frames) || !frames.length) throw new Error(`Animation clip '${clip.id}' has invalid direction '${direction}'.`);
    }
    const lengths = [clip.frames.length, ...Object.values(clip.directions ?? {}).map(frames => frames.length)];
    const eventIds = new Set<string>();
    for (const event of clip.events ?? []) {
      if (!/^[a-z][a-z0-9-]*$/.test(event.id) || eventIds.has(event.id) || !Number.isInteger(event.startFrame) || !Number.isInteger(event.endFrame) || event.startFrame < 0 || event.endFrame < event.startFrame || lengths.some(length => event.endFrame >= length)) throw new Error(`Animation clip '${clip.id}' has invalid event window '${event.id}'.`);
      eventIds.add(event.id);
    }
    this._clips[clip.id] = { loop: true, ...clip };
  }

  /**
   * Starts playing a registered clip.
   * @param id - Clip identifier.
   * @param restart - If true, resets to frame `0` even if `id` is already active.
   * @throws Error if `id` is not registered.
   */
  play(id: string, restart = false, direction = 'default') {
    if (!this._clips[id]) {
      throw new Error(`Animation clip '${id}' does not exist.`);
    }
    if (direction !== 'default' && !this._clips[id].directions?.[direction]) throw new Error(`Animation clip '${id}' has no direction '${direction}'.`);
    if (this._currentClipId !== id || restart || this._direction !== direction) {
      this._currentClipId = id;
      this._direction = direction;
      this._frameIndex = 0;
      this._elapsed = 0;
      this._isPlaying = true;
      this.emitFrameEvents();
    }
    this._isPlaying = true;
  }

  /** Switches the active clip to a named direction and restarts at its first frame. */
  setDirection(direction: string): void {
    if (!this._currentClipId) throw new Error('Play a clip before selecting a direction.');
    this.play(this._currentClipId, true, direction);
  }

  /** Pauses playback while preserving the current clip and frame index. */
  stop() {
    this._isPlaying = false;
  }

  /** Currently active clip ID, or `null` if none has been played. */
  get CurrentClipId(): string | null {
    return this._currentClipId;
  }

  /** Zero-based index of the active frame within the current clip. */
  get FrameIndex(): number {
    return this._frameIndex;
  }

  get CurrentDirection(): string { return this._direction; }

  /** Event windows containing the current frame, even when playback is paused. */
  get ActiveEvents(): readonly AnimationEventWindow[] {
    if (!this._currentClipId) return [];
    return (this._clips[this._currentClipId].events ?? []).filter(event => this._frameIndex >= event.startFrame && this._frameIndex <= event.endFrame);
  }

  /** Sprite ID of the active frame, or `null` if no clip is active. */
  get CurrentFrame(): string | null {
    if (!this._currentClipId) {
      return null;
    }
    return this.activeFrames(this._clips[this._currentClipId])[this._frameIndex] ?? null;
  }

  /** True while the player is actively advancing frames. */
  get IsPlaying(): boolean {
    return this._isPlaying;
  }

  /**
   * Advances animation timing by `timeDelta` seconds.
   * @param timeDelta - Simulation step duration in seconds.
   */
  update(timeDelta: number) {
    if (!this._isPlaying || !this._currentClipId || timeDelta <= 0) {
      return;
    }
    const clip = this._clips[this._currentClipId];
    const frames = this.activeFrames(clip);
    const frameDuration = 1 / clip.fps;
    this._elapsed += timeDelta;

    while (this._elapsed >= frameDuration) {
      this._elapsed -= frameDuration;
      if (this._frameIndex + 1 < frames.length) {
        this._frameIndex += 1;
        this.emitFrameEvents();
      } else if (clip.loop !== false) {
        this._frameIndex = 0;
        this.emitFrameEvents();
      } else {
        this._isPlaying = false;
        this._elapsed = 0;
        this.onComplete?.(clip.id);
        break;
      }
    }
  }

  private activeFrames(clip: AnimationClip): string[] { return this._direction === 'default' ? clip.frames : clip.directions![this._direction]; }

  private emitFrameEvents(): void {
    if (!this._currentClipId) return;
    const clip = this._clips[this._currentClipId];
    for (const event of clip.events ?? []) if (event.startFrame === this._frameIndex) this.onEvent?.(clip.id, event, this._direction);
  }
}

/** Single numeric property keyframe on an `AnimationTimeline` track. */
export interface TimelineKeyframe {
  /** Time in seconds from the start of the timeline. */
  time: number;
  /** Numeric value at this keyframe. */
  value: number;
}

/** Numeric property track animating `target[property]` across keyframes. */
export interface TimelineTrack {
  /** Object whose numeric property will be mutated. */
  target: Record<string, any>;
  /** Property key on `target` to animate. */
  property: string;
  /** Sorted keyframes (`time` in seconds). */
  keyframes: TimelineKeyframe[];
}

/** Timed event cue fired when `AnimationTimeline` crosses `time`. */
export interface TimelineCue {
  /** Time in seconds when `callback` should fire. */
  time: number;
  /** Event callback. */
  callback: () => void;
}

/** Multi-property keyframe and event timeline for cutscenes and coordinated animations. */
export class AnimationTimeline {
  private _tracks: TimelineTrack[] = [];
  private _cues: TimelineCue[] = [];
  private _firedCues: Set<number> = new Set();
  private _elapsed = 0;
  private _duration: number;
  private _loop: boolean;
  private _isPlaying = false;
  onComplete?: () => void;

  constructor(duration: number, loop = false) {
    this._duration = Math.max(0.0001, duration);
    this._loop = loop;
  }

  get Elapsed(): number {
    return this._elapsed;
  }

  get IsPlaying(): boolean {
    return this._isPlaying;
  }

  addTrack(track: TimelineTrack) {
    const sorted = [...track.keyframes].sort((a, b) => a.time - b.time);
    this._tracks.push({ ...track, keyframes: sorted });
  }

  addCue(time: number, callback: () => void) {
    this._cues.push({ time, callback });
  }

  play(restart = true) {
    if (restart) {
      this._elapsed = 0;
      this._firedCues.clear();
    }
    this._isPlaying = true;
  }

  stop() {
    this._isPlaying = false;
  }

  update(dt: number) {
    if (!this._isPlaying || dt <= 0) return;
    const prev = this._elapsed;
    this._elapsed = Math.min(this._duration, this._elapsed + dt);

    for (let i = 0; i < this._tracks.length; i += 1) {
      const tr = this._tracks[i];
      if (tr.keyframes.length === 0) continue;
      tr.target[tr.property] = this.sampleTrack(tr.keyframes, this._elapsed);
    }

    for (let i = 0; i < this._cues.length; i += 1) {
      const cue = this._cues[i];
      if (!this._firedCues.has(i) && cue.time >= prev && cue.time <= this._elapsed) {
        this._firedCues.add(i);
        cue.callback();
      }
    }

    if (this._elapsed >= this._duration) {
      if (this._loop) {
        this._elapsed = 0;
        this._firedCues.clear();
      } else {
        this._isPlaying = false;
        this.onComplete?.();
      }
    }
  }

  private sampleTrack(kfs: TimelineKeyframe[], t: number): number {
    if (t <= kfs[0].time) return kfs[0].value;
    const last = kfs[kfs.length - 1];
    if (t >= last.time) return last.value;
    for (let i = 0; i < kfs.length - 1; i += 1) {
      const a = kfs[i];
      const b = kfs[i + 1];
      if (t >= a.time && t <= b.time) {
        const span = Math.max(1e-6, b.time - a.time);
        const u = (t - a.time) / span;
        return a.value + (b.value - a.value) * u;
      }
    }
    return last.value;
  }
}
