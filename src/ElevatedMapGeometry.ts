import type { DrawPositions } from './GameViewport';
import type { TileMapOrientation } from './TileMap';

/** Geometry-only part of the opt-in elevated map contract. Coordinates are world pixels. */
export interface ElevatedGridGeometry {
  orientation: TileMapOrientation;
  columns: number;
  rows: number;
  tileWidth: number;
  tileHeight: number;
  origin: DrawPositions;
  elevationStepPixels: number;
  /** Row-major nonnegative integer heights, one per cell. */
  elevationSteps: readonly number[];
}

export interface GridCell { col: number; row: number }
export interface ElevatedCellPick extends GridCell { elevationSteps: number; surface: 'top' }
export interface ElevatedFacePick extends GridCell { elevationSteps: number; surface: 'west' | 'east' }
export type ElevatedSurfacePick = ElevatedCellPick | ElevatedFacePick;
export interface FootprintCell { dx: number; dy: number; solid: boolean; interaction: boolean }
export interface OccupiedFootprintCell extends GridCell { solid: boolean; interaction: boolean }

export function validateElevatedGridGeometry(grid: ElevatedGridGeometry): void {
  if (!grid || !['orthogonal', 'isometric'].includes(grid.orientation) ||
      !Number.isSafeInteger(grid.columns) || grid.columns <= 0 || !Number.isSafeInteger(grid.rows) || grid.rows <= 0 ||
      !Number.isSafeInteger(grid.columns * grid.rows) ||
      !Number.isSafeInteger(grid.tileWidth) || grid.tileWidth <= 0 || !Number.isSafeInteger(grid.tileHeight) || grid.tileHeight <= 0 ||
      !Number.isFinite(grid.origin?.x) || !Number.isFinite(grid.origin?.y) ||
      !Number.isSafeInteger(grid.elevationStepPixels) || grid.elevationStepPixels <= 0 ||
      !Array.isArray(grid.elevationSteps) || grid.elevationSteps.length !== grid.columns * grid.rows ||
      grid.elevationSteps.some(height => !Number.isSafeInteger(height) || height < 0) ||
      (grid.orientation === 'isometric' && grid.tileWidth !== 2 * grid.tileHeight)) {
    throw new Error('Invalid elevated grid geometry.');
  }
}

function cellHeight(grid: ElevatedGridGeometry, col: number, row: number): number {
  if (!Number.isInteger(col) || !Number.isInteger(row) || col < 0 || row < 0 || col >= grid.columns || row >= grid.rows) {
    throw new RangeError(`Grid cell (${col}, ${row}) is out of bounds.`);
  }
  return grid.elevationSteps[row * grid.columns + col];
}

/** Top vertex for isometric cells; top-left corner for orthogonal cells. */
export function raisedTopVertex(grid: ElevatedGridGeometry, col: number, row: number): DrawPositions {
  const height = cellHeight(grid, col, row) * grid.elevationStepPixels;
  if (grid.orientation === 'isometric') {
    return { x: grid.origin.x + (col - row) * grid.tileWidth / 2,
      y: grid.origin.y + (col + row) * grid.tileHeight / 2 - height };
  }
  return { x: grid.origin.x + col * grid.tileWidth, y: grid.origin.y + row * grid.tileHeight - height };
}

/** Stable ground anchor for visual placement and depth, independent of sprite height. */
export function raisedGroundAnchor(grid: ElevatedGridGeometry, col: number, row: number): DrawPositions {
  const top = raisedTopVertex(grid, col, row);
  return { x: top.x + (grid.orientation === 'orthogonal' ? grid.tileWidth / 2 : 0), y: top.y + grid.tileHeight / 2 };
}

function flatInverse(grid: ElevatedGridGeometry, x: number, y: number): GridCell {
  if (grid.orientation === 'orthogonal') return { col: Math.floor((x - grid.origin.x) / grid.tileWidth), row: Math.floor((y - grid.origin.y) / grid.tileHeight) };
  const rx = (x - grid.origin.x) / (grid.tileWidth / 2);
  const ry = (y - grid.origin.y) / (grid.tileHeight / 2);
  return { col: Math.floor((rx + ry) / 2), row: Math.floor((ry - rx) / 2) };
}

/** Picks the frontmost visible raised top; returns null when no top contains the world point. */
export function pickRaisedTopCell(grid: ElevatedGridGeometry, x: number, y: number): ElevatedCellPick | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('Pick coordinates must be finite world pixels.');
  validateElevatedGridGeometry(grid);
  const flat = flatInverse(grid, x, y);
  const hits: Array<{ cell: ElevatedCellPick; depth: number }> = [];
  const epsilon = 1e-9;
  for (let row = 0; row < grid.rows; row++) for (let col = 0; col < grid.columns; col++) {
    const top = raisedTopVertex(grid, col, row);
    const inside = grid.orientation === 'orthogonal'
      ? x >= top.x - epsilon && x <= top.x + grid.tileWidth + epsilon && y >= top.y - epsilon && y <= top.y + grid.tileHeight + epsilon
      : Math.abs((x - top.x) / (grid.tileWidth / 2)) + Math.abs((y - top.y - grid.tileHeight / 2) / (grid.tileHeight / 2)) <= 1 + epsilon;
    if (inside) hits.push({ cell: { col, row, elevationSteps: cellHeight(grid, col, row), surface: 'top' }, depth: raisedGroundAnchor(grid, col, row).y });
  }
  if (!hits.length) return null;
  // Preserve the existing inverse-floor ownership on shared edges at equal elevation.
  if (hits.every(hit => hit.cell.elevationSteps === hits[0].cell.elevationSteps)) {
    const owned = hits.find(hit => hit.cell.col === flat.col && hit.cell.row === flat.row);
    if (owned) return owned.cell;
  }
  hits.sort((a, b) => b.depth - a.depth || b.cell.row - a.cell.row || b.cell.col - a.cell.col);
  return hits[0].cell;
}

/** Returns a visible raised top or exposed front face. The caller supplies world pixels. */
export function pickRaisedSurface(grid: ElevatedGridGeometry, x: number, y: number): ElevatedSurfacePick | null {
  const top = pickRaisedTopCell(grid, x, y);
  const candidates: Array<{ pick: ElevatedSurfacePick; depth: number; rank: number }> = [];
  if (top) candidates.push({ pick: top, depth: raisedGroundAnchor(grid, top.col, top.row).y, rank: 1 });
  if (grid.orientation === 'isometric') {
    for (let row = 0; row < grid.rows; row++) for (let col = 0; col < grid.columns; col++) {
      const height = cellHeight(grid, col, row);
      const vertex = raisedTopVertex(grid, col, row);
      for (const [side, neighborCol, neighborRow] of [['west', col - 1, row], ['east', col, row + 1]] as const) {
        const neighbor = neighborCol < 0 || neighborRow >= grid.rows ? 0 : cellHeight(grid, neighborCol, neighborRow);
        const drop = (height - neighbor) * grid.elevationStepPixels;
        if (drop <= 0) continue;
        const left = side === 'west'
          ? { x: vertex.x - grid.tileWidth / 2, y: vertex.y + grid.tileHeight / 2 }
          : { x: vertex.x, y: vertex.y + grid.tileHeight };
        const right = side === 'west'
          ? { x: vertex.x, y: vertex.y + grid.tileHeight }
          : { x: vertex.x + grid.tileWidth / 2, y: vertex.y + grid.tileHeight / 2 };
        const cross = (px: number, py: number, ax: DrawPositions, bx: DrawPositions) =>
          (bx.x - ax.x) * (py - ax.y) - (bx.y - ax.y) * (px - ax.x);
        const upper = cross(x, y, left, right);
        const lower = cross(x, y, { x: left.x, y: left.y + drop }, { x: right.x, y: right.y + drop });
        const along = x >= Math.min(left.x, right.x) - 1e-9 && x <= Math.max(left.x, right.x) + 1e-9;
        if (along && upper >= -1e-9 && lower <= 1e-9) {
          candidates.push({ pick: { col, row, elevationSteps: height, surface: side },
            depth: raisedGroundAnchor(grid, col, row).y, rank: 0 });
        }
      }
    }
  }
  candidates.sort((a, b) => b.depth - a.depth || b.rank - a.rank || b.pick.row - a.pick.row || b.pick.col - a.pick.col);
  return candidates[0]?.pick ?? null;
}

/** Clockwise quarter-turn in map grid axes: `(dx,dy) → (-dy,dx)`. */
export function rotateFootprintOffset(dx: number, dy: number, quarterTurns: 0 | 1 | 2 | 3): { dx: number; dy: number } {
  if (!Number.isSafeInteger(dx) || !Number.isSafeInteger(dy) || ![0, 1, 2, 3].includes(quarterTurns)) throw new Error('Invalid footprint offset or quarter-turn.');
  switch (quarterTurns) {
    case 0: return { dx, dy };
    case 1: return { dx: -dy || 0, dy: dx };
    case 2: return { dx: -dx || 0, dy: -dy || 0 };
    case 3: return { dx: dy, dy: -dx || 0 };
  }
}

/** Rotated occupied cells; missing offsets remain passable cutouts. */
export function occupiedFootprintCells(anchor: GridCell, cells: readonly FootprintCell[], quarterTurns: 0 | 1 | 2 | 3): OccupiedFootprintCell[] {
  if (!Number.isSafeInteger(anchor.col) || !Number.isSafeInteger(anchor.row) || !Array.isArray(cells) || !cells.length) throw new Error('Invalid footprint anchor or cells.');
  const seen = new Set<string>();
  return cells.map(cell => {
    if (!cell || typeof cell.solid !== 'boolean' || typeof cell.interaction !== 'boolean') throw new Error('Invalid footprint cell flags.');
    const offset = rotateFootprintOffset(cell.dx, cell.dy, quarterTurns);
    const col = anchor.col + offset.dx, row = anchor.row + offset.dy;
    if (!Number.isSafeInteger(col) || !Number.isSafeInteger(row) || seen.has(`${col},${row}`)) throw new Error('Duplicate or unsafe rotated footprint cell.');
    seen.add(`${col},${row}`);
    return { col, row, solid: cell.solid, interaction: cell.interaction };
  });
}
