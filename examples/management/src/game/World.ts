import { GridPathfinder, SaveManager, type GridCoord } from '@morvillestudios/maverick';

export interface WorldSnapshot { map: 'starter' | 'market'; col: number; row: number; supplies: number; night: boolean }

/** Game-specific rules; the engine owns pathfinding and persistence. */
export class World {
  state: WorldSnapshot = { map: 'starter', col: 2, row: 2, supplies: 0, night: false };
  private readonly saves = new SaveManager('maverick-management');
  route: GridCoord[] = [];

  navigate(goal: GridCoord, isWalkable: (col: number, row: number) => boolean): boolean {
    const path = GridPathfinder.findPath({ x: this.state.col, y: this.state.row }, goal, { columns: 6, rows: 6, isWalkable });
    this.route = path.slice(1);
    return path.length > 0;
  }
  step(): boolean {
    const next = this.route.shift(); if (!next) return false;
    this.state.col = next.x; this.state.row = next.y; return true;
  }
  travel(map: WorldSnapshot['map']): void { this.state.map = map; this.state.col = 2; this.state.row = 2; this.route = []; }
  collect(): void { this.state.supplies++; }
  save(slot: number): void { this.checkSlot(slot); this.saves.save(String(slot), { ...this.state }); }
  load(slot: number): boolean {
    this.checkSlot(slot);
    const saved = this.saves.load<WorldSnapshot>(String(slot));
    if (!saved) return false;
    const value = saved.data;
    if (!value || !['starter', 'market'].includes(value.map) || !Number.isInteger(value.col) || value.col < 0 || value.col > 5 || !Number.isInteger(value.row) || value.row < 0 || value.row > 5 || !Number.isSafeInteger(value.supplies) || value.supplies < 0 || typeof value.night !== 'boolean') throw new Error('Invalid management save.');
    this.state = { ...value }; this.route = []; return true;
  }
  private checkSlot(slot: number): void { if (!Number.isInteger(slot) || slot < 1 || slot > 5) throw new Error('Choose save slot 1 through 5.'); }
}
