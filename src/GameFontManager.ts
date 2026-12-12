import { GameLog } from './GameLog';

/** Canvas 2D text styling configuration managed by `GameFontManager`. */
export interface GameFontConfig {
  /** CSS font family (e.g. `'Arial'`, `'sans-serif'`). */
  family?: string;
  /** CSS font size with unit (e.g. `'14px'`). */
  size?: string;
  /** Fill color (CSS color string). */
  color?: string;
  /** CSS font-style (`'normal'`, `'italic'`, `'oblique'`). */
  style?: string;
  /** CSS font-variant (`'normal'`, `'small-caps'`). */
  variant?: string;
  /** CSS font-weight (`'normal'`, `'bold'`, `'700'`). */
  weight?: string;
  /** Optional text outline stroke width in logical pixels. */
  stroke_width?: number;
  /** Optional text outline stroke color (defaults to `'#fff'`). */
  stroke_color?: string;
}

const DEFAULT_CONFIG: GameFontConfig = {
  family: 'Arial',
  size: '10px',
  color: 'black',
  style: 'normal',
  variant: 'normal',
  weight: 'normal',
};

/** Registry of named `GameFontConfig` definitions; includes `'default'` out of the box. */
export class GameFontManager {
  private _logger: GameLog;
  private _fonts: { [key: string]: GameFontConfig };

  /**
   * Creates a font manager pre-populated with a `'default'` font config.
   * @param logger - Game logger instance.
   */
  constructor(logger: GameLog) {
    this._logger = logger;
    this._fonts = {};
    this.add('default');
  }

  /**
   * Registers a named font configuration, merging with default values.
   * @param id - Unique font identifier.
   * @param config - Partial font styling overrides.
   * @throws Error if `id` is already registered.
   */
  add(id: string, config: GameFontConfig = {}) {
    if (this._fonts[id]) {
      throw new Error(`Font '${id}' already set`);
    }
    this._fonts[id] = { ...DEFAULT_CONFIG, ...config };
    this._logger.debug(`Added font '${id}'`);
  }

  /**
   * Retrieves a registered font configuration by ID.
   * @param id - Registered font identifier.
   * @throws Error if `id` is not registered.
   */
  get(id: string): GameFontConfig {
    if (!this._fonts[id]) {
      throw new Error(`Font '${id}' not set`);
    }
    return this._fonts[id];
  }

  /** Whether a named font configuration is registered. */
  has(id: string): boolean { return Boolean(this._fonts[id]); }

  /** Removes a named configuration; the built-in `default` font is retained. */
  remove(id: string): boolean {
    if (id === 'default') return false;
    const existed = this.has(id);
    delete this._fonts[id];
    return existed;
  }
}
