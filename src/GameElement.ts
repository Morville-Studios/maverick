import { CollisionSets } from './CollisionSets';
import { Game } from './Game';
import { GameLog } from './GameLog';
import type { KinematicConfig } from './CollisionSystem';

/** Configuration options for constructing a `GameElement`. */
export interface GameElementConfig {
  /** Unique element name within its `GameElementManager` / `Scene`. */
  name: string;
  /** Optional prefab type identifier used by `PrefabRegistry` and `SceneSerializer`. */
  type?: string;
  /** Optional parent element name for logical grouping/hierarchy. */
  parent?: string;
  /** Visual behavior program IDs attached to this authored scene instance. */
  behaviorIds?: string[];
  /** Opt-in 2D kinematics for a Maverick-owned visual object in a managed scene. */
  visualPhysics?: KinematicConfig;
  /** Registered sprite ID or source ID drawn by `GameViewport.drawElement`. */
  sprite?: string;
  /** Opt-in multiplier for managed frame sprite drawing and authored regions (default `1`). */
  spriteScale?: number;
  /** Optional collision set; a new empty `CollisionSets` is created if omitted. */
  collisions?: CollisionSets;
  /** Reserved animation metadata. */
  animations?: any;
  /** Logical world/canvas position in pixels (defaults to `{ x: 0, y: 0 }`). */
  pos?: { x: number; y: number };
  /** Logical element dimensions and scale (defaults to `10x10`, scale `1`). */
  size?: { width: number; height: number; scale: number };
  /** Explicit draw layer order used by `redrawSorted` before Y-sorting (defaults to `0`). */
  zIndex?: number;
  /** Draw rotation in radians around the element's position (defaults to `0`). */
  rotation?: number;
  /** Flip sprite horizontally when true (defaults to `false`). */
  flipX?: boolean;
  /** Flip sprite vertically when true (defaults to `false`). */
  flipY?: boolean;
  /** Draw opacity multiplier in `0..1` (defaults to `1`). */
  alpha?: number;
  /** Authored map-cell placement; pixels in `pos` are resolved from the attached map. */
  gridPlacement?: { col: number; row: number; quarterTurns: 0 | 1 | 2 | 3 };
}

const DEFAULT_CONFIG: GameElementConfig = {
  name: 'Unnamed Element',
  sprite: '',
  spriteScale: 1,
  pos: { x: 0, y: 0 },
  size: { width: 10, height: 10, scale: 1 },
  zIndex: 0,
  rotation: 0,
  flipX: false,
  flipY: false,
  alpha: 1,
};

/**
 * Creates a fresh, deep-copied `GameElementConfig` with default `pos`, `size`, and `zIndex`.
 * @param overrides - Partial configuration fields to merge.
 */
export function generateConfig(overrides: Partial<GameElementConfig> = {}): GameElementConfig {
  return {
    ...DEFAULT_CONFIG,
    ...overrides,
    pos: {
      x: overrides.pos?.x ?? DEFAULT_CONFIG.pos!.x,
      y: overrides.pos?.y ?? DEFAULT_CONFIG.pos!.y,
    },
    size: {
      width: overrides.size?.width ?? DEFAULT_CONFIG.size!.width,
      height: overrides.size?.height ?? DEFAULT_CONFIG.size!.height,
      scale: overrides.size?.scale ?? DEFAULT_CONFIG.size!.scale,
    },
  };
}

/** Base class for all updatable and drawable game entities. */
export abstract class GameElement {
  private _logger: GameLog;
  private _config: GameElementConfig;
  private state: { [key: string]: any };
  private _worldPosResolver: ((el: GameElement) => { x: number; y: number }) | null = null;
  private _flashColor = '#ffffff';
  private _flashRemaining = 0;

  /**
   * Creates a `GameElement` with isolated `pos`, `size`, `collisions`, and `state`.
   * @param logger - Game logger instance.
   * @param config - Element configuration (name, sprite, position, size, collisions, zIndex).
   * @param state - Initial per-element mutable state dictionary.
   */
  constructor(logger: GameLog, config: GameElementConfig = generateConfig(), state: { [key: string]: any } = {}) {
    this._logger = logger;
    this._config = generateConfig(config);
    this._config.collisions = config.collisions ?? new CollisionSets();
    this.state = { ...state };
    this._logger.debug(`GameElement '${this.Config.name}' initialized.`);
  }

  /** Element configuration including position, size, sprite, collisions, and hierarchy metadata. */
  get Config() { return this._config; }

  /** Sets or clears the owning manager's world-position resolver (used internally by `GameElementManager`). */
  setWorldPositionResolver(resolver: ((el: GameElement) => { x: number; y: number }) | null) {
    this._worldPosResolver = resolver;
  }

  /** Returns the element's resolved world `(x, y)` position, composing any `parent` offsets when managed. */
  getWorldPosition(): { x: number; y: number } {
    if (this._config.parent && this._worldPosResolver) {
      return this._worldPosResolver(this);
    }
    return {
      x: this._config.pos?.x ?? 0,
      y: this._config.pos?.y ?? 0,
    };
  }

  /** Mutable per-element state dictionary. */
  get State() { return this.state; }

  /** `true` while a hit-flash effect triggered by `flash()` is active. */
  get IsFlashing(): boolean { return this._flashRemaining > 0; }

  /** Active hit-flash tint color (default `'#ffffff'`). */
  get FlashColor(): string { return this._flashColor; }

  /** Triggers a brief visual hit-flash timer (useful for fighting, shooter, and action feedback). */
  flash(color = '#ffffff', durationSeconds = 0.1) {
    this._flashColor = color;
    this._flashRemaining = Math.max(0, durationSeconds);
  }

  /** Advances the active hit-flash timer by `timeDelta` seconds. */
  updateFlash(timeDelta: number) {
    if (this._flashRemaining > 0) {
      this._flashRemaining = Math.max(0, this._flashRemaining - timeDelta);
    }
  }

  /**
   * Called during simulation updates.
   * @param game - Owning `Game` instance.
   * @param timeDelta - Fixed simulation step duration in seconds.
   */
  abstract onUpdate(game: Game, timeDelta: number): void;

  /**
   * Called during rendering.
   * @param game - Owning `Game` instance.
   * @param timeDelta - Frame delta duration in seconds.
   */
  abstract onDraw(game: Game, timeDelta: number): void;
}
