import assert from 'node:assert/strict';
import test from 'node:test';
import { TileMap, Camera2D, type GameViewport, type SpriteManager } from '../src';

const input = { width: 3, height: 1, tilewidth: 40, tileheight: 24,
  layers: [{ name: 'floor', type: 'tilelayer', data: [1, 2, 3] }] };
const animated = { ...input, layers: [{ name: 'floor', type: 'tilelayer', data: [5, 2, 21] }],
  tilesets: [
    { firstgid: 5, tilecount: 3, tiles: [{ id: 0, animation: [
      { tileid: 0, duration: 60 }, { tileid: 2, duration: 40 }, { tileid: 1, duration: 100 }] }] },
    { firstgid: 20, tilecount: 2, tiles: [{ id: 1, animation: [
      { tileid: 0, duration: 20 }, { tileid: 1, duration: 20 }] }] },
  ] };

test('G117 Tiled centers and neighbors agree on signed grids in every stagger mode', () => {
  for (const orientation of ['hexagonal', 'staggered']) {
    for (const staggeraxis of ['x', 'y']) {
      for (const staggerindex of ['even', 'odd']) {
        const map = TileMap.fromTiled({ ...input, orientation, staggeraxis, staggerindex, hexsidelength: 8 });
        assert.equal(map.Config.orientation, orientation);
        const axisX = staggeraxis === 'x', even = staggerindex === 'even';
        assert.deepEqual(map.tileToWorld(0, 0), { x: 20 + (!axisX && even ? 20 : 0), y: 12 + (axisX && even ? 12 : 0) });
        assert.equal(map.tileToWorld(1, 1).x, axisX ? (orientation === 'hexagonal' ? 44 : 40) : even ? 60 : 80);
        assert.equal(map.tileToWorld(1, 1).y, axisX ? (even ? 36 : 48) : orientation === 'hexagonal' ? 28 : 24);
        for (let x = -500; x < 500; x++) {
          const y = x % 7 || 0, p = map.tileToWorld(x, y);
          assert.deepEqual(map.worldToTile(p.x, p.y), { x, y });
          const neighbors = map.layout!.neighbors(x, y);
          assert.equal(neighbors.length, orientation === 'hexagonal' ? 6 : 4);
          for (const n of neighbors) assert.ok(map.layout!.neighbors(n.x, n.y).some(c => c.x === x && c.y === y));
        }
      }
    }
  }
});

test('G117 exact sloping edges, corners and centers use the declared hex side length', () => {
  const map = TileMap.fromTiled({ ...input, orientation: 'hexagonal', staggeraxis: 'x', hexsidelength: 8 });
  assert.deepEqual(map.worldToTile(32, 18), { x: 0, y: 0 });
  assert.deepEqual(map.worldToTile(32.1, 18), { x: 1, y: 0 });
  assert.deepEqual(map.worldToTile(24, 24), { x: 0, y: 0 });
  assert.deepEqual(map.worldToTile(24, 24.1), { x: 0, y: 1 });
});

test('G117 paint order and culling reflect row offsets and shifted columns', () => {
  const map = TileMap.fromTiled({ ...input, orientation: 'hexagonal', staggeraxis: 'x', hexsidelength: 8 });
  const drawn: unknown[] = [];
  const viewport = { NativeSurface: true, Canvas2DContext: { drawImage: (...args: unknown[]) => drawn.push(args) } } as unknown as GameViewport;
  const sprites = { hasSprite: () => false, getSource: (key: string) => key } as unknown as SpriteManager;
  map.draw(viewport, sprites);
  assert.deepEqual(drawn, [['1', 0, 0, 40, 24], ['3', 48, 0, 40, 24], ['2', 24, 12, 40, 24]]);
  drawn.length = 0;
  map.draw(viewport, sprites, new Camera2D({ x: 32, y: 30, viewportWidth: 4, viewportHeight: 4 }));
  assert.deepEqual(drawn, [['2', 24, 12, 40, 24]]);
});

test('G118 atlas seeks vary frame duration while preserving solid IDs', () => {
  const map = TileMap.fromTiled(animated);
  for (const [ms, id, other] of [[0, 5, 20], [59.9, 5, 20], [60, 7, 21], [100, 6, 21],
    [199, 6, 21], [200, 5, 20], [200000060, 7, 21], [0, 5, 20]]) {
    map.setAnimationTime(ms);
    assert.equal(map.getDisplayTile('floor', 0, 0), id);
    assert.equal(map.getDisplayTile('floor', 2, 0), other);
    assert.equal(map.getTile('floor', 0, 0), 5);
    assert.equal(map.isWalkable('floor', 0, 0, [5]), false);
  }
  for (const invalid of [-1, Infinity, NaN]) assert.throws(() => map.setAnimationTime(invalid), RangeError);
});

test('G118 only changed atlas chunks redraw and cell removal drops cache dependencies', () => {
  const map = TileMap.fromTiled({ ...animated, width: 17, layers: [
    { name: 'floor', type: 'tilelayer', data: [5, ...Array(15).fill(0), 2] }] });
  const draws: number[] = [];
  const ctx = { clearRect() {}, drawImage(_source: unknown, sx: number) { draws.push(sx); } };
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => ({ getContext: () => ctx }) } });
  try {
    const viewport = { Canvas2DContext: { drawImage() {} } } as unknown as GameViewport;
    const sprites = { hasSprite: () => true, getSource: () => ({}), getSprite: (key: string) => ({
      spriteCoordinates: { x: Number(key) * 40, y: 0, width: 40, height: 24 }, renderOffset: { x: 0, y: 0 }
    }) } as unknown as SpriteManager;
    for (const ms of [0, 20, 60, 99, 100, 0]) {
      map.setAnimationTime(ms);
      map.draw(viewport, sprites);
    }
    assert.deepEqual(draws, [200, 80, 280, 240, 200]);
    map.setTile('floor', 0, 0, 3);
    map.draw(viewport, sprites);
    map.setAnimationTime(60);
    map.draw(viewport, sprites);
    assert.deepEqual(draws, [200, 80, 280, 240, 200, 120]);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else Reflect.deleteProperty(globalThis, 'document');
  }
});

test('G117/G118 reject malformed projection metadata, atlas references and time entries', () => {
  for (const extra of [{ staggeraxis: 'z' }, { staggerindex: 'none' }, { hexsidelength: -1 }, { hexsidelength: 25 }])
    assert.throws(() => TileMap.fromTiled({ ...input, orientation: 'hexagonal', ...extra }), RangeError);
  for (const animation of [[], [{ tileid: 3, duration: 1 }], [{ tileid: 0, duration: 0 }], [{ tileid: 0, duration: NaN }]])
    assert.throws(() => TileMap.fromTiled({ ...input, tilesets: [{ firstgid: 1, tilecount: 3, tiles: [{ id: 0, animation }] }] }), RangeError);
});

test('G117 picking rejects coordinates outside the safe grid before searching neighbors', () => {
  for (const orientation of ['hexagonal', 'staggered']) {
    const map = TileMap.fromTiled({ ...input, orientation, staggeraxis: 'x', staggerindex: 'odd' });
    for (const value of [NaN, Infinity, -Infinity, 1e20, -1e20]) {
      assert.throws(() => map.worldToTile(value, 0), RangeError);
      assert.throws(() => map.worldToTile(0, value), RangeError);
    }
    assert.deepEqual(map.worldToTile(20, 12), { x: 0, y: 0 });
  }
});
