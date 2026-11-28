import { Game } from './Game';
import { GameElement, GameElementConfig } from './GameElement';
import { GameElementManager } from './GameElementManager';
import { GameLog } from './GameLog';

/** Factory function invoked by `PrefabRegistry` to instantiate a typed `GameElement`. */
export type ElementFactory = (
  logger: GameLog,
  config: GameElementConfig,
  state?: Record<string, any>
) => GameElement;

/** Registry of reusable entity/prefab factories keyed by `type`. */
export class PrefabRegistry {
  private _factories: { [type: string]: ElementFactory } = {};

  /**
   * Registers a prefab factory under `type`.
   * @param type - Unique prefab type key.
   * @param factory - Factory function creating a `GameElement`.
   * @throws Error if `type` is already registered.
   */
  register(type: string, factory: ElementFactory) {
    if (this._factories[type]) {
      throw new Error(`Prefab '${type}' is already registered.`);
    }
    this._factories[type] = factory;
  }

  /** Returns `true` if a prefab factory is registered for `type`. */
  has(type: string): boolean {
    return Boolean(this._factories[type]);
  }

  /**
   * Instantiates a `GameElement` from a registered prefab `type`.
   * @param type - Registered prefab type key.
   * @param logger - Game logger instance.
   * @param config - Element configuration.
   * @param state - Initial element state.
   * @throws Error if `type` is not registered.
   */
  create(
    type: string,
    logger: GameLog,
    config: GameElementConfig,
    state: Record<string, any> = {}
  ): GameElement {
    const factory = this._factories[type];
    if (!factory) {
      throw new Error(`Prefab '${type}' is not registered.`);
    }
    return factory(logger, { ...config, type }, state);
  }
}

/** Configuration options for constructing a `Scene`. */
export interface SceneConfig {
  /** Unique scene identifier used by `SceneManager`. */
  id: string;
  /** When true, `Scene.onDraw` uses `redrawSorted` (`zIndex` then `pos.y`) for 2.5D depth. */
  depthSort?: boolean;
  /** Optional scene-level metadata preserved across serialization. */
  metadata?: Record<string, unknown>;
}

/** Represents an isolated game scene/level with its own element registry and lifecycle. */
export class Scene {
  private _config: SceneConfig;
  private _elements: GameElementManager;
  private _logger: GameLog;

  /**
   * Creates a scene with its own `GameElementManager`.
   * @param logger - Game logger instance.
   * @param config - Scene identifier, `depthSort` option, and metadata.
   */
  constructor(logger: GameLog, config: SceneConfig) {
    this._logger = logger;
    this._config = { depthSort: false, ...config };
    this._elements = new GameElementManager(logger);
  }

  /** Unique scene identifier. */
  get Id(): string {
    return this._config.id;
  }

  /** Scene configuration. */
  get Config(): SceneConfig {
    return this._config;
  }

  /** Scene-local `GameElementManager`. */
  get Elements(): GameElementManager {
    return this._elements;
  }

  /** Scene logger instance. */
  get Logger(): GameLog {
    return this._logger;
  }

  /** Called when `SceneManager.switchTo` activates this scene. */
  onEnter(_game: Game): void {}

  /** Called when `SceneManager.switchTo` leaves this scene. */
  onExit(_game: Game): void {}

  /** Updates all elements in this scene. */
  onUpdate(game: Game, timeDelta: number): void {
    this._elements.update(game, timeDelta);
  }

  /** Draws all elements in this scene (depth-sorted when `Config.depthSort` is true). */
  onDraw(game: Game, timeDelta: number): void {
    if (this._config.depthSort) {
      this._elements.redrawSorted(game, timeDelta);
    } else {
      this._elements.redraw(game, timeDelta);
    }
  }
}
