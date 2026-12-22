import type { WorldRect } from './Camera2D';
import type { GameElement } from './GameElement';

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
