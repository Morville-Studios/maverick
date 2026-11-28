/** Grid coordinate `(col, row)` used by `GridPathfinder`. */
export interface GridCoord {
  /** Column index. */
  x: number;
  /** Row index. */
  y: number;
}

/** Options for A* pathfinding on a 2D/isometric grid. */
export interface PathfinderOptions {
  /** Grid width in columns. */
  columns: number;
  /** Grid height in rows. */
  rows: number;
  /** Predicate returning `true` if cell `(x, y)` is traversable. */
  isWalkable: (x: number, y: number) => boolean;
  /** Allow 8-directional diagonal movement (default `false` = 4-directional). */
  allowDiagonal?: boolean;
}

/** A* grid pathfinder for 2D and isometric tilemaps. */
export class GridPathfinder {
  /**
   * Computes a shortest path from `start` to `goal`, inclusive, or `[]` if unreachable.
   */
  static findPath(start: GridCoord, goal: GridCoord, options: PathfinderOptions): GridCoord[] {
    const { columns, rows, isWalkable, allowDiagonal = false } = options;
    const inBounds = (x: number, y: number) => x >= 0 && x < columns && y >= 0 && y < rows;
    if (!inBounds(start.x, start.y) || !inBounds(goal.x, goal.y)) {
      return [];
    }
    if (!isWalkable(goal.x, goal.y)) {
      return [];
    }

    const key = (x: number, y: number) => `${x},${y}`;
    const open = new Set<string>([key(start.x, start.y)]);
    const cameFrom = new Map<string, GridCoord>();
    const gScore = new Map<string, number>([[key(start.x, start.y), 0]]);
    const fScore = new Map<string, number>([
      [key(start.x, start.y), Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y)],
    ]);
    const coords = new Map<string, GridCoord>([[key(start.x, start.y), { ...start }]]);

    const dirs: GridCoord[] = allowDiagonal
      ? [
          { x: 1, y: 0 },
          { x: -1, y: 0 },
          { x: 0, y: 1 },
          { x: 0, y: -1 },
          { x: 1, y: 1 },
          { x: 1, y: -1 },
          { x: -1, y: 1 },
          { x: -1, y: -1 },
        ]
      : [
          { x: 1, y: 0 },
          { x: -1, y: 0 },
          { x: 0, y: 1 },
          { x: 0, y: -1 },
        ];

    while (open.size > 0) {
      let currentKey = '';
      let bestF = Infinity;
      const openList = Array.from(open);
      for (let i = 0; i < openList.length; i += 1) {
        const k = openList[i];
        const f = fScore.get(k) ?? Infinity;
        if (f < bestF) {
          bestF = f;
          currentKey = k;
        }
      }

      const current = coords.get(currentKey)!;
      if (current.x === goal.x && current.y === goal.y) {
        const path: GridCoord[] = [current];
        let ck = currentKey;
        while (cameFrom.has(ck)) {
          const prev = cameFrom.get(ck)!;
          path.unshift(prev);
          ck = key(prev.x, prev.y);
        }
        return path;
      }

      open.delete(currentKey);
      const baseG = gScore.get(currentKey) ?? Infinity;

      for (let i = 0; i < dirs.length; i += 1) {
        const nx = current.x + dirs[i].x;
        const ny = current.y + dirs[i].y;
        if (!inBounds(nx, ny) || !isWalkable(nx, ny)) continue;

        const stepCost = dirs[i].x !== 0 && dirs[i].y !== 0 ? Math.SQRT2 : 1;
        const nk = key(nx, ny);
        const tentativeG = baseG + stepCost;
        if (tentativeG < (gScore.get(nk) ?? Infinity)) {
          cameFrom.set(nk, current);
          coords.set(nk, { x: nx, y: ny });
          gScore.set(nk, tentativeG);
          fScore.set(nk, tentativeG + Math.hypot(goal.x - nx, goal.y - ny));
          open.add(nk);
        }
      }
    }

    return [];
  }
}
