interface Frame {
  readonly until: number;
  readonly gid: number;
}

interface Cycle {
  readonly frames: Frame[];
  readonly duration: number;
  current: number;
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw TypeError('Invalid Tiled animation record');
  return value as Record<string, unknown>;
}

function integer(value: unknown, field: string, minimum: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < minimum)
    throw RangeError('Invalid Tiled ' + field);
  return value;
}

/** Resolve Tiled local atlas IDs once. Logical map cells always retain their source GIDs. */
export class TileAnimations {
  private readonly cycles = new Map<number, Cycle>();

  constructor(tilesets: unknown) {
    if (!Array.isArray(tilesets)) throw TypeError('Expected an array of Tiled tilesets');
    for (const entry of tilesets) {
      const set = record(entry);
      if (set.tiles === undefined) continue;
      if (!Array.isArray(set.tiles)) throw TypeError('Expected an array of Tiled tiles');
      for (const value of set.tiles) {
        const tile = record(value);
        if (tile.animation === undefined) continue;
        if (!Array.isArray(tile.animation) || !tile.animation.length) throw RangeError('Empty Tiled animation');
        const first = integer(set.firstgid, 'firstgid', 1);
        const count = set.tilecount === undefined ? Infinity : integer(set.tilecount, 'tilecount', 1);
        const gid = (id: unknown) => {
          const local = integer(id, 'tile id', 0);
          if (local >= count || first + local > 0x0fffffff) throw RangeError('Tiled animation outside atlas');
          return first + local;
        };
        const id = gid(tile.id);
        if (this.cycles.has(id)) throw RangeError('Duplicate Tiled animation');
        let duration = 0;
        const frames: Frame[] = [];
        for (const item of tile.animation) {
          const frame = record(item);
          duration += integer(frame.duration, 'frame duration', 1);
          if (!Number.isSafeInteger(duration)) throw RangeError('Tiled animation duration overflow');
          frames.push({ until: duration, gid: gid(frame.tileid) });
        }
        this.cycles.set(id, { frames, duration, current: frames[0].gid });
      }
    }
  }

  display(id: number, dependencies?: Set<number>) {
    const cycle = this.cycles.get(id);
    if (!cycle) return id;
    dependencies?.add(id);
    return cycle.current;
  }

  seek(ms: number): Set<number> {
    const changed = new Set<number>();
    this.cycles.forEach((cycle, id) => {
      const time = ms % cycle.duration;
      let lo = 0, hi = cycle.frames.length - 1;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (time < cycle.frames[mid].until) hi = mid;
        else lo = mid + 1;
      }
      const current = cycle.frames[lo].gid;
      if (current !== cycle.current) {
        cycle.current = current;
        changed.add(id);
      }
    });
    return changed;
  }
}
