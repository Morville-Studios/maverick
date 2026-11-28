import { Game } from './Game';
import { GameLog } from './GameLog';
import { Scene } from './Scene';

/** Manages registered scenes and handles transitions between active scenes. */
export class SceneManager {
  private _scenes: { [id: string]: Scene } = {};
  private _current: Scene | null = null;
  private _activeGame: Game | null = null;
  private _logger: GameLog;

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
        this._current.onExit(exitGame);
      }
      this._current = null;
      this._activeGame = null;
    }
    delete this._scenes[id];
    return true;
  }

  /**
   * Transitions from `Current` (calling `onExit`) to `id` (calling `onEnter`).
   * @param id - Target scene identifier.
   * @param game - Owning `Game` instance.
   */
  switchTo(id: string, game: Game): Scene {
    const next = this.get(id);
    if (this._current) {
      this._current.onExit(game);
    }
    this._current = next;
    this._activeGame = game;
    this._current.onEnter(game);
    this._logger.info(`Switched to Scene '${id}'.`);
    return next;
  }

  /** Updates the currently active scene, if any. */
  update(game: Game, timeDelta: number) {
    this._current?.onUpdate(game, timeDelta);
  }

  /** Draws the currently active scene, if any. */
  draw(game: Game, timeDelta: number) {
    this._current?.onDraw(game, timeDelta);
  }
}
