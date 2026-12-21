import { GridPathfinder, SaveManager, type GridCoord } from '@morvillestudios/maverick';

export type District = 'starter' | 'market';
export interface WorldSnapshot {
  map: District;
  col: number;
  row: number;
  supplies: number;
  deliveries: number;
  night: boolean;
}

interface DistrictGrid {
  readonly Map: { readonly Columns: number; readonly Rows: number } | null;
  isCellTraversable(col: number, row: number): boolean;
  occupantsAt(col: number, row: number): { name: string; interaction: boolean }[];
}

const initial = (): WorldSnapshot => ({ map: 'starter', col: 2, row: 2, supplies: 0, deliveries: 0, night: false });
const count = (n: number) => Number.isSafeInteger(n) && n >= 0;

/** All positions are integer map cells. Simulation uses one four-way step per tick. */
export class World {
  state = initial();
  route: GridCoord[] = [];
  private saves?: SaveManager;

  constructor(private readonly district: (id: District) => DistrictGrid, saves?: SaveManager) {
    this.saves = saves;
  }
  // A browser which denies storage should still be able to run the game.
  private get storage(): SaveManager { return this.saves ??= new SaveManager('maverick-management'); }

  start(): void { this.state = initial(); this.travel('starter'); }

  travel(map: District): void {
    const scene = this.district(map), grid = scene.Map;
    if (!grid) throw new Error('Missing district map.');
    let spawn: GridCoord | undefined;
    // Prefer the original entrance. Edited maps may move obstacles over it.
    if (scene.isCellTraversable(2, 2)) spawn = { x: 2, y: 2 };
    for (let y = 0; !spawn && y < grid.Rows; y++) {
      for (let x = 0; x < grid.Columns; x++) {
        if (scene.isCellTraversable(x, y)) { spawn = { x, y }; break; }
      }
    }
    if (!spawn) throw new Error('District has no walkable entrance.');
    this.state = { ...this.state, map, col: spawn.x, row: spawn.y };
    this.route = [];
  }

  private path(goal: GridCoord): GridCoord[] {
    const scene = this.district(this.state.map), grid = scene.Map;
    if (!grid || !Number.isInteger(goal.x) || !Number.isInteger(goal.y)) return [];
    return GridPathfinder.findPath({ x: this.state.col, y: this.state.row }, goal, {
      columns: grid.Columns, rows: grid.Rows, isWalkable: (x, y) => scene.isCellTraversable(x, y),
    });
  }

  navigate(goal: GridCoord): boolean {
    const path = this.path(goal);
    if (!path.length) return false;
    this.route = path.slice(1);
    return true;
  }

  step(dx = 0, dy = 0): boolean {
    if (dx || dy) this.route = [];
    const { col, row, map } = this.state;
    const next = dx || dy ? { x: col + dx, y: row + dy } : this.route.shift();
    if (!next) return false;
    if (Math.abs(next.x - col) + Math.abs(next.y - row) !== 1 ||
        !this.district(map).isCellTraversable(next.x, next.y)) {
      this.route = [];
      return false;
    }
    this.state.col = next.x;
    this.state.row = next.y;
    return true;
  }

  /** Find a reachable entrance from the edited map without relying on its visual marker. */
  walkToStore(): boolean {
    const scene = this.district(this.state.map), grid = scene.Map;
    this.route = [];
    if (!grid) return false;
    if (this.nearStore) return true;
    let best: GridCoord[] = [];
    for (let y = 0; y < grid.Rows; y++) {
      for (let x = 0; x < grid.Columns; x++) {
        if (!scene.isCellTraversable(x, y) || !this.besideStore(x, y)) continue;
        const path = this.path({ x, y });
        if (path.length && (!best.length || path.length < best.length)) best = path;
      }
    }
    this.route = best.slice(1);
    return best.length > 0;
  }

  get nearStore(): boolean { return this.besideStore(this.state.col, this.state.row); }

  private besideStore(col: number, row: number): boolean {
    const scene = this.district(this.state.map);
    return [[col + 1, row], [col - 1, row], [col, row + 1], [col, row - 1]]
      .some(([x, y]) => scene.occupantsAt(x, y).some(item => item.name === 'store' && item.interaction));
  }

  interact(): void {
    if (!this.nearStore) return;
    if (this.state.map === 'starter') {
      if (this.state.supplies < Number.MAX_SAFE_INTEGER) this.state.supplies++;
    } else if (this.state.supplies && this.state.deliveries < Number.MAX_SAFE_INTEGER) {
      this.state.supplies--;
      this.state.deliveries++;
    }
  }

  private key(slot: number): string {
    if (!Number.isInteger(slot) || slot < 1 || slot > 5) throw new Error('Choose save slot 1 through 5.');
    return String(slot);
  }

  /** Invalid saves also require explicit overwrite permission. */
  occupied(slot: number): boolean {
    const key = this.key(slot);
    try { return !!this.storage.load(key); } catch { return true; }
  }

  save(slot: number): void {
    const key = this.key(slot);
    this.storage.save(key, { ...this.state });
  }

  load(slot: number): boolean {
    const key = this.key(slot);
    const saved = this.storage.load<WorldSnapshot>(key);
    if (!saved) return false;
    const value = saved.data;
    // Original slots predate deliveries. Never replace state until validation is complete.
    if (!value || !['starter', 'market'].includes(value.map) ||
        !count(value.col) || !count(value.row) || !count(value.supplies) ||
        (value.deliveries !== undefined && !count(value.deliveries)) ||
        typeof value.night !== 'boolean' ||
        !this.district(value.map).isCellTraversable(value.col, value.row)) {
      throw new Error('Invalid management save.');
    }
    const { map, col, row, supplies, night, deliveries = 0 } = value;
    this.state = { map, col, row, supplies, night, deliveries };
    this.route = [];
    return true;
  }
}
