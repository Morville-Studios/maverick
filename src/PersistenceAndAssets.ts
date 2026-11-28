import { SoundMixer } from './SoundMixer';
import { SpriteManager } from './SpriteManager';

/** Declarative asset manifest mapping image and audio IDs to URLs/paths. */
export interface AssetManifest {
  /** Image sources keyed by ID (`{ [id]: path }`). */
  images?: Record<string, string>;
  /** Audio sources keyed by ID (`{ [id]: path }`). */
  sounds?: Record<string, string>;
}

/** Progress snapshot emitted while loading an `AssetManifest`. */
export interface AssetManifestProgress {
  /** Number of assets finished loading so far. */
  loaded: number;
  /** Total number of assets in the manifest. */
  total: number;
  /** Normalized progress in `0..1`. */
  progress: number;
}

/** Loads a declarative `AssetManifest` into `SpriteManager` and `SoundMixer` with progress callbacks. */
export class AssetManifestLoader {
  /**
   * Registers and preloads all manifest assets, invoking `onProgress` as each asset completes.
   */
  static async load(
    manifest: AssetManifest,
    sprites: SpriteManager,
    sounds: SoundMixer,
    onProgress?: (status: AssetManifestProgress) => void
  ): Promise<AssetManifestProgress> {
    const imageEntries = Object.entries(manifest.images ?? {});
    const soundEntries = Object.entries(manifest.sounds ?? {});
    const total = imageEntries.length + soundEntries.length;
    let loaded = 0;

    const report = () => {
      const status: AssetManifestProgress = {
        loaded,
        total,
        progress: total === 0 ? 1 : loaded / total,
      };
      onProgress?.(status);
      return status;
    };

    if (total === 0) {
      return report();
    }

    const tasks: Promise<void>[] = [];

    for (let i = 0; i < imageEntries.length; i += 1) {
      const [id, path] = imageEntries[i];
      sprites.addSource(id, path);
      tasks.push(
        sprites.preload(id).then(() => {
          loaded += 1;
          report();
        })
      );
    }

    for (let i = 0; i < soundEntries.length; i += 1) {
      const [id, path] = soundEntries[i];
      sounds.addSource(id, path);
      tasks.push(
        sounds.preload(id).then(() => {
          loaded += 1;
          report();
        })
      );
    }

    await Promise.all(tasks);
    return {
      loaded,
      total,
      progress: loaded / total,
    };
  }
}

/** Key-value storage backend used by `SaveManager`. */
export interface SaveStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Versioned save envelope stored by `SaveManager`. */
export interface SaveEnvelope<T = Record<string, unknown>> {
  version: number;
  savedAt: string;
  data: T;
}

/** Migration function upgrading save data from version `N` to `N + 1`. */
export type SaveMigration = (data: Record<string, any>) => Record<string, any>;

/** Versioned save-slot persistence manager with `localStorage` or in-memory fallback. */
export class SaveManager {
  private _prefix: string;
  private _schemaVersion: number;
  private _storage: SaveStorageAdapter;
  private _memoryFallback: Map<string, string> = new Map();

  /**
   * Creates a `SaveManager`.
   * @param namespace - Key prefix isolating this game's save slots (e.g. `'ekonomiya'`).
   * @param schemaVersion - Current save schema version (default `1`).
   * @param storage - Optional custom storage adapter (defaults to `window.localStorage` or in-memory map).
   */
  constructor(namespace: string, schemaVersion = 1, storage?: SaveStorageAdapter) {
    this._prefix = `${namespace}:save:`;
    this._schemaVersion = schemaVersion;
    if (storage) {
      this._storage = storage;
    } else if (typeof window !== 'undefined' && window.localStorage) {
      this._storage = window.localStorage;
    } else {
      this._storage = {
        getItem: (k) => this._memoryFallback.get(k) ?? null,
        setItem: (k, v) => {
          this._memoryFallback.set(k, v);
        },
        removeItem: (k) => {
          this._memoryFallback.delete(k);
        },
      };
    }
  }

  /** Serializes and stores `data` in `slot`. */
  save<T>(slot: string, data: T): SaveEnvelope<T> {
    const envelope: SaveEnvelope<T> = {
      version: this._schemaVersion,
      savedAt: new Date().toISOString(),
      data,
    };
    this._storage.setItem(`${this._prefix}${slot}`, JSON.stringify(envelope));
    return envelope;
  }

  /**
   * Loads and optionally migrates save data from `slot`. Returns `null` if slot is empty.
   */
  load<T = Record<string, unknown>>(
    slot: string,
    migrations: Record<number, SaveMigration> = {}
  ): SaveEnvelope<T> | null {
    const raw = this._storage.getItem(`${this._prefix}${slot}`);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as SaveEnvelope<any>;
    let version = typeof parsed.version === 'number' ? parsed.version : 0;
    let data = parsed.data;

    while (version < this._schemaVersion) {
      const migrate = migrations[version];
      if (!migrate) {
        throw new Error(`No save migration found for version ${version}.`);
      }
      data = migrate(data);
      version += 1;
    }

    if (version > this._schemaVersion) {
      throw new Error(`Unsupported save version ${version}.`);
    }

    return {
      version: this._schemaVersion,
      savedAt: parsed.savedAt,
      data: data as T,
    };
  }

  /** Deletes a save slot. */
  delete(slot: string) {
    this._storage.removeItem(`${this._prefix}${slot}`);
  }
}
