import { WorldRect } from './Camera2D';
import { boxesOverlap } from './CollisionSets';
import { GameElement } from './GameElement';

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
}

export { boxesOverlap };
