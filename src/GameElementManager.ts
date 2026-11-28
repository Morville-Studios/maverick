import { Game } from './Game';
import { GameElement } from './GameElement';
import { GameLog } from './GameLog';

/** Manages named `GameElement` instances with insertion-order updates and optional depth-sorted drawing. */
export class GameElementManager {
  private _elements: { [key: string]: GameElement };
  private _elementIndex: GameElement[];
  private _logger: GameLog;

  /**
   * Creates an empty element registry.
   * @param logger - Game logger instance.
   */
  constructor(logger: GameLog) {
    this._elements = {};
    this._elementIndex = [];
    this._logger = logger;
  }

  /**
   * Registers a `GameElement` by its `Config.name`.
   * @param e - Element instance to add.
   * @throws Error if an element with the same name is already registered.
   */
  add(e: GameElement) {
    const name = e.Config.name;
    if (this._elements[name]) {
      throw new Error(`Element '${name}' already exists`);
    }
    this._elements[name] = e;
    this._elementIndex.push(e);
    this._logger.debug(`Added GameElement '${name}' to manager.`);
  }

  /**
   * Returns `true` if an element with `name` is registered.
   * @param name - Element name to check.
   */
  has(name: string): boolean {
    return Boolean(this._elements[name]);
  }

  /**
   * Retrieves a registered element by name.
   * @param name - Element name to look up.
   * @throws Error if `name` is not found.
   */
  get(name: string): GameElement {
    if (!this._elements[name]) {
      throw new Error(`Element ${name} not found`);
    }
    return this._elements[name];
  }

  /**
   * Removes a registered element by name.
   * @param name - Element name to remove.
   * @returns `true` if removed, `false` if not present.
   */
  remove(name: string): boolean {
    const existing = this._elements[name];
    if (!existing) {
      return false;
    }
    delete this._elements[name];
    this._elementIndex = this._elementIndex.filter((el) => el !== existing);
    this._logger.debug(`Removed GameElement '${name}' from manager.`);
    return true;
  }

  /** Removes all registered elements. */
  clear() {
    this._elements = {};
    this._elementIndex = [];
    this._logger.debug('Cleared all GameElements from manager.');
  }

  /** Read-only view of registered elements in insertion order. */
  get All(): readonly GameElement[] {
    return this._elementIndex;
  }

  /**
   * Invokes `onUpdate(game, timeDelta)` on every registered element in insertion order.
   * @param game - Owning `Game` instance.
   * @param timeDelta - Simulation step duration in seconds.
   */
  update(game: Game, timeDelta: number) {
    for (let i = 0; i < this._elementIndex.length; i += 1) {
      if (this._elementIndex[i].onUpdate && typeof this._elementIndex[i].onUpdate === 'function') {
        this._elementIndex[i].onUpdate(game, timeDelta);
      }
    }
  }

  /**
   * Invokes `onDraw(game, timeDelta)` on every registered element in insertion order.
   * @param game - Owning `Game` instance.
   * @param timeDelta - Frame delta duration in seconds.
   */
  redraw(game: Game, timeDelta: number) {
    for (let i = 0; i < this._elementIndex.length; i += 1) {
      if (this._elementIndex[i].onDraw && typeof this._elementIndex[i].onDraw === 'function') {
        this._elementIndex[i].onDraw(game, timeDelta);
      }
    }
  }

  /**
   * Draws elements sorted by `zIndex` ascending, then `pos.y` ascending (for 2.5D/isometric depth).
   * @param game - Owning `Game` instance.
   * @param timeDelta - Frame delta duration in seconds.
   */
  redrawSorted(game: Game, timeDelta: number) {
    const sorted = [...this._elementIndex].sort((a, b) => {
      const zDiff = (a.Config.zIndex ?? 0) - (b.Config.zIndex ?? 0);
      if (zDiff !== 0) return zDiff;
      return (a.Config.pos?.y ?? 0) - (b.Config.pos?.y ?? 0);
    });
    for (let i = 0; i < sorted.length; i += 1) {
      if (sorted[i].onDraw && typeof sorted[i].onDraw === 'function') {
        sorted[i].onDraw(game, timeDelta);
      }
    }
  }
}
