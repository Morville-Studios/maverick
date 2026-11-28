import { GameElementConfig } from './GameElement';
import { GameLog } from './GameLog';
import { PrefabRegistry, Scene } from './Scene';

/** Current schema version produced by `SceneSerializer.serialize`. */
export const SCENE_SCHEMA_VERSION = 1;

/** JSON-serializable snapshot of a single `GameElement` inside a `SerializedScene`. */
export interface SerializedElement {
  /** Unique element name within the scene. */
  name: string;
  /** Registered prefab type identifier in `PrefabRegistry`. */
  type: string;
  /** Optional parent element name. */
  parent?: string;
  /** Optional registered sprite or source ID. */
  sprite?: string;
  /** Logical position in pixels. */
  pos: { x: number; y: number };
  /** Logical dimensions and scale. */
  size: { width: number; height: number; scale: number };
  /** Clockwise rotation in radians. */
  rotation?: number;
  /** Horizontal sprite flip. */
  flipX?: boolean;
  /** Vertical sprite flip. */
  flipY?: boolean;
  /** Opacity in `0..1`. */
  alpha?: number;
  /** Explicit draw layer order. */
  zIndex: number;
  /** Serializable per-element state dictionary. */
  state?: Record<string, unknown>;
}

/** Versioned JSON-serializable representation of a `Scene`. */
export interface SerializedScene {
  /** Schema version number (`SCENE_SCHEMA_VERSION`). */
  version: number;
  /** Unique scene identifier. */
  id: string;
  /** Whether the scene draws elements sorted by `zIndex` and `pos.y`. */
  depthSort?: boolean;
  /** Arbitrary scene-level metadata. */
  metadata?: Record<string, unknown>;
  /** Ordered list of serialized elements belonging to the scene. */
  elements: SerializedElement[];
}

/** Function transforming a serialized scene payload from version `N` to `N + 1`. */
export type SceneMigration = (data: Record<string, any>) => Record<string, any>;

const DEFAULT_MIGRATIONS: Record<number, SceneMigration> = {
  0: (data) => ({
    version: 1,
    id: data.id ?? 'untitled',
    depthSort: Boolean(data.depthSort),
    metadata: data.metadata,
    elements: Array.isArray(data.elements)
      ? data.elements.map((el: any) => ({
          name: el.name ?? 'Unnamed Element',
          type: el.type ?? 'default',
          parent: el.parent,
          sprite: el.sprite,
          pos: { x: el.pos?.x ?? 0, y: el.pos?.y ?? 0 },
          size: {
            width: el.size?.width ?? 10,
            height: el.size?.height ?? 10,
            scale: el.size?.scale ?? 1,
          },
          zIndex: el.zIndex ?? 0,
          state: el.state ?? {},
        }))
      : [],
  }),
};

/** Serializes and deserializes `Scene` instances with versioned schema migrations. */
export class SceneSerializer {
  /**
   * Exports a `Scene` and its elements into a `SerializedScene` JSON payload.
   * @param scene - Scene instance to serialize.
   */
  static serialize(scene: Scene): SerializedScene {
    return {
      version: SCENE_SCHEMA_VERSION,
      id: scene.Id,
      depthSort: Boolean(scene.Config.depthSort),
      ...(scene.Config.metadata ? { metadata: scene.Config.metadata } : {}),
      elements: scene.Elements.All.map((el) => ({
        name: el.Config.name,
        type: el.Config.type ?? 'default',
        ...(el.Config.parent ? { parent: el.Config.parent } : {}),
        ...(el.Config.sprite ? { sprite: el.Config.sprite } : {}),
        pos: { x: el.Config.pos?.x ?? 0, y: el.Config.pos?.y ?? 0 },
        size: {
          width: el.Config.size?.width ?? 10,
          height: el.Config.size?.height ?? 10,
          scale: el.Config.size?.scale ?? 1,
        },
        ...(el.Config.rotation !== undefined && el.Config.rotation !== 0 ? { rotation: el.Config.rotation } : {}),
        ...(el.Config.flipX ? { flipX: true } : {}),
        ...(el.Config.flipY ? { flipY: true } : {}),
        ...(el.Config.alpha !== undefined && el.Config.alpha !== 1 ? { alpha: el.Config.alpha } : {}),
        zIndex: el.Config.zIndex ?? 0,
        state: { ...el.State },
      })),
    };
  }

  /**
   * Upgrades an older serialized scene payload to `SCENE_SCHEMA_VERSION`.
   * @param raw - Raw parsed JSON object.
   * @param customMigrations - Optional extra migration handlers keyed by source version.
   * @throws Error if a required migration step is missing or version exceeds `SCENE_SCHEMA_VERSION`.
   */
  static migrate(
    raw: Record<string, any>,
    customMigrations: Record<number, SceneMigration> = {}
  ): SerializedScene {
    const migrations = { ...DEFAULT_MIGRATIONS, ...customMigrations };
    let data = { ...raw };
    let version = typeof data.version === 'number' ? data.version : 0;

    while (version < SCENE_SCHEMA_VERSION) {
      const step = migrations[version];
      if (!step) {
        throw new Error(`No scene migration found for version ${version}.`);
      }
      data = step(data);
      version = typeof data.version === 'number' ? data.version : version + 1;
    }

    if (version > SCENE_SCHEMA_VERSION) {
      throw new Error(`Unsupported scene schema version ${version}.`);
    }

    return data as SerializedScene;
  }

  /**
   * Migrates and reconstructs a live `Scene` from raw JSON using `prefabs`.
   * @param raw - Raw parsed scene JSON object.
   * @param logger - Game logger instance.
   * @param prefabs - Registry mapping element `type` strings to factories.
   * @param customMigrations - Optional extra migration handlers keyed by source version.
   */
  static deserialize(
    raw: Record<string, any>,
    logger: GameLog,
    prefabs: PrefabRegistry,
    customMigrations: Record<number, SceneMigration> = {}
  ): Scene {
    const migrated = SceneSerializer.migrate(raw, customMigrations);
    const scene = new Scene(logger, {
      id: migrated.id,
      depthSort: migrated.depthSort,
      metadata: migrated.metadata,
    });

    for (const item of migrated.elements) {
      const config: GameElementConfig = {
        name: item.name,
        type: item.type,
        parent: item.parent,
        sprite: item.sprite,
        pos: { x: item.pos.x, y: item.pos.y },
        size: { width: item.size.width, height: item.size.height, scale: item.size.scale },
        ...(item.rotation !== undefined ? { rotation: item.rotation } : {}),
        ...(item.flipX !== undefined ? { flipX: item.flipX } : {}),
        ...(item.flipY !== undefined ? { flipY: item.flipY } : {}),
        ...(item.alpha !== undefined ? { alpha: item.alpha } : {}),
        zIndex: item.zIndex,
      };
      const el = prefabs.create(item.type, logger, config, item.state ?? {});
      scene.Elements.add(el);
    }

    return scene;
  }
}
