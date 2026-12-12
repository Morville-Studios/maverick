import { GameElement, GameElementConfig } from './GameElement';
import { GameLog } from './GameLog';
import { PrefabRegistry, Scene } from './Scene';
import { occupiedFootprintCells } from './ElevatedMapGeometry';
import type { KinematicConfig } from './CollisionSystem';

/** Current schema version produced by `SceneSerializer.serialize`. */
export const SCENE_SCHEMA_VERSION = 2;

/** JSON-serializable snapshot of a single `GameElement` inside a `SerializedScene`. */
export interface SerializedElement {
  /** Unique element name within the scene. */
  name: string;
  /** Registered prefab type identifier in `PrefabRegistry`. */
  type: string;
  /** Optional parent element name. */
  parent?: string;
  /** Opt-in visual behavior IDs attached to this scene instance. */
  behaviorIds?: string[];
  /** Opt-in 2D kinematics for this visual scene instance. */
  visualPhysics?: KinematicConfig;
  /** Optional registered sprite or source ID. */
  sprite?: string;
  /** Opt-in managed sprite scale; independent of `size.scale`. */
  spriteScale?: number;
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
  /** Optional v2 placement on the scene's attached map. */
  gridPlacement?: { col: number; row: number; quarterTurns: 0 | 1 | 2 | 3 };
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
  1: (data) => ({ ...data, version: 2 }),
};

/** Serializes and deserializes `Scene` instances with versioned schema migrations. */
export class SceneSerializer {
  /**
   * Populates a newly constructed, unregistered scene from authored data.
   * Validates identity, names, prefab types and parent chains before mutation.
   * Factories must not create external effects before scene entry.
   */
  static populate(scene: Scene, raw: Record<string, any>, prefabs: PrefabRegistry): void {
    if (!raw || ![1, SCENE_SCHEMA_VERSION].includes(raw.version)) {
      throw new Error(`Scene '${scene.Id}': authored data must use SceneSerializer v1 or v${SCENE_SCHEMA_VERSION}.`);
    }
    const data = SceneSerializer.migrate(raw);
    if (data.id !== scene.Id || !Array.isArray(data.elements)) {
      throw new Error(`Scene '${scene.Id}': authored data must have matching id and elements.`);
    }
    const names = new Set(scene.Elements.All.map(element => element.Config.name));
    const parents = new Map<string, string | undefined>();
    for (const element of scene.Elements.All) parents.set(element.Config.name, element.Config.parent);
    for (const item of data.elements) {
      if (!item || typeof item.name !== 'string' || !item.name || typeof item.type !== 'string' || !item.type) {
        throw new Error(`Scene '${scene.Id}': element requires a name and prefab type.`);
      }
      if (names.has(item.name)) throw new Error(`Scene '${scene.Id}': duplicate element '${item.name}'.`);
      if (!prefabs.has(item.type)) throw new Error(`Scene '${scene.Id}': prefab '${item.type}' is not registered for '${item.name}'.`);
      if (item.behaviorIds !== undefined && (!Array.isArray(item.behaviorIds) ||
          item.behaviorIds.some((id: unknown) => typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id)) ||
          new Set(item.behaviorIds).size !== item.behaviorIds.length)) {
        throw new Error(`Scene '${scene.Id}': invalid behavior IDs for '${item.name}'.`);
      }
      if (item.visualPhysics !== undefined && (!item.visualPhysics || typeof item.visualPhysics !== 'object' || Array.isArray(item.visualPhysics) ||
          Object.entries(item.visualPhysics).some(([key, value]) => !['vx', 'vy', 'gravityX', 'gravityY', 'frictionX', 'frictionY', 'bounce', 'maxSpeedX', 'maxSpeedY', 'solidMask'].includes(key) ||
            typeof value !== 'number' || !Number.isFinite(value)) ||
          (['frictionX', 'frictionY', 'maxSpeedX', 'maxSpeedY'] as const).some(key => item.visualPhysics?.[key] !== undefined && item.visualPhysics[key]! < 0) ||
          (item.visualPhysics.bounce !== undefined && (item.visualPhysics.bounce < 0 || item.visualPhysics.bounce > 1)) ||
          (item.visualPhysics.solidMask !== undefined && (!Number.isSafeInteger(item.visualPhysics.solidMask) || item.visualPhysics.solidMask < 0 || item.visualPhysics.solidMask > 0xffffffff)))) {
        throw new Error(`Scene '${scene.Id}': invalid visual physics for '${item.name}'.`);
      }
      if (!item.pos || !Number.isFinite(item.pos.x) || !Number.isFinite(item.pos.y) ||
          !item.size || !Number.isFinite(item.size.width) || !Number.isFinite(item.size.height) || !Number.isFinite(item.size.scale)) {
        throw new Error(`Scene '${scene.Id}': invalid transform for '${item.name}'.`);
      }
      if (item.spriteScale !== undefined && (!Number.isFinite(item.spriteScale) || item.spriteScale <= 0)) {
        throw new Error(`Scene '${scene.Id}': invalid sprite scale for '${item.name}'.`);
      }
      if (item.gridPlacement !== undefined) {
        const placement = item.gridPlacement;
        const definition = scene.getObjectDefinition(item.type);
        if (!scene.Map || !Number.isSafeInteger(placement?.col) || !Number.isSafeInteger(placement?.row) ||
            ![0, 1, 2, 3].includes(placement?.quarterTurns) || placement.col < 0 || placement.row < 0 ||
            placement.col >= scene.Map.Columns || placement.row >= scene.Map.Rows || (item.rotation ?? 0) !== 0 || !definition) {
          throw new Error(`Scene '${scene.Id}': invalid grid placement for '${item.name}'.`);
        }
        const cells = occupiedFootprintCells(placement, definition.footprint, placement.quarterTurns);
        if (cells.some(cell => cell.col < 0 || cell.row < 0 || cell.col >= scene.Map!.Columns || cell.row >= scene.Map!.Rows)) {
          throw new Error(`Scene '${scene.Id}': footprint for '${item.name}' extends outside the map.`);
        }
      }
      names.add(item.name);
      parents.set(item.name, item.parent);
    }
    for (const name of Array.from(names)) {
      const seen = new Set<string>();
      let current: string | undefined = name;
      while (current) {
        if (!names.has(current)) throw new Error(`Scene '${scene.Id}': missing parent '${current}' for '${name}'.`);
        if (seen.has(current)) throw new Error(`Scene '${scene.Id}': cyclic parent chain at '${current}'.`);
        seen.add(current);
        current = parents.get(current);
      }
    }
    const created = data.elements.map(item => prefabs.create(item.type, scene.Logger, {
      name: item.name,
      type: item.type,
      parent: item.parent,
      behaviorIds: item.behaviorIds ? [...item.behaviorIds] : undefined,
      visualPhysics: item.visualPhysics ? { ...item.visualPhysics } : undefined,
      sprite: item.sprite,
      spriteScale: item.spriteScale,
      pos: item.gridPlacement ? scene.Map!.groundAnchor(item.gridPlacement.col, item.gridPlacement.row) : { ...item.pos },
      gridPlacement: item.gridPlacement ? { ...item.gridPlacement } : undefined,
      size: { ...item.size },
      rotation: item.rotation,
      flipX: item.flipX,
      flipY: item.flipY,
      alpha: item.alpha,
      zIndex: item.zIndex,
    }, item.state ?? {}));
    created.forEach((element, index) => {
      const item = data.elements[index];
      if (!(element instanceof GameElement) || element.Config.name !== item.name || element.Config.type !== item.type || element.Config.parent !== item.parent) {
        throw new Error(`Scene '${scene.Id}': prefab '${item.type}' returned an incompatible element for '${item.name}'.`);
      }
    });
    const added: string[] = [];
    try {
      for (const element of created) {
        scene.Elements.add(element);
        added.push(element.Config.name);
      }
      scene.Config.depthSort = data.depthSort ?? scene.Config.depthSort;
      scene.Config.metadata = data.metadata ?? scene.Config.metadata;
    } catch (error) {
      for (const name of added.reverse()) scene.Elements.remove(name);
      throw error;
    }
  }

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
        ...(el.Config.behaviorIds?.length ? { behaviorIds: [...el.Config.behaviorIds] } : {}),
        ...(el.Config.visualPhysics ? { visualPhysics: { ...el.Config.visualPhysics } } : {}),
        ...(el.Config.sprite ? { sprite: el.Config.sprite } : {}),
        ...(el.Config.spriteScale !== undefined && el.Config.spriteScale !== 1 ? { spriteScale: el.Config.spriteScale } : {}),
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
        ...(el.Config.gridPlacement ? { gridPlacement: { ...el.Config.gridPlacement } } : {}),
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
        spriteScale: item.spriteScale,
        pos: item.gridPlacement && scene.Map ? scene.Map.groundAnchor(item.gridPlacement.col, item.gridPlacement.row) : { x: item.pos.x, y: item.pos.y },
        gridPlacement: item.gridPlacement ? { ...item.gridPlacement } : undefined,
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
