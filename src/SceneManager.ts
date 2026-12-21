import type { LoadRequest } from './Loading';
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

/** Presentation, simulation and input are independently selectable. */
export interface SceneLayerOptions {
  active?: boolean;
  visible?: boolean;
  inputEnabled?: boolean;
  drawOrder?: number;
  updateOrder?: number;
  /** Consume unhandled input, including clicks outside the controls. */
  modal?: boolean;
  /** Freeze lower layers without changing their authored flags. */
  pauseBelow?: boolean;
  /** Only one advancing layer may own a world. */
  worldId?: string;
  /** Exclude developer tools from captured frames by setting false. */
  capture?: boolean;
  onInput?: (event: unknown) => boolean;
  /** Save focus or suspend host audio without exiting the scene. */
  onSuspend?: () => void;
  onResume?: () => void;
}

export interface ManagedSceneOptions {
  mode?: 'switch'|'push'|'replace';
  layer?: SceneLayerOptions;
  transition?: SceneTransitionOptions;
}

interface Layer extends SceneLayerOptions {
  scene: Scene;
  running: boolean;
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

  private layers: Layer[] = [];
  private pending: Array<() => void> = [];
  private visiting = false;
  private inputRevision = 0;

  /** @internal Identifies the routing policy that received a press. */
  get InputRevision() { return this.inputRevision; }

  /** Insertion order including the base. Returned arrays are independent snapshots. */
  get LayerIds(): string[] { return this.layers.map(layer => layer.scene.Id); }
  get HasModal(): boolean { return this.layers.some(layer => !!layer.modal || !!layer.pauseBelow); }

  // Lifecycle callbacks and dispatches observe a stable stack. Flush in request order.
  private visit<T>(run: () => T): T {
    if (this.visiting) return run();
    this.visiting = true;
    try {
      const result = run();
      for (let i = 0; i < this.pending.length; ++i) this.pending[i]();
      return result;
    } finally {
      this.pending.length = 0;
      this.visiting = false;
    }
  }

  private mutate(change: () => void): void {
    if (this.visiting) this.pending.push(change);
    else this.visit(change);
  }

  private validateLayer(next: Layer, replacing?: Layer) {
    if (!Number.isFinite(next.drawOrder ?? 0) || !Number.isFinite(next.updateOrder ?? 0))
      throw new RangeError('Invalid layer order');
    for (const layer of this.layers) {
      if (layer === replacing) continue;
      if (layer.scene === next.scene) throw new Error('Scene is already on the stack');
      if (next.worldId !== undefined && next.worldId === layer.worldId &&
          next.active !== false && layer.active !== false)
        throw new Error('World already has an update owner');
    }
  }

  private refreshLayers() {
    this.inputRevision++;
    const game = this._activeGame;
    game?.setSceneInputSuppressed?.(this.HasModal);
    let paused = false;
    for (let i = this.layers.length - 1; i >= 0; --i) {
      const layer = this.layers[i];
      const running = !paused && layer.active !== false;
      if (layer.running !== running) {
        layer.running = running;
        if (running) layer.onResume?.();
        else layer.onSuspend?.();
      }
      if (layer.pauseBelow) paused = true;
    }
  }

  private exitLayer(index: number) {
    const [layer] = this.layers.splice(index, 1);
    try { layer.scene.onExit(this._activeGame!); }
    finally { layer.scene.clearClocks(); layer.scene.deactivateVisualBehaviors(); }
  }

  private enterLayer(id: string, options: SceneLayerOptions, replace: boolean) {
    const game = this._activeGame;
    if (!game || !this._current) throw new Error('Switch to a base scene first');
    if (replace && this.layers.length < 2) throw new Error('No overlay to replace');
    game.assertPrepared?.(id);
    const next = { ...options, scene: this.get(id), running: true };
    this.validateLayer(next, replace ? this.layers[this.layers.length - 1] : undefined);
    try {
      if (replace) this.exitLayer(this.layers.length - 1);
      this.layers.push(next);
      try {
        next.scene.onEnter(game);
        next.scene.activateVisualBehaviors();
      } catch (error) {
        this.exitLayer(this.layers.length - 1);
        throw error;
      }
    } finally { this.refreshLayers(); }
  }

  loadTo(id:string,game:Game,options:ManagedSceneOptions={}):LoadRequest {
    if (game.Scenes !== this) throw Error('Scene manager belongs to another game');
    return game.prepareScene(id,options);
  }

  pushLayer(id: string, options: SceneLayerOptions = {}): void {
    this.mutate(() => this.enterLayer(id, options, false));
  }

  replaceLayer(id: string, options: SceneLayerOptions = {}): void {
    this.mutate(() => this.enterLayer(id, options, true));
  }

  /** Remove the most recently pushed overlay. The base uses switchTo or disposeLayers. */
  popLayer(): void {
    this.mutate(() => {
      if (this.layers.length < 2) return;
      if (this._activeGame?.IsLoading) return;
      const id = this.layers[this.layers.length-1].scene.Id;
      try { this.exitLayer(this.layers.length - 1); this._activeGame?.Loading?.releaseScene(id); }
      finally { this.refreshLayers(); }
    });
  }

  setLayer(id: string, options: SceneLayerOptions): void {
    this.mutate(() => {
      const layer = this.layers.find(item => item.scene.Id === id);
      if (!layer) throw new Error('Scene is not on the stack');
      this.validateLayer({ ...layer, ...options }, layer);
      Object.assign(layer, options);
      this.refreshLayers();
    });
  }

  /** Exit top to bottom. Registrations remain reusable. */
  disposeLayers(): void {
    this.mutate(() => {
      this._transition = null;
      let failure: unknown;
      while (this.layers.length) {
        try { this.exitLayer(this.layers.length - 1); }
        catch (error) { failure = failure ?? error; }
      }
      this.refreshLayers();
      this._current = null;
      this._activeGame = null;
      if (failure) throw failure;
    });
  }

  /** Offer host events front to back. True means gameplay must not see this event. */
  dispatchInput(event: unknown): boolean {
    if (this._activeGame?.IsLoading) return true;
    return this.visit(() => {
      const ordered = this.drawOrder();
      for (let i = ordered.length - 1; i >= 0; --i) {
        const layer = ordered[i];
        if ((layer.inputEnabled ?? layer.running) && layer.onInput?.(event)) return true;
        if (layer.modal || layer.pauseBelow) return true;
      }
      return false;
    });
  }

  private drawOrder() {
    return this.layers.slice().sort((a, b) => (a.drawOrder ?? 0) - (b.drawOrder ?? 0));
  }

  private forRunning(fn: (scene: Scene) => void) {
    if (!this.layers.length) return;
    if (this.layers.length === 1) {
      if (this.layers[0].running) this.visit(() => fn(this.layers[0].scene));
      return;
    }
    this.visit(() => {
      const ordered = this.layers.filter(layer => layer.running)
        .sort((a, b) => (a.updateOrder ?? 0) - (b.updateOrder ?? 0));
      for (const layer of ordered) fn(layer.scene);
    });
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
    if (this.visiting) {
      this.pending.push(() => this.removeNow(id, game));
      return true;
    }
    return this.visit(() => this.removeNow(id, game));
  }

  private removeNow(id: string, game?: Game): boolean {
    if (!this._scenes[id]) return false;
    const owner = this._activeGame?.Loading;
    const before = this.LayerIds;
    const index = this.layers.findIndex(layer => layer.scene.Id === id);
    if (index > 0) {
      try { this.exitLayer(index); }
      finally { this.refreshLayers(); }
    }
    if (this._transition?.targetId === id) this._transition = null;
    if (this._current?.Id === id) {
      this.clearOverlays();
      this.layers.length = 0;
      const exitGame = game ?? this._activeGame;
      if (exitGame) {
        try { this._current.onExit(exitGame); }
        finally { this._current.clearClocks(); this._current.deactivateVisualBehaviors(); }
      }
      this._current = null;
      this._activeGame = null;
    }
    this._scenes[id].disposeVisualBehaviors();
    delete this._scenes[id];
    for (const key of before) if (!this.LayerIds.includes(key)) owner?.releaseScene(key);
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
    game.assertPrepared?.(id);
    const next = this.get(id);
    if (this.visiting) {
      this.pending.push(() => this.switchNow(id, game, transition));
      return next;
    }
    return this.switchNow(id, game, transition);
  }

  private clearOverlays() {
    this.inputRevision++;
    if (this.layers.length < 2 && !this.HasModal) return;
    while (this.layers.length > 1) this.exitLayer(this.layers.length - 1);
    this._activeGame?.setSceneInputSuppressed?.(false);
  }

  private switchNow(id: string, game: Game, transition?: SceneTransitionOptions): Scene {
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
    this.clearOverlays();
    if (this._current) {
      try { this._current.onExit(game); }
      finally { this._current.clearClocks(); this._current.deactivateVisualBehaviors(); }
    }
    this._current = next;
    this.layers = [{ scene: next, running: true }];
    this._activeGame = game;
    this._current.onEnter(game);
    if (this._current === next) next.activateVisualBehaviors();
    this._logger.info(`Switched to Scene '${id}'.`);
    return next;
  }

  /** Updates the currently active scene and any active transition. */
  update(game: Game, timeDelta: number) {
    if (game.IsLoading) return;
    this.advanceTransition(timeDelta);
    this.forRunning(scene => {
      if (game.IsLoading) return;
      scene.Timers.update(timeDelta);
      if (!game.IsLoading) scene.Tweens.update(timeDelta);
      if (!game.IsLoading) scene.onUpdate(game, timeDelta);
    });
  }

  /** @internal Only the transition clock advances during a managed handoff. */
  advanceTransition(timeDelta:number, managed=false) {
    if (this._transition && (managed || this.layers[0]?.running !== false)) {
      const tr = this._transition;
      tr.elapsed += timeDelta;
      if (tr.phase === 'out' && tr.elapsed >= tr.halfDuration) {
        this.clearOverlays();
        const overflow = tr.elapsed - tr.halfDuration;
        if (this._current) {
          try { this._current.onExit(tr.game); }
          finally { this._current.clearClocks(); this._current.deactivateVisualBehaviors(); }
        }
        const next = this.get(tr.targetId);
        this._current = next;
        this.layers = [{ scene: next, running: true }];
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
  }

  /** @internal Fixed-step visual rules run even when a game overrides onUpdate. */
  updateVisualBehaviors(timeDelta: number): void { this.forRunning(scene => scene.tickVisualBehaviors(timeDelta)); }

  /** @internal Samples current-scene contacts after authored movement. */
  captureVisualContacts(): void { this.forRunning(scene => scene.captureVisualContacts()); }

  /** @internal Reset scene-owned work when a game ends. */
  clearClocks(): void { for (const layer of this.layers) layer.scene.clearClocks(); }

  /** @internal Game termination stops rule queues even when Scene.onExit is not called. */
  deactivateVisualBehaviors(): void { this.visit(() => this.layers.forEach(layer => layer.scene.deactivateVisualBehaviors())); }

  /** @internal A restarted game reactivates its retained current scene once. */
  activateVisualBehaviors(): void { this.visit(() => this.layers.forEach(layer => layer.scene.activateVisualBehaviors())); }

  /** Draws the currently active scene and any active transition overlay. */
  draw(game: Game, timeDelta = 0, capture = false) {
    this.visit(() => {
      for (const layer of this.drawOrder()) {
        if (layer.visible !== false && (!capture || layer.capture !== false))
          layer.scene.onDraw(game, layer.running ? timeDelta : 0);
      }
    });
    if (!this._transition) return;

    if (game.Viewport.ActiveRenderer === 'external' && !game.Viewport.Config.present2D && !game.Viewport.NativeSurface) return;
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
