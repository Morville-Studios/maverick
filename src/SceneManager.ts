import { Game } from './Game';
import { GameLog } from './GameLog';
import { Scene } from './Scene';

/** Built-in visual transition styles for `SceneManager.switchTo()`. */
export type SceneTransitionType = 'fade' | 'wipe' | 'iris';

/** Configuration for an animated scene transition. */
export interface SceneTransitionOptions {
  /** Visual transition style (default `'fade'`). */
  type?: SceneTransitionType;
  /** Total transition duration in seconds (out + in, default `0.4`). */
  duration?: number;
  /** Overlay color (default `'#000000'`). */
  color?: string;
}

interface ActiveTransition {
  targetId: string;
  game: Game;
  type: SceneTransitionType;
  halfDuration: number;
  color: string;
  phase: 'out' | 'in';
  elapsed: number;
}

/** Manages registered scenes and handles transitions between active scenes. */
export class SceneManager {
  private _scenes: { [id: string]: Scene } = Object.create(null);
  private _current: Scene | null = null;
  private _activeGame: Game | null = null;
  private _logger: GameLog;
  private _transition: ActiveTransition | null = null;

  /**
   * Creates an empty `SceneManager`.
   * @param logger - Game logger instance.
   */
  constructor(logger: GameLog) {
    this._logger = logger;
  }

  /** Currently active `Scene`, or `null` if none is active. */
  get Current(): Scene | null {
    return this._current;
  }

  /** `true` while an animated scene transition is in progress. */
  get IsTransitioning(): boolean {
    return this._transition !== null;
  }

  /**
   * Registers a `Scene` by its `Id`.
   * @param scene - Scene instance to register.
   * @throws Error if a scene with the same `Id` is already registered.
   */
  add(scene: Scene) {
    if (this._scenes[scene.Id]) {
      throw new Error(`Scene '${scene.Id}' already exists.`);
    }
    this._scenes[scene.Id] = scene;
    this._logger.debug(`Added Scene '${scene.Id}'.`);
  }

  /** Returns `true` if a scene with `id` is registered. */
  has(id: string): boolean {
    return Boolean(this._scenes[id]);
  }

  /**
   * Retrieves a registered scene by `id`.
   * @param id - Scene identifier.
   * @throws Error if `id` is not registered.
   */
  get(id: string): Scene {
    if (!this._scenes[id]) {
      throw new Error(`Scene '${id}' not found.`);
    }
    return this._scenes[id];
  }

  /**
   * Removes a registered scene by `id` (calls `onExit` and clears `Current` if it was active).
   * @param id - Scene identifier.
   * @param game - Optional `Game` instance passed to `onExit` if `id` is currently active.
   */
  remove(id: string, game?: Game): boolean {
    if (!this._scenes[id]) {
      return false;
    }
    if (this._current?.Id === id) {
      const exitGame = game ?? this._activeGame;
      if (exitGame) {
        try { this._current.onExit(exitGame); }
        finally { this._current.deactivateVisualBehaviors(); }
      }
      this._current = null;
      this._activeGame = null;
    }
    this._scenes[id].disposeVisualBehaviors();
    delete this._scenes[id];
    return true;
  }

  /**
   * Transitions from `Current` (calling `onExit`) to `id` (calling `onEnter`).
   * When `transition` is provided with `duration > 0`, animates out, swaps at midpoint, and animates in.
   * @param id - Target scene identifier.
   * @param game - Owning `Game` instance.
   * @param transition - Optional animated transition configuration.
   */
  switchTo(id: string, game: Game, transition?: SceneTransitionOptions): Scene {
    const next = this.get(id);
    if (transition && (transition.duration ?? 0.4) > 0) {
      this._transition = {
        targetId: id,
        game,
        type: transition.type ?? 'fade',
        halfDuration: Math.max(0.01, (transition.duration ?? 0.4) / 2),
        color: transition.color ?? '#000000',
        phase: 'out',
        elapsed: 0,
      };
      return next;
    }

    this._transition = null;
    if (this._current) {
      try { this._current.onExit(game); }
      finally { this._current.deactivateVisualBehaviors(); }
    }
    this._current = next;
    this._activeGame = game;
    this._current.onEnter(game);
    if (this._current === next) next.activateVisualBehaviors();
    this._logger.info(`Switched to Scene '${id}'.`);
    return next;
  }

  /** Updates the currently active scene and any active transition. */
  update(game: Game, timeDelta: number) {
    if (this._transition) {
      const tr = this._transition;
      tr.elapsed += timeDelta;
      if (tr.phase === 'out' && tr.elapsed >= tr.halfDuration) {
        const overflow = tr.elapsed - tr.halfDuration;
        if (this._current) {
          try { this._current.onExit(tr.game); }
          finally { this._current.deactivateVisualBehaviors(); }
        }
        const next = this.get(tr.targetId);
        this._current = next;
        this._activeGame = tr.game;
        this._current.onEnter(tr.game);
        if (this._current === next) next.activateVisualBehaviors();
        this._logger.info(`Switched to Scene '${tr.targetId}'.`);
        tr.phase = 'in';
        tr.elapsed = overflow;
      }
      if (tr.phase === 'in' && tr.elapsed >= tr.halfDuration) {
        this._transition = null;
      }
    }
    this._current?.onUpdate(game, timeDelta);
  }

  /** @internal Fixed-step visual rules run even when a game overrides onUpdate. */
  updateVisualBehaviors(timeDelta: number): void { this._current?.tickVisualBehaviors(timeDelta); }

  /** @internal Samples current-scene contacts after authored movement. */
  captureVisualContacts(): void { this._current?.captureVisualContacts(); }

  /** @internal Game termination stops rule queues even when Scene.onExit is not called. */
  deactivateVisualBehaviors(): void { this._current?.deactivateVisualBehaviors(); }

  /** @internal A restarted game reactivates its retained current scene once. */
  activateVisualBehaviors(): void { this._current?.activateVisualBehaviors(); }

  /** Draws the currently active scene and any active transition overlay. */
  draw(game: Game, timeDelta = 0) {
    this._current?.onDraw(game, timeDelta);
    if (!this._transition) return;

    const ctx = game.Viewport.Canvas2DContext;
    if (!ctx) return;

    const tr = this._transition;
    const w = game.Viewport.Config.width ?? 360;
    const h = game.Viewport.Config.height ?? 360;
    const rawT = Math.min(1, Math.max(0, tr.elapsed / tr.halfDuration));
    const coverage = tr.phase === 'out' ? rawT : 1 - rawT;

    ctx.save();
    if (tr.type === 'fade') {
      ctx.globalAlpha = coverage;
      ctx.fillStyle = tr.color;
      ctx.fillRect(0, 0, w, h);
    } else if (tr.type === 'wipe') {
      ctx.fillStyle = tr.color;
      if (tr.phase === 'out') {
        ctx.fillRect(0, 0, w * coverage, h);
      } else {
        const x = w * (1 - coverage);
        ctx.fillRect(x, 0, w - x, h);
      }
    } else {
      const maxR = Math.hypot(w / 2, h / 2);
      const radius = maxR * (1 - coverage);
      ctx.fillStyle = tr.color;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(w / 2, h / 2, Math.max(0, radius), 0, Math.PI * 2, true);
      ctx.fill();
    }
    ctx.restore();
  }
}
