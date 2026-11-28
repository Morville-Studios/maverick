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
}

/** Deterministic frame-based sprite animation state machine. */
export class AnimationPlayer {
  private _clips: { [id: string]: AnimationClip } = {};
  private _currentClipId: string | null = null;
  private _frameIndex = 0;
  private _elapsed = 0;
  private _isPlaying = false;

  /** Optional callback invoked when a non-looping clip finishes its final frame. */
  onComplete?: (clipId: string) => void;

  /**
   * Registers an `AnimationClip`.
   * @param clip - Clip definition with non-empty `frames` and `fps > 0`.
   * @throws Error if `frames` is empty, `fps <= 0`, or `clip.id` is already registered.
   */
  addClip(clip: AnimationClip) {
    if (this._clips[clip.id]) {
      throw new Error(`Animation clip '${clip.id}' is already registered.`);
    }
    if (!clip.frames.length) {
      throw new Error(`Animation clip '${clip.id}' must contain at least one frame.`);
    }
    if (clip.fps <= 0) {
      throw new Error(`Animation clip '${clip.id}' fps must be greater than 0.`);
    }
    this._clips[clip.id] = { loop: true, ...clip };
  }

  /**
   * Starts playing a registered clip.
   * @param id - Clip identifier.
   * @param restart - If true, resets to frame `0` even if `id` is already active.
   * @throws Error if `id` is not registered.
   */
  play(id: string, restart = false) {
    if (!this._clips[id]) {
      throw new Error(`Animation clip '${id}' does not exist.`);
    }
    if (this._currentClipId !== id || restart) {
      this._currentClipId = id;
      this._frameIndex = 0;
      this._elapsed = 0;
    }
    this._isPlaying = true;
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

  /** Sprite ID of the active frame, or `null` if no clip is active. */
  get CurrentFrame(): string | null {
    if (!this._currentClipId) {
      return null;
    }
    return this._clips[this._currentClipId].frames[this._frameIndex] ?? null;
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
    const frameDuration = 1 / clip.fps;
    this._elapsed += timeDelta;

    while (this._elapsed >= frameDuration) {
      this._elapsed -= frameDuration;
      if (this._frameIndex + 1 < clip.frames.length) {
        this._frameIndex += 1;
      } else if (clip.loop !== false) {
        this._frameIndex = 0;
      } else {
        this._isPlaying = false;
        this._elapsed = 0;
        this.onComplete?.(clip.id);
        break;
      }
    }
  }
}
