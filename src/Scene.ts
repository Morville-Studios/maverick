import type { LoadingBatch, LoadingSnapshot } from './Loading';
import { TimerManager, TweenManager } from './TimersAndTweens';
import { Game } from './Game';
import { ManagedTileMap } from './ManagedTileMap';
import { GameElement, GameElementConfig } from './GameElement';
import { GameElementManager } from './GameElementManager';
import { GameLog } from './GameLog';
import { FootprintCell, occupiedFootprintCells } from './ElevatedMapGeometry';
import { Camera2D } from './Camera2D';
import { VisualBehaviorRunner } from './VisualBehavior';
import { CollisionSystem, KinematicBody, type KinematicConfig } from './CollisionSystem';
import { ManagedVisualElement } from './ManagedVisualElement';

/** Managed grid occupancy remains separate from physics and terrain collision. */
export interface ManagedObjectDefinition {
  schemaVersion: 1;
  id: string;
  footprint: FootprintCell[];
  visualHeight?: number;
}

/** Factory function invoked by `PrefabRegistry` to instantiate a typed `GameElement`. */
export type ElementFactory = (
  logger: GameLog,
  config: GameElementConfig,
  state?: Record<string, any>
) => GameElement;

/** Registry of reusable entity/prefab factories keyed by `type`. */
export class PrefabRegistry {
  private _factories: { [type: string]: ElementFactory } = Object.create(null);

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
  onPreload?(batch: LoadingBatch): void;
  private loadingState?: LoadingSnapshot;
  get Loading() { return this.loadingState; }
  /** @internal */
  setLoading(state: LoadingSnapshot) { this.loadingState = state; }
  /** Local clocks advance only while this layer runs. */
  readonly Timers = new TimerManager();
  readonly Tweens = new TweenManager();

  /** @internal Release callbacks when leaving this scene. */
  clearClocks(): void {
    this.Timers.clear();
    this.Tweens.clear();
  }

  private _config: SceneConfig;
  private _elements: GameElementManager;
  private _logger: GameLog;
  private _map: ManagedTileMap | null = null;
  private _camera: Camera2D | null = null;
  private readonly _objectDefinitions = new Map<string, ManagedObjectDefinition>();
  private readonly _visualBehaviors = new Map<string, VisualBehaviorRunner>();
  private readonly _objectVisualBehaviors = new Map<string, Map<string, { element: GameElement; runner: VisualBehaviorRunner }>>();
  private readonly _visualPhysics = new Map<string, { element: ManagedVisualElement; body: KinematicBody; onFloor: boolean }>();
  private readonly _visualCollision = new CollisionSystem();
  private _visualBehaviorsActive = false;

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

  /** Attaches a visual rule runner to this scene without changing scripted scene hooks. */
  addVisualBehavior(runner: VisualBehaviorRunner): void {
    if (this._visualBehaviors.has(runner.Id) || runner.IsDisposed) throw new Error(`Invalid or duplicate visual behavior '${runner.Id}' in scene '${this.Id}'.`);
    this._visualBehaviors.set(runner.Id, runner);
    if (this._visualBehaviorsActive) runner.enter();
  }

  /** Returns an attached rule runner, or undefined when the scene has no such behavior. */
  getVisualBehavior(id: string): VisualBehaviorRunner | undefined { return this._visualBehaviors.get(id); }

  /** Queues a named cue for scene rules and, when supplied, rules attached to one exact object. */
  emitVisualSignal(signal: string, ownerObject?: string): void {
    if (!this._visualBehaviorsActive) return;
    for (const runner of Array.from(this._visualBehaviors.values())) runner.emit(signal);
    if (!ownerObject) return;
    this.pruneObjectVisualBehaviors();
    for (const { runner } of Array.from(this._objectVisualBehaviors.get(ownerObject)?.values() ?? [])) runner.emit(signal);
  }

  /** Attaches a rule program to the exact named object instance currently in this scene. */
  addObjectVisualBehavior(name: string, runner: VisualBehaviorRunner): void {
    const element = this._elements.get(name);
    const owned = this._objectVisualBehaviors.get(name) ?? new Map();
    if (owned.has(runner.Id) || runner.IsDisposed) throw new Error(`Invalid or duplicate visual behavior '${runner.Id}' on '${name}'.`);
    owned.set(runner.Id, { element, runner });
    this._objectVisualBehaviors.set(name, owned);
    if (this._visualBehaviorsActive) runner.enter();
  }

  /** Returns the active program attached to one object instance. */
  getObjectVisualBehavior(name: string, id: string): VisualBehaviorRunner | undefined {
    this.pruneObjectVisualBehaviors();
    return this._objectVisualBehaviors.get(name)?.get(id)?.runner;
  }

  /** Enables opt-in 2D kinematics for one exact Maverick-owned visual object. */
  addVisualPhysics(name: string, config: KinematicConfig): void {
    const element = this._elements.get(name);
    if (!(element instanceof ManagedVisualElement) || this._visualPhysics.has(name) || !config ||
        Object.entries(config).some(([key, value]) => !['vx', 'vy', 'gravityX', 'gravityY', 'frictionX', 'frictionY', 'bounce', 'maxSpeedX', 'maxSpeedY', 'solidMask'].includes(key) || typeof value !== 'number' || !Number.isFinite(value)) ||
        (['frictionX', 'frictionY', 'maxSpeedX', 'maxSpeedY'] as const).some(key => config[key] !== undefined && config[key]! < 0) ||
        (config.bounce !== undefined && (config.bounce < 0 || config.bounce > 1)) ||
        (config.solidMask !== undefined && (!Number.isSafeInteger(config.solidMask) || config.solidMask < 0 || config.solidMask > 0xffffffff))) throw new Error(`Scene '${this.Id}': invalid visual physics owner '${name}'.`);
    this._visualPhysics.set(name, { element, body: new KinematicBody(config), onFloor: false });
  }

  /** Sets selected velocity axes in logical pixels per second. */
  setVisualVelocity(name: string, vx?: number, vy?: number): void {
    this.pruneVisualPhysics();
    const body = this._visualPhysics.get(name)?.body;
    if (!body || (vx === undefined && vy === undefined) || (vx !== undefined && !Number.isFinite(vx)) || (vy !== undefined && !Number.isFinite(vy))) throw new Error(`Scene '${this.Id}': unavailable visual body '${name}'.`);
    if (vx !== undefined) body.vx = vx;
    if (vy !== undefined) body.vy = vy;
  }

  /** Applies an upward jump only after a prior fixed step reported a floor contact. */
  jumpVisualObject(name: string, speed: number): boolean {
    this.pruneVisualPhysics();
    const binding = this._visualPhysics.get(name);
    if (!binding || !Number.isFinite(speed) || speed <= 0) throw new Error(`Scene '${this.Id}': unavailable jump body '${name}'.`);
    if (!binding.onFloor) return false;
    binding.body.vy = -speed;
    binding.onFloor = false;
    return true;
  }

  /** Read-only motion snapshot for code-owned rules and the Play inspector. */
  getVisualPhysics(name: string): { vx: number; vy: number; onFloor: boolean } | undefined {
    this.pruneVisualPhysics();
    const binding = this._visualPhysics.get(name);
    return binding ? { vx: binding.body.vx, vy: binding.body.vy, onFloor: binding.onFloor } : undefined;
  }

  private pruneVisualPhysics(): void {
    for (const [name, binding] of Array.from(this._visualPhysics)) if (!this._elements.has(name) || this._elements.get(name) !== binding.element) this._visualPhysics.delete(name);
  }

  private pruneObjectVisualBehaviors(): void {
    for (const [name, owned] of Array.from(this._objectVisualBehaviors)) {
      const current = this._elements.has(name) ? this._elements.get(name) : null;
      for (const [id, binding] of Array.from(owned)) if (current !== binding.element) {
        binding.runner.dispose();
        owned.delete(id);
      }
      if (!owned.size) this._objectVisualBehaviors.delete(name);
    }
  }

  /** @internal Called at the actual scene activation point by SceneManager. */
  activateVisualBehaviors(): void {
    if (this._visualBehaviorsActive) return;
    this._visualBehaviorsActive = true;
    for (const runner of Array.from(this._visualBehaviors.values())) runner.enter();
    this.pruneObjectVisualBehaviors();
    for (const owned of Array.from(this._objectVisualBehaviors.values())) for (const { runner } of Array.from(owned.values())) runner.enter();
  }

  /** @internal Called on scene exit, game termination, and preview stop. */
  deactivateVisualBehaviors(): void {
    this._visualBehaviorsActive = false;
    for (const runner of Array.from(this._visualBehaviors.values())) runner.leave();
    for (const owned of Array.from(this._objectVisualBehaviors.values())) for (const { runner } of Array.from(owned.values())) runner.leave();
  }

  /** @internal Runs inside Game.step, before authored onUpdate hooks. */
  tickVisualBehaviors(deltaSeconds: number): void {
    if (!this._visualBehaviorsActive) return;
    this.pruneObjectVisualBehaviors();
    for (const runner of Array.from(this._visualBehaviors.values())) {
      if (!this._visualBehaviorsActive) break;
      runner.tick(deltaSeconds);
    }
    for (const owned of Array.from(this._objectVisualBehaviors.values())) for (const { runner } of Array.from(owned.values())) {
      if (!this._visualBehaviorsActive) return;
      runner.tick(deltaSeconds);
    }
  }

  /** @internal Captures post-movement frame contacts for delivery on the next fixed step. */
  captureVisualContacts(): void {
    if (!this._visualBehaviorsActive) return;
    this.pruneObjectVisualBehaviors();
    for (const runner of Array.from(this._visualBehaviors.values())) {
      if (!this._visualBehaviorsActive) break;
      runner.captureContacts();
    }
    for (const owned of Array.from(this._objectVisualBehaviors.values())) for (const { runner } of Array.from(owned.values())) {
      if (!this._visualBehaviorsActive) return;
      runner.captureContacts();
    }
  }

  /** @internal Disposes runners when the scene registration is removed. */
  disposeVisualBehaviors(): void {
    this.deactivateVisualBehaviors();
    for (const runner of Array.from(this._visualBehaviors.values())) runner.dispose();
    this._visualBehaviors.clear();
    for (const owned of Array.from(this._objectVisualBehaviors.values())) for (const { runner } of Array.from(owned.values())) runner.dispose();
    this._objectVisualBehaviors.clear();
    this._visualPhysics.clear();
  }

  /** Scene-owned managed ground map, if attached by game code or generated registration. */
  get Map(): ManagedTileMap | null { return this._map; }

  /** Attaches a map before scene registration; replacing one releases its cached canvases. */
  setMap(map: ManagedTileMap | null): void {
    if (this._map && this._map !== map) this._map.dispose();
    this._map = map;
  }

  /** Optional world camera for map and actor drawing in this scene. */
  get Camera(): Camera2D | null { return this._camera; }
  setCamera(camera: Camera2D | null): void { this._camera = camera; }

  /** Picks a raised top or exposed face after converting logical screen pixels to world pixels. */
  pickMapSurface(screenX: number, screenY: number): ReturnType<ManagedTileMap['pickSurface']> {
    if (!this._map) return null;
    const world = this._camera?.screenToWorld({ x: screenX, y: screenY }) ?? { x: screenX, y: screenY };
    return this._map.pickSurface(world.x, world.y);
  }

  registerObjectDefinition(definition: ManagedObjectDefinition): void {
    if (definition.schemaVersion !== 1 || this._objectDefinitions.has(definition.id) || !definition.footprint.length) {
      throw new Error(`Invalid or duplicate managed object definition '${definition.id}'.`);
    }
    this._objectDefinitions.set(definition.id, { ...definition, footprint: definition.footprint.map(cell => ({ ...cell })) });
  }

  getObjectDefinition(id: string): ManagedObjectDefinition | undefined { return this._objectDefinitions.get(id); }

  /** Current grid occupants, including cutout and interaction-only cells. */
  occupantsAt(col: number, row: number): Array<{ name: string; solid: boolean; interaction: boolean }> {
    const occupants: Array<{ name: string; solid: boolean; interaction: boolean }> = [];
    for (const element of this._elements.All) {
      const placement = element.Config.gridPlacement;
      const definition = this._objectDefinitions.get(element.Config.type ?? '');
      if (!placement || !definition) continue;
      for (const cell of occupiedFootprintCells(placement, definition.footprint, placement.quarterTurns)) {
        if (cell.col === col && cell.row === row) occupants.push({ name: element.Config.name, solid: cell.solid, interaction: cell.interaction });
      }
    }
    return occupants;
  }

  /** Terrain plus explicit solid footprint cells. Physics boxes remain independent. */
  isCellTraversable(col: number, row: number, excludeElementName?: string): boolean {
    return !!this._map?.isWalkable(col, row) && !this.occupantsAt(col, row).some(item => item.solid && item.name !== excludeElementName);
  }

  /** Move an indexed footprint by whole cells and keep its drawn anchor in sync. */
  tryMoveGridObject(name: string, dc: number, dr: number): boolean {
    const element = this._elements.get(name), placement = element.Config.gridPlacement;
    const definition = this._objectDefinitions.get(element.Config.type ?? '');
    if (!this._map || !placement || !definition || !Number.isSafeInteger(dc) || !Number.isSafeInteger(dr)) {
      throw new Error(`Grid movement needs a mapped, placed object and integer cell offset: ${name}`);
    }
    const next = { col: placement.col + dc, row: placement.row + dr, quarterTurns: placement.quarterTurns };
    if (occupiedFootprintCells(next, definition.footprint, next.quarterTurns)
      .some(cell => !this.isCellTraversable(cell.col, cell.row, name))) return false;
    element.Config.gridPlacement = next;
    element.Config.pos = this._map.groundAnchor(next.col, next.row);
    return true;
  }

  /** Check an actor footprint against a nearby interaction-enabled footprint. */
  canInteractGrid(actorName: string, targetName: string): boolean {
    if (!this._map) throw new Error('Grid interaction needs a mapped scene.');
    const actor = this._elements.get(actorName), target = this._elements.get(targetName);
    const actorPlacement = actor.Config.gridPlacement, targetPlacement = target.Config.gridPlacement;
    const actorDefinition = this._objectDefinitions.get(actor.Config.type ?? '');
    const targetDefinition = this._objectDefinitions.get(target.Config.type ?? '');
    if (!actorPlacement || !targetPlacement || !actorDefinition || !targetDefinition) {
      throw new Error(`Grid interaction needs placed managed objects: ${actorName}, ${targetName}`);
    }
    const actorCells = occupiedFootprintCells(actorPlacement, actorDefinition.footprint, actorPlacement.quarterTurns);
    const targetCells = occupiedFootprintCells(targetPlacement, targetDefinition.footprint, targetPlacement.quarterTurns)
      .filter(cell => cell.interaction);
    return actorCells.some(actorCell => targetCells.some(targetCell =>
      Math.abs(actorCell.col - targetCell.col) + Math.abs(actorCell.row - targetCell.row) <= 1));
  }

  /** Called when `SceneManager.switchTo` activates this scene. */
  onEnter(_game: Game): void {}

  /** Called when `SceneManager.switchTo` leaves this scene. */
  onExit(_game: Game): void {}

  /** Updates all elements in this scene. */
  onUpdate(game: Game, timeDelta: number): void {
    this._elements.update(game, timeDelta);
    this.pruneVisualPhysics();
    for (const [name, binding] of Array.from(this._visualPhysics)) {
      if (!this._elements.has(name) || this._elements.get(name) !== binding.element) { this._visualPhysics.delete(name); continue; }
      const solids = this._elements.All.filter(element => element !== binding.element && element.Config.collisions?.Active);
      binding.onFloor = binding.body.step(binding.element, solids, timeDelta, this._visualCollision).onFloor;
    }
    this._camera?.update(timeDelta);
  }

  /** Draws all elements in this scene (depth-sorted when `Config.depthSort` is true). */
  onDraw(game: Game, timeDelta: number): void {
    if (this._camera) game.Viewport.beginCamera(this._camera);
    try { this.drawWorld(game, timeDelta); }
    finally { if (this._camera) game.Viewport.endCamera(); }
  }

  private drawWorld(game: Game, timeDelta: number): void {
    if (this._map?.IsElevated) {
      const map = this._map;
      const entries: Array<{ y: number; rank: number; id: string; draw: () => void }> = [];
      for (let row = 0; row < map.Rows; row++) for (let col = 0; col < map.Columns; col++) {
        entries.push({ y: map.groundAnchor(col, row).y, rank: 0, id: `${row.toString().padStart(8, '0')}:${col.toString().padStart(8, '0')}`,
          draw: () => map.drawGroundCell(col, row, game.Viewport, game.Sprites) });
      }
      for (const element of this._elements.All) {
        entries.push({ y: element.Config.gridPlacement
          ? map.groundAnchor(element.Config.gridPlacement.col, element.Config.gridPlacement.row).y
          : element.Config.pos?.y ?? 0,
          rank: 1 + (element.Config.zIndex ?? 0), id: element.Config.name,
          draw: () => element.onDraw(game, timeDelta) });
      }
      entries.sort((a, b) => a.y - b.y || a.rank - b.rank || a.id.localeCompare(b.id));
      for (const entry of entries) entry.draw();
      map.drawForeground(game.Viewport, game.Sprites);
      return;
    }
    this._map?.draw(game.Viewport, game.Sprites);
    if (this._config.depthSort) {
      this._elements.redrawSorted(game, timeDelta);
    } else {
      this._elements.redraw(game, timeDelta);
    }
  }
}
