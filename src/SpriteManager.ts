import { appendCacheBust } from './CacheBust';
import { GameLog } from './GameLog';

/** Options for `SpriteManager.addSource`. */
export interface SpriteSourceOptions {
  /** Override cache-bust token for this source (`false` disables manager-level cache busting). */
  cacheBust?: string | false;
  /** Query parameter name for cache busting (default `'v'`). */
  cacheBustParam?: string;
}

/** Loading lifecycle state of a registered image source. */
export type SpriteLoadState = 'idle' | 'loading' | 'ready' | 'error';

/** Registered image asset entry managed by `SpriteManager`. */
export interface SpriteSource {
  /** Image URL or relative asset path. */
  path: string;
  /** Underlying `HTMLImageElement`, or `null` in non-DOM environments. */
  image: HTMLImageElement | null;
  /** Current load state. */
  state: SpriteLoadState;
  /** Error message if `state === 'error'`. */
  error?: string;
}

/** Sub-rectangle and offset metadata for drawing a sprite from a spritesheet. */
export interface SpriteConfig {
  /** Registered source ID in `SpriteManager`. */
  source: string;
  /** Source rectangle within the spritesheet in image pixels. */
  spriteCoordinates: {
    /** Source crop X in pixels. */
    x: number;
    /** Source crop Y in pixels. */
    y: number;
    /** Source crop width in pixels. */
    width: number;
    /** Source crop height in pixels. */
    height: number;
  };
  /** Offset added to the element's logical position when drawing. */
  renderOffset: {
    /** Horizontal draw offset in logical pixels. */
    x: number;
    /** Vertical draw offset in logical pixels. */
    y: number;
  };
  /** Uniform draw scale multiplier (defaults to `1`). */
  scale?: number;
}

const DEFAULT_CONFIG: SpriteConfig = {
  source: '',
  spriteCoordinates: {
    x: 0,
    y: 0,
    width: 20,
    height: 20,
  },
  renderOffset: {
    x: 0,
    y: 0,
  },
  scale: 1,
};

/** Manages native `HTMLImageElement` loading and named `SpriteConfig` sub-rectangle definitions. */
export class SpriteManager {
  /** Registered image sources keyed by source ID. */
  sources: { [key: string]: SpriteSource };
  /** Registered sprite metadata entries keyed by sprite ID. */
  sprites: { [key: string]: SpriteConfig };
  private _revision = 0;
  /** Invalidate retained draw commands when their image or atlas entry changes. */
  get revision() { return this._revision; }
  private _logger: GameLog;
  private _loadPromises: { [key: string]: Promise<void> };
  private _cacheBustToken: string | null = null;
  private _cacheBustParam = 'v';

  /**
   * Creates an empty sprite and image source manager.
   * @param logger - Game logger instance.
   */
  /** @internal */
  aliasLoaded(from:string,id:string) {
    if (this.hasSource(id) || !this.getSource(from)) throw Error('Invalid image alias')
    this._revision++;
    this.sources[id] = this.sources[from]
    this._loadPromises[id] = Promise.resolve()
  }

  constructor(logger: GameLog) {
    this.sources = Object.create(null);
    this.sprites = Object.create(null);
    this._logger = logger;
    this._loadPromises = Object.create(null);
  }

  /**
   * Configures a default cache-busting token appended to all subsequent `addSource()` URLs
   * (e.g., `?v=1.2.0`), preventing stale CDN/browser image caches across deployments.
   * Pass `null` to disable.
   */
  setCacheBust(token: string | null, paramName = 'v') {
    this._cacheBustToken = token;
    this._cacheBustParam = paramName;
  }

  /**
   * Registers and begins loading an image source using native `HTMLImageElement`.
   * @param id - Unique source identifier.
   * @param path - Image URL or relative asset path.
   * @param options - Optional per-source cache-busting overrides.
   * @returns The created `SpriteSource` entry.
   */
  addSource(id: string, path: string, options: SpriteSourceOptions = {}): SpriteSource {
    const token = options.cacheBust === false ? null : (options.cacheBust ?? this._cacheBustToken);
    const param = options.cacheBustParam ?? this._cacheBustParam;
    const resolvedPath = appendCacheBust(path, token, param);

    if (typeof Image === 'undefined') {
      const source: SpriteSource = {
        path: resolvedPath,
        image: null,
        state: 'error',
        error: 'Image constructor is not available in this environment.',
      };
      this.sources[id] = source;
      this._loadPromises[id] = Promise.reject(new Error(source.error));
      this._logger.warn(`Sprite source '${id}' could not load: Image API unavailable.`);
      return source;
    }

    const image = new Image();
    const source: SpriteSource = {
      path: resolvedPath,
      image,
      state: 'loading',
    };
    this._revision++;
    this.sources[id] = source;

    this._loadPromises[id] = new Promise<void>((resolve, reject) => {
      image.onload = () => {
        source.state = 'ready';
        this._logger.debug(`Sprite image source '${id}' is ready.`);
        resolve();
      };
      image.onerror = () => {
        const message = `Failed to load sprite image source '${id}' from '${resolvedPath}'.`;
        source.state = 'error';
        source.error = message;
        this._logger.warn(message);
        reject(new Error(message));
      };
      image.src = resolvedPath;
      if (image.complete && image.naturalWidth > 0) {
        source.state = 'ready';
        resolve();
      }
    });

    this._logger.debug(`Added Sprite image source '${id}'.`);
    return source;
  }

  /**
   * Returns the loaded `HTMLImageElement` for `id`, or `null` if not found or not yet ready.
   * @param id - Registered source ID.
   */
  getSource(id: string): HTMLImageElement | null {
    const source = this.sources[id];
    if (!source || !source.image) {
      return null;
    }
    if (source.state === 'ready' || (source.image.complete && source.image.naturalWidth > 0)) {
      return source.image;
    }
    return null;
  }

  /** Returns whether a source ID is registered, regardless of load state. */
  hasSource(id: string): boolean {
    return Boolean(this.sources[id]);
  }

  /**
   * Returns the current loading state (`'idle' | 'loading' | 'ready' | 'error'`) for `id`.
   * @param id - Registered source ID.
   * @throws Error if `id` is not registered.
   */
  getSourceState(id: string): SpriteLoadState {
    if (!this.sources[id]) {
      throw new Error(`Sprite source ID '${id}' does not exist.`);
    }
    return this.sources[id].state;
  }

  /**
   * Awaits loading of a single source ID, or all registered sources when omitted.
   * @param id - Optional source ID to await.
   * @throws Error if `id` is provided and not registered, or if image loading fails.
   */
  async preload(id?: string): Promise<void> {
    if (id !== undefined) {
      if (!this._loadPromises[id]) {
        throw new Error(`Sprite source ID '${id}' does not exist.`);
      }
      return this._loadPromises[id];
    }
    await Promise.all(Object.values(this._loadPromises));
  }

  /**
   * Registers a reusable `SpriteConfig` (crop rectangle, offset, scale) backed by `sourceId`.
   * @param id - Unique sprite identifier.
   * @param sourceId - Registered source image ID in `sources`.
   * @param config - Crop, offset, and scale configuration.
   * @throws Error if `sourceId` is not registered.
   */
  addSprite(id: string, sourceId: string, config: SpriteConfig) {
    if (!this.sources[sourceId]) {
      throw new Error(`Sprite source ID '${sourceId}' does not exist`);
    }

    this._revision++;
    this.sprites[id] = { ...DEFAULT_CONFIG, ...config };
    this._logger.debug(`Generated new Sprite ID#'${id}'.`);
  }

  /**
   * Returns `true` if a named `SpriteConfig` is registered under `id`.
   * @param id - Sprite identifier.
   */
  hasSprite(id: string): boolean {
    return Boolean(this.sprites[id]);
  }

  /**
   * Retrieves a registered `SpriteConfig` by ID.
   * @param id - Registered sprite identifier.
   * @throws Error if `id` is not registered.
   */
  getSprite(id: string): SpriteConfig {
    if (!this.sprites[id]) {
      throw new Error(`Sprite '${id}' does not exist.`);
    }
    return this.sprites[id];
  }

  /** Removes a named sprite definition without unloading its shared source image. */
  removeSprite(id: string): boolean {
    if (!this.sprites[id]) return false;
    this._revision++;
    delete this.sprites[id];
    return true;
  }

  /**
   * Unloads a registered image source and removes any sprites referencing it.
   * @returns `true` if `sourceId` existed and was unloaded.
   */
  unload(sourceId: string): boolean {
    if (!this.sources[sourceId]) {
      return false;
    }
    this._revision++;
    delete this.sources[sourceId];
    delete this._loadPromises[sourceId];
    const spriteKeys = Object.keys(this.sprites);
    for (let i = 0; i < spriteKeys.length; i += 1) {
      const k = spriteKeys[i];
      if (this.sprites[k].source === sourceId) {
        delete this.sprites[k];
      }
    }
    this._logger.debug(`Unloaded Sprite source '${sourceId}'.`);
    return true;
  }

  /** Unloads all registered image sources and sprite definitions. */
  unloadAll() {
    this._revision++;
    this.sources = Object.create(null);
    this.sprites = Object.create(null);
    this._loadPromises = Object.create(null);
  }
}
