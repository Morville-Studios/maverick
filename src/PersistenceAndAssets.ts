import { appendCacheBust } from './CacheBust';
import { SoundMixer } from './SoundMixer';
import { SpriteManager } from './SpriteManager';
import { Signal } from './TimersAndTweens';
import { SavePolicy, SaveSlots } from './SaveSlots';
import { migrateSave } from './SaveMigration';
export * from './SaveSession';

/** Declarative asset manifest mapping image and audio IDs to URLs/paths. */
export interface AssetManifest {
  /** Optional build/asset version token appended as `?v=<version>` to prevent stale CDN caching. */
  version?: string;
  /** Optional query parameter name for cache busting (default `'v'`). */
  cacheBustParam?: string;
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

    const sourceOptions = manifest.version
      ? { cacheBust: manifest.version, cacheBustParam: manifest.cacheBustParam }
      : undefined;

    for (let i = 0; i < imageEntries.length; i += 1) {
      const [id, path] = imageEntries[i];
      sprites.addSource(id, path, sourceOptions);
      tasks.push(
        sprites.preload(id).then(() => {
          loaded += 1;
          report();
        })
      );
    }

    for (let i = 0; i < soundEntries.length; i += 1) {
      const [id, path] = soundEntries[i];
      sounds.addSource(id, path, sourceOptions);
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
  constructor(private readonly namespace: string, schemaVersion = 1, storage?: SaveStorageAdapter) {
    this._prefix = `${namespace}:save:`;
    this._schemaVersion = schemaVersion;
    if (storage) {
      this._storage = storage;
    } else if (typeof window !== 'undefined' && 'localStorage' in window) {
      // Access can throw in restricted contexts. Surface the failure at operation time.
      this._storage = {
        getItem: key => window.localStorage.getItem(key),
        setItem: (key, value) => window.localStorage.setItem(key, value),
        removeItem: key => window.localStorage.removeItem(key),
      };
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

  /** Hand only the restricted service to gameplay and custom menus. */
  slots<T>(policy: SavePolicy<T>): SaveSlots<T> {
    return new SaveSlots(this.namespace, this._schemaVersion, this._storage, policy);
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

    return migrateSave<T>(JSON.parse(raw), this._schemaVersion, migrations);
  }

  /** Deletes a save slot. */
  delete(slot: string) {
    this._storage.removeItem(`${this._prefix}${slot}`);
  }
}

/** Remote build metadata returned by a hosted `version.json` endpoint. */
export interface VersionInfo {
  /** Deployed semantic version or build hash (e.g. `'1.4.2'` or `'20261128-a1b2c3'`). */
  version: string;
  /** Optional ISO timestamp when the build was published. */
  buildTime?: string;
  /** Optional short summary of what changed. */
  changelog?: string;
  /** Optional hint indicating the game should reload immediately. */
  forceReload?: boolean;
  /** Additional custom metadata fields. */
  [key: string]: unknown;
}

/** Result returned by `VersionChecker.check()`. */
export interface AppUpdateResult {
  /** `true` when the deployed `latestVersion` differs from `currentVersion`. */
  updateAvailable: boolean;
  /** Version string of the currently running client build. */
  currentVersion: string;
  /** Version string reported by the server/CDN endpoint. */
  latestVersion: string;
  /** Full parsed JSON payload from `versionUrl`. */
  info: VersionInfo;
}

/** Configuration for `VersionChecker`. */
export interface VersionCheckerOptions {
  /** Running build version (e.g. `'1.0.0'`). */
  currentVersion: string;
  /** URL of the static version metadata file (default `'./version.json'`). */
  versionUrl?: string;
  /** Optional polling interval in milliseconds; omit or set `0` for manual `check()` only. */
  pollIntervalMs?: number;
  /** Optional callback invoked whenever an update is detected. */
  onUpdateAvailable?: (result: AppUpdateResult) => void;
  /** Optional custom `fetch` implementation (useful for testing or custom headers). */
  fetcher?: typeof fetch;
}

/**
 * Detects newly deployed game builds on CDNs (such as Cloudflare Pages) by fetching
 * a `version.json` file with `cache: 'no-store'` and a timestamp cache-buster (`_t=...`).
 */
export class VersionChecker {
  readonly currentVersion: string;
  readonly versionUrl: string;
  readonly pollIntervalMs: number;
  /** Signal emitted whenever `check()` discovers a newer `version`. */
  readonly onUpdate: Signal<AppUpdateResult> = new Signal<AppUpdateResult>();

  private _fetcher: typeof fetch | null;
  private _onUpdateAvailable?: (result: AppUpdateResult) => void;
  private _timerId: ReturnType<typeof setInterval> | null = null;
  private _latestResult: AppUpdateResult | null = null;

  constructor(options: VersionCheckerOptions) {
    this.currentVersion = options.currentVersion;
    this.versionUrl = options.versionUrl ?? './version.json';
    this.pollIntervalMs = options.pollIntervalMs ?? 0;
    this._onUpdateAvailable = options.onUpdateAvailable;
    this._fetcher = options.fetcher ?? (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  }

  /** Most recent update check result, or `null` if `check()` has not completed yet. */
  get LatestResult(): AppUpdateResult | null {
    return this._latestResult;
  }

  /**
   * Fetches `versionUrl` bypassing browser/CDN caches and compares `info.version`
   * against `currentVersion`.
   */
  async check(): Promise<AppUpdateResult> {
    if (!this._fetcher) {
      throw new Error('fetch API is not available in this environment.');
    }

    const requestUrl = appendCacheBust(this.versionUrl, String(Date.now()), '_t');
    const response = await this._fetcher(requestUrl, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to check version from '${this.versionUrl}' (HTTP ${response.status}).`);
    }

    const info = (await response.json()) as VersionInfo;
    if (!info || typeof info.version !== 'string' || info.version.length === 0) {
      throw new Error(`Invalid version payload from '${this.versionUrl}': missing string 'version'.`);
    }

    const result: AppUpdateResult = {
      updateAvailable: info.version !== this.currentVersion,
      currentVersion: this.currentVersion,
      latestVersion: info.version,
      info,
    };

    this._latestResult = result;
    if (result.updateAvailable) {
      this._onUpdateAvailable?.(result);
      this.onUpdate.emit(result);
    }
    return result;
  }

  /** Starts periodic polling if `pollIntervalMs > 0` (no-op if already started). */
  start(runImmediately = false) {
    if (runImmediately) {
      void this.check().catch(() => {});
    }
    if (this.pollIntervalMs > 0 && this._timerId === null) {
      this._timerId = setInterval(() => {
        void this.check().catch(() => {});
      }, this.pollIntervalMs);
    }
  }

  /** Stops periodic polling. */
  stop() {
    if (this._timerId !== null) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
  }

  /** Stops polling and clears all `onUpdate` listeners. */
  dispose() {
    this.stop();
    this.onUpdate.clear();
  }

  /**
   * Clears browser Cache Storage entries (if available) and reloads the page to boot
   * the newly deployed build.
   */
  static async reloadApp(clearCacheStorage = true): Promise<void> {
    if (typeof window === 'undefined') return;
    if (clearCacheStorage && 'caches' in window && window.caches) {
      try {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((key) => window.caches.delete(key)));
      } catch {
        // Ignore Cache Storage errors in restricted contexts.
      }
    }
    window.location.reload();
  }
}
