import { WorldRect } from './Camera2D';
import { CollisionBox } from './CollisionBox';
import { boxesOverlap } from './CollisionSets';
import { GameElement } from './GameElement';

/** Options for `CollisionSystem.moveAndSlide`. */
export interface MoveAndSlideOptions {
  /** Collision layer bitmask of solid obstacles (defaults to `actor.Config.collisions?.mask ?? 0xffffffff`). */
  solidMask?: number;
  /** Optional restitution in `[0..1]` applied when `velocity` hits a solid surface. */
  bounce?: number;
  /** Optional mutable velocity vector updated on collision/bounce. */
  velocity?: { vx: number; vy: number };
}

/** Result returned by `CollisionSystem.moveAndSlide` and `KinematicBody.step`. */
export interface MoveAndSlideResult {
  /** Resolved `Config.pos.x` in logical pixels. */
  x: number;
  /** Resolved `Config.pos.y` in logical pixels. */
  y: number;
  /** Resulting horizontal velocity in px/s. */
  vx: number;
  /** Resulting vertical velocity in px/s. */
  vy: number;
  /** `true` when downward movement was blocked by a solid floor. */
  onFloor: boolean;
  /** `true` when upward movement was blocked by a solid ceiling. */
  onCeiling: boolean;
  /** `true` when leftward movement was blocked by a solid wall. */
  onWallLeft: boolean;
  /** `true` when rightward movement was blocked by a solid wall. */
  onWallRight: boolean;
  /** Unique solid elements contacted during this movement step. */
  colliders: GameElement[];
}

/** Configuration for `KinematicBody` velocity, gravity, friction, and bounce. */
export interface KinematicConfig {
  /** Initial horizontal velocity in px/s (default `0`). */
  vx?: number;
  /** Initial vertical velocity in px/s (default `0`). */
  vy?: number;
  /** Horizontal acceleration in px/s² (default `0`). */
  gravityX?: number;
  /** Vertical acceleration in px/s² (default `0`). */
  gravityY?: number;
  /** Horizontal deceleration in px/s² toward `0` (default `0`). */
  frictionX?: number;
  /** Vertical deceleration in px/s² toward `0` (default `0`). */
  frictionY?: number;
  /** Restitution factor in `[0..1]` on solid impact (default `0`). */
  bounce?: number;
  /** Optional maximum horizontal speed in px/s. */
  maxSpeedX?: number;
  /** Optional maximum vertical speed in px/s. */
  maxSpeedY?: number;
  /** Optional solid collision layer mask (defaults to actor's collision mask). */
  solidMask?: number;
}

/** Raycast hit result returned by `CollisionSystem.raycast`. */
export interface RaycastHit {
  /** Hit element. */
  element: GameElement;
  /** Distance from ray origin to entry point in logical pixels. */
  distance: number;
  /** Entry point X in world/canvas space. */
  x: number;
  /** Entry point Y in world/canvas space. */
  y: number;
}

/** Uniform-grid spatial hash for fast broad-phase AABB queries. */
export class SpatialHash {
  private _cellSize: number;
  private _cells: Map<string, Set<GameElement>> = new Map();

  /**
   * Creates a spatial hash with uniform square cells.
   * @param cellSize - Cell width/height in logical pixels (default `64`).
   */
  constructor(cellSize = 64) {
    this._cellSize = Math.max(8, cellSize);
  }

  clear() {
    this._cells.clear();
  }

  /** Inserts an element's active `CollisionBox` bounds into overlapping grid cells. */
  insert(element: GameElement) {
    const col = element.Config.collisions;
    if (!col?.Active) return;
    for (let i = 0; i < col.Boxes.length; i += 1) {
      const b = col.Boxes[i];
      const minX = Math.floor(b.XPos / this._cellSize);
      const maxX = Math.floor(b.X2Pos / this._cellSize);
      const minY = Math.floor(b.YPos / this._cellSize);
      const maxY = Math.floor(b.Y2Pos / this._cellSize);
      for (let cy = minY; cy <= maxY; cy += 1) {
        for (let cx = minX; cx <= maxX; cx += 1) {
          const key = `${cx},${cy}`;
          let bucket = this._cells.get(key);
          if (!bucket) {
            bucket = new Set();
            this._cells.set(key, bucket);
          }
          bucket.add(element);
        }
      }
    }
  }

  /** Returns unique candidate elements intersecting `rect`. */
  queryRect(rect: WorldRect): GameElement[] {
    const minX = Math.floor(rect.x / this._cellSize);
    const maxX = Math.floor((rect.x + rect.width) / this._cellSize);
    const minY = Math.floor(rect.y / this._cellSize);
    const maxY = Math.floor((rect.y + rect.height) / this._cellSize);
    const result = new Set<GameElement>();
    for (let cy = minY; cy <= maxY; cy += 1) {
      for (let cx = minX; cx <= maxX; cx += 1) {
        const bucket = this._cells.get(`${cx},${cy}`);
        if (bucket) {
          const items = Array.from(bucket);
          for (let i = 0; i < items.length; i += 1) {
            result.add(items[i]);
          }
        }
      }
    }
    return Array.from(result);
  }
}

/** Broad-phase + narrow-phase collision system dispatching `enter`, `stay`, and `exit` events. */
export class CollisionSystem {
  private _spatial: SpatialHash;
  private _activePairs: Map<string, [GameElement, GameElement]> = new Map();
  private _instanceIds: WeakMap<GameElement, number> = new WeakMap();
  private _nextId = 1;

  constructor(cellSize = 64) {
    this._spatial = new SpatialHash(cellSize);
  }

  private getElementId(el: GameElement): number {
    let id = this._instanceIds.get(el);
    if (id === undefined) {
      id = this._nextId++;
      this._instanceIds.set(el, id);
    }
    return id;
  }

  private pairKey(a: GameElement, b: GameElement): string {
    const idA = this.getElementId(a);
    const idB = this.getElementId(b);
    return idA < idB ? `${idA}\0${idB}` : `${idB}\0${idA}`;
  }

  /**
   * Evaluates all active `elements` and dispatches `onCollisionEnter`, `onCollisionStay`,
   * and `onCollisionExit` callbacks.
   */
  step(elements: readonly GameElement[]) {
    this._spatial.clear();
    for (let i = 0; i < elements.length; i += 1) {
      this._spatial.insert(elements[i]);
    }

    const nextPairs = new Map<string, [GameElement, GameElement]>();
    const checked = new Set<string>();

    for (let i = 0; i < elements.length; i += 1) {
      const a = elements[i];
      const colA = a.Config.collisions;
      if (!colA?.Active || colA.Boxes.length === 0) continue;

      for (let bIdx = 0; bIdx < colA.Boxes.length; bIdx += 1) {
        const bx = colA.Boxes[bIdx];
        const candidates = this._spatial.queryRect({
          x: bx.XPos,
          y: bx.YPos,
          width: bx.Width,
          height: bx.Height,
        });

        for (let c = 0; c < candidates.length; c += 1) {
          const b = candidates[c];
          if (a === b) continue;
          const key = this.pairKey(a, b);
          if (checked.has(key)) continue;
          checked.add(key);

          if (colA.collidesWithElement(b)) {
            nextPairs.set(key, [a, b]);
            if (this._activePairs.has(key)) {
              a.Config.collisions?.onCollisionStay?.(b);
              b.Config.collisions?.onCollisionStay?.(a);
            } else {
              a.Config.collisions?.onCollisionEnter?.(b);
              b.Config.collisions?.onCollisionEnter?.(a);
            }
          }
        }
      }
    }

    const prevKeys = Array.from(this._activePairs.keys());
    for (let i = 0; i < prevKeys.length; i += 1) {
      const key = prevKeys[i];
      if (!nextPairs.has(key)) {
        const pair = this._activePairs.get(key)!;
        pair[0].Config.collisions?.onCollisionExit?.(pair[1]);
        pair[1].Config.collisions?.onCollisionExit?.(pair[0]);
      }
    }

    this._activePairs = nextPairs;
  }

  /** Returns all active elements whose boxes contain point `(x, y)` matching `mask`. */
  queryPoint(elements: readonly GameElement[], x: number, y: number, mask = 0xffffffff): GameElement[] {
    const hits: GameElement[] = [];
    for (let i = 0; i < elements.length; i += 1) {
      const el = elements[i];
      const col = el.Config.collisions;
      if (!col?.Active || (col.layer & mask) === 0) continue;
      for (let j = 0; j < col.Boxes.length; j += 1) {
        const b = col.Boxes[j];
        if (x >= b.XPos && x <= b.X2Pos && y >= b.YPos && y <= b.Y2Pos) {
          hits.push(el);
          break;
        }
      }
    }
    return hits;
  }

  /** Returns all active elements whose boxes overlap `rect` matching `mask`. */
  queryRect(elements: readonly GameElement[], rect: WorldRect, mask = 0xffffffff): GameElement[] {
    const hits: GameElement[] = [];
    const rx2 = rect.x + rect.width;
    const ry2 = rect.y + rect.height;
    for (let i = 0; i < elements.length; i += 1) {
      const el = elements[i];
      const col = el.Config.collisions;
      if (!col?.Active || (col.layer & mask) === 0) continue;
      for (let j = 0; j < col.Boxes.length; j += 1) {
        const b = col.Boxes[j];
        if (b.XPos <= rx2 && b.X2Pos >= rect.x && b.YPos <= ry2 && b.Y2Pos >= rect.y) {
          hits.push(el);
          break;
        }
      }
    }
    return hits;
  }

  /** Casts a ray from `(originX, originY)` along `(dirX, dirY)` up to `maxDistance` and returns the closest hit. */
  raycast(
    elements: readonly GameElement[],
    originX: number,
    originY: number,
    dirX: number,
    dirY: number,
    maxDistance: number,
    mask = 0xffffffff
  ): RaycastHit | null {
    const len = Math.hypot(dirX, dirY);
    if (len === 0) return null;
    const dx = dirX / len;
    const dy = dirY / len;

    let closest: RaycastHit | null = null;

    for (let i = 0; i < elements.length; i += 1) {
      const el = elements[i];
      const col = el.Config.collisions;
      if (!col?.Active || (col.layer & mask) === 0) continue;

      for (let j = 0; j < col.Boxes.length; j += 1) {
        const b = col.Boxes[j];
        const t = this.rayIntersectsAABB(originX, originY, dx, dy, b.XPos, b.YPos, b.X2Pos, b.Y2Pos);
        if (t !== null && t >= 0 && t <= maxDistance) {
          if (!closest || t < closest.distance) {
            closest = {
              element: el,
              distance: t,
              x: originX + dx * t,
              y: originY + dy * t,
            };
          }
        }
      }
    }

    return closest;
  }

  private rayIntersectsAABB(
    ox: number,
    oy: number,
    dx: number,
    dy: number,
    minX: number,
    minY: number,
    maxX: number,
    maxY: number
  ): number | null {
    let tmin = -Infinity;
    let tmax = Infinity;

    if (dx !== 0) {
      const tx1 = (minX - ox) / dx;
      const tx2 = (maxX - ox) / dx;
      tmin = Math.max(tmin, Math.min(tx1, tx2));
      tmax = Math.min(tmax, Math.max(tx1, tx2));
    } else if (ox < minX || ox > maxX) {
      return null;
    }

    if (dy !== 0) {
      const ty1 = (minY - oy) / dy;
      const ty2 = (maxY - oy) / dy;
      tmin = Math.max(tmin, Math.min(ty1, ty2));
      tmax = Math.min(tmax, Math.max(ty1, ty2));
    } else if (oy < minY || oy > maxY) {
      return null;
    }

    if (tmax >= Math.max(0, tmin)) {
      return tmin >= 0 ? tmin : 0;
    }
    return null;
  }

  /**
   * Moves `actor` by `(dx, dy)` pixels and resolves solid AABB collisions with wall/floor sliding.
   * Uses strict interior overlap so flush-standing actors do not snag on tile seams.
   */
  moveAndSlide(
    actor: GameElement,
    solids: readonly GameElement[],
    dx: number,
    dy: number,
    options: MoveAndSlideOptions = {}
  ): MoveAndSlideResult {
    const pos = actor.Config.pos ?? (actor.Config.pos = { x: 0, y: 0 });
    const actorCol = actor.Config.collisions;
    let vx = options.velocity?.vx ?? 0;
    let vy = options.velocity?.vy ?? 0;
    const bounce = Math.max(0, Math.min(1, options.bounce ?? 0));

    const result: MoveAndSlideResult = {
      x: pos.x,
      y: pos.y,
      vx,
      vy,
      onFloor: false,
      onCeiling: false,
      onWallLeft: false,
      onWallRight: false,
      colliders: [],
    };

    if (!actorCol?.Active || actorCol.Boxes.length === 0) {
      pos.x += dx;
      pos.y += dy;
      result.x = pos.x;
      result.y = pos.y;
      return result;
    }

    const mask = options.solidMask ?? actorCol.mask;
    const activeSolids: GameElement[] = [];
    for (let i = 0; i < solids.length; i += 1) {
      const s = solids[i];
      if (s === actor) continue;
      const sc = s.Config.collisions;
      if (sc?.Active && sc.Boxes.length > 0 && (sc.layer & mask) !== 0) {
        activeSolids.push(s);
      }
    }

    let minDim = Infinity;
    for (let i = 0; i < actorCol.Boxes.length; i += 1) {
      const b = actorCol.Boxes[i];
      if (b.Width > 0) minDim = Math.min(minDim, b.Width);
      if (b.Height > 0) minDim = Math.min(minDim, b.Height);
    }
    const maxStep = Number.isFinite(minDim) ? Math.max(1, minDim * 0.5) : Math.max(Math.abs(dx), Math.abs(dy), 1);
    const substeps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / maxStep));
    let stepX = dx / substeps;
    let stepY = dy / substeps;
    const seenColliders = new Set<GameElement>();

    const recordCollider = (el: GameElement) => {
      if (!seenColliders.has(el)) {
        seenColliders.add(el);
        result.colliders.push(el);
      }
    };

    for (let sIdx = 0; sIdx < substeps; sIdx += 1) {
      if (stepX !== 0) {
        pos.x += stepX;
        const slopeX = this.resolveSlopes(actorCol.Boxes, activeSolids, pos, recordCollider, 'x', stepX);
        if (slopeX.snapped) result.onFloor = true;
        const hit = this.resolveAxis(actorCol.Boxes, activeSolids, pos, 'x', stepX, recordCollider) || slopeX.wall;
        if (hit) {
          if (stepX > 0) result.onWallRight = true;
          else result.onWallLeft = true;
          vx = bounce > 0 ? -vx * bounce : 0;
          stepX = bounce > 0 ? -stepX * bounce : 0;
        }
      }
      if (stepY !== 0) {
        pos.y += stepY;
        const slopeSnap = stepY > 0 && this.resolveSlopes(actorCol.Boxes, activeSolids, pos, recordCollider, 'y', stepY).snapped;
        if (slopeSnap) {
          result.onFloor = true;
          vy = 0;
          stepY = 0;
        } else {
          const hit = this.resolveAxis(actorCol.Boxes, activeSolids, pos, 'y', stepY, recordCollider);
          if (hit) {
            if (stepY > 0) result.onFloor = true;
            else result.onCeiling = true;
            vy = bounce > 0 ? -vy * bounce : 0;
            stepY = bounce > 0 ? -stepY * bounce : 0;
          }
        }
      }
    }

    // Keep grounded actors glued to ramps when walking downhill instead of floating off.
    if (!result.onFloor && !result.onCeiling && dy >= 0 && dx !== 0) {
      const snapDist = Math.abs(dx) + 2;
      if (this.snapDownToSlope(actorCol.Boxes, activeSolids, pos, snapDist, recordCollider)) {
        result.onFloor = true;
        vy = 0;
      }
    }

    if (options.velocity) {
      options.velocity.vx = vx;
      options.velocity.vy = vy;
    }
    result.x = pos.x;
    result.y = pos.y;
    result.vx = vx;
    result.vy = vy;
    return result;
  }

  private resolveAxis(
    actorBoxes: readonly CollisionBox[],
    solids: readonly GameElement[],
    pos: { x: number; y: number },
    axis: 'x' | 'y',
    delta: number,
    onHit: (el: GameElement) => void
  ): boolean {
    let collided = false;
    for (let i = 0; i < solids.length; i += 1) {
      const solid = solids[i];
      const solidBoxes = solid.Config.collisions!.Boxes;
      for (let aIdx = 0; aIdx < actorBoxes.length; aIdx += 1) {
        const ab = actorBoxes[aIdx];
        for (let sIdx = 0; sIdx < solidBoxes.length; sIdx += 1) {
          const sb = solidBoxes[sIdx];
          if (sb.Slope) continue;
          if (sb.OneWay) {
            if (axis !== 'y' || delta <= 0) continue;
            const prevBottom = ab.Y2Pos - delta;
            if (prevBottom > sb.YPos + 0.5) continue;
          }
          if (
            ab.XPos < sb.X2Pos &&
            ab.X2Pos > sb.XPos &&
            ab.YPos < sb.Y2Pos &&
            ab.Y2Pos > sb.YPos
          ) {
            collided = true;
            onHit(solid);
            if (axis === 'x') {
              pos.x += delta > 0 ? sb.XPos - ab.X2Pos : sb.X2Pos - ab.XPos;
            } else {
              pos.y += delta > 0 ? sb.YPos - ab.Y2Pos : sb.Y2Pos - ab.YPos;
            }
          }
        }
      }
    }
    return collided;
  }

  /**
   * Resolves ramp (`slope`) colliders as true right-triangles (only the hypotenuse surface is solid
   * from above; the tall vertical side acts as a wall).
   * @returns `snapped` when the actor was lifted onto the ramp surface, `wall` when blocked by the tall side.
   */
  private resolveSlopes(
    actorBoxes: readonly CollisionBox[],
    solids: readonly GameElement[],
    pos: { x: number; y: number },
    onHit: (el: GameElement) => void,
    axis: 'x' | 'y' = 'y',
    delta = 0
  ): { snapped: boolean; wall: boolean } {
    let snapped = false;
    let wall = false;
    const STEP_TOLERANCE = 4;
    for (let i = 0; i < solids.length; i += 1) {
      const solid = solids[i];
      const solidBoxes = solid.Config.collisions!.Boxes;
      for (let aIdx = 0; aIdx < actorBoxes.length; aIdx += 1) {
        const ab = actorBoxes[aIdx];
        for (let sIdx = 0; sIdx < solidBoxes.length; sIdx += 1) {
          const sb = solidBoxes[sIdx];
          if (!sb.Slope || sb.Width <= 0) continue;
          if (ab.X2Pos <= sb.XPos || ab.XPos >= sb.X2Pos || ab.Y2Pos <= sb.YPos || ab.YPos >= sb.Y2Pos) {
            continue;
          }
          const surfaceY = this.slopeSurfaceY(sb, ab.XPos, ab.X2Pos);
          const penetration = ab.Y2Pos - surfaceY;
          if (penetration <= 0) continue;

          if (axis === 'x') {
            const maxRise = Math.abs(delta) * (sb.Height / sb.Width) + STEP_TOLERANCE;
            if (penetration > maxRise) {
              // Hit the tall vertical side of the triangle: block like a wall.
              wall = true;
              onHit(solid);
              if (sb.Slope === 'right') {
                pos.x += sb.X2Pos - ab.XPos;
              } else {
                pos.x += sb.XPos - ab.X2Pos;
              }
              continue;
            }
          }
          pos.y -= penetration;
          snapped = true;
          onHit(solid);
        }
      }
    }
    return { snapped, wall };
  }

  /** Highest ramp surface Y under the horizontal span `[left, right]` of an actor. */
  private slopeSurfaceY(sb: CollisionBox, left: number, right: number): number {
    const footX = sb.Slope === 'right' ? Math.min(right, sb.X2Pos) : Math.max(left, sb.XPos);
    const rawT = (footX - sb.XPos) / sb.Width;
    const t = Math.min(1, Math.max(0, sb.Slope === 'right' ? rawT : 1 - rawT));
    return sb.Y2Pos - t * sb.Height;
  }

  /**
   * Snaps a grounded actor down onto a ramp surface within `maxDistance` pixels so it walks
   * down slopes instead of floating off them.
   */
  private snapDownToSlope(
    actorBoxes: readonly CollisionBox[],
    solids: readonly GameElement[],
    pos: { x: number; y: number },
    maxDistance: number,
    onHit: (el: GameElement) => void
  ): boolean {
    let best = Infinity;
    let bestSolid: GameElement | null = null;
    for (let i = 0; i < solids.length; i += 1) {
      const solid = solids[i];
      const solidBoxes = solid.Config.collisions!.Boxes;
      for (let aIdx = 0; aIdx < actorBoxes.length; aIdx += 1) {
        const ab = actorBoxes[aIdx];
        for (let sIdx = 0; sIdx < solidBoxes.length; sIdx += 1) {
          const sb = solidBoxes[sIdx];
          if (!sb.Slope || sb.Width <= 0) continue;
          if (ab.X2Pos <= sb.XPos || ab.XPos >= sb.X2Pos) continue;
          const gap = this.slopeSurfaceY(sb, ab.XPos, ab.X2Pos) - ab.Y2Pos;
          if (gap >= 0 && gap <= maxDistance && gap < best) {
            best = gap;
            bestSolid = solid;
          }
        }
      }
    }
    if (bestSolid && best > 0) {
      pos.y += best;
    }
    if (bestSolid) onHit(bestSolid);
    return bestSolid !== null;
  }
}

/** Opt-in 2D kinematic body supporting velocity, gravity, friction, bounce, and `moveAndSlide`. */
export class KinematicBody {
  vx: number;
  vy: number;
  gravityX: number;
  gravityY: number;
  frictionX: number;
  frictionY: number;
  bounce: number;
  maxSpeedX?: number;
  maxSpeedY?: number;
  solidMask?: number;
  /** Instantaneous knockback/recoil X velocity (decays via `impulseDamping`). */
  impulseVx = 0;
  /** Instantaneous knockback/recoil Y velocity (decays via `impulseDamping`). */
  impulseVy = 0;
  /** Exponential damping rate for knockback impulses (`1/s`, default `10`). */
  impulseDamping = 10;

  constructor(config: KinematicConfig = {}) {
    this.vx = config.vx ?? 0;
    this.vy = config.vy ?? 0;
    this.gravityX = config.gravityX ?? 0;
    this.gravityY = config.gravityY ?? 0;
    this.frictionX = config.frictionX ?? 0;
    this.frictionY = config.frictionY ?? 0;
    this.bounce = config.bounce ?? 0;
    this.maxSpeedX = config.maxSpeedX;
    this.maxSpeedY = config.maxSpeedY;
    this.solidMask = config.solidMask;
  }

  /**
   * Advances velocity by `dt` seconds (gravity, friction, speed clamp) and moves `actor`
   * against `solids` using `CollisionSystem.moveAndSlide`.
   */
  step(
    actor: GameElement,
    solids: readonly GameElement[],
    dt: number,
    system: CollisionSystem = new CollisionSystem()
  ): MoveAndSlideResult {
    this.vx += this.gravityX * dt;
    this.vy += this.gravityY * dt;

    if (this.frictionX > 0 && this.vx !== 0) {
      const decel = this.frictionX * dt;
      this.vx = Math.abs(this.vx) <= decel ? 0 : this.vx - Math.sign(this.vx) * decel;
    }
    if (this.frictionY > 0 && this.vy !== 0) {
      const decel = this.frictionY * dt;
      this.vy = Math.abs(this.vy) <= decel ? 0 : this.vy - Math.sign(this.vy) * decel;
    }

    if (this.maxSpeedX !== undefined) {
      this.vx = Math.max(-this.maxSpeedX, Math.min(this.maxSpeedX, this.vx));
    }
    if (this.maxSpeedY !== undefined) {
      this.vy = Math.max(-this.maxSpeedY, Math.min(this.maxSpeedY, this.vy));
    }

    const result = system.moveAndSlide(actor, solids, (this.vx + this.impulseVx) * dt, (this.vy + this.impulseVy) * dt, {
      solidMask: this.solidMask,
      bounce: this.bounce,
      velocity: this,
    });
    this.decayImpulse(dt);
    return result;
  }

  /**
   * Applies an instant knockback or recoil impulse `(vx, vy)` that decays smoothly over time.
   */
  applyImpulse(vx: number, vy: number) {
    this.impulseVx += vx;
    this.impulseVy += vy;
  }

  /**
   * Decays active knockback/recoil impulses by `dt` seconds.
   */
  decayImpulse(dt: number) {
    const factor = Math.exp(-Math.max(0, this.impulseDamping) * dt);
    this.impulseVx = Math.abs(this.impulseVx * factor) < 0.5 ? 0 : this.impulseVx * factor;
    this.impulseVy = Math.abs(this.impulseVy * factor) < 0.5 ? 0 : this.impulseVy * factor;
  }

  /**
   * Moves `actor` in top-down 2D space (no gravity) with smooth wall sliding and active knockback impulses.
   */
  stepTopDown(
    actor: GameElement,
    solids: readonly GameElement[],
    dt: number,
    inputVx: number,
    inputVy: number,
    system: CollisionSystem = new CollisionSystem()
  ): MoveAndSlideResult {
    this.vx = inputVx;
    this.vy = inputVy;
    const dx = (this.vx + this.impulseVx) * dt;
    const dy = (this.vy + this.impulseVy) * dt;
    const result = system.moveAndSlide(actor, solids, dx, dy, {
      solidMask: this.solidMask,
      bounce: this.bounce,
    });
    this.decayImpulse(dt);
    return result;
  }
}

export { boxesOverlap };
