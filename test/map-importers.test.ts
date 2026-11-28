import test from 'node:test';
import assert from 'node:assert/strict';
import { GridPathfinder, TileMap } from '../src';

test('MAV-007: TileMap.fromTiled imports orthogonal and isometric layers and supports isWalkable', () => {
  const tiled = {
    width: 3,
    height: 2,
    tilewidth: 32,
    tileheight: 32,
    orientation: 'orthogonal',
    layers: [
      { name: 'ground', type: 'tilelayer', data: [1, 1, 1, 1, 1, 1], visible: true, opacity: 1 },
      { name: 'walls', type: 'tilelayer', data: [0, 2, 0, 0, 0, 0], visible: true, opacity: 0.8 },
    ],
  };

  const map = TileMap.fromTiled(tiled, { '1': 'grass', '2': 'brick' });
  assert.equal(map.Config.columns, 3);
  assert.equal(map.Config.rows, 2);
  assert.equal(map.getTile('ground', 0, 0), 1);
  assert.equal(map.getTile('walls', 1, 0), 2);
  assert.equal(map.isWalkable('walls', 1, 0, [2]), false);
  assert.equal(map.isWalkable('walls', 0, 0, [2]), true);

  const path = GridPathfinder.findPath({ x: 0, y: 0 }, { x: 2, y: 0 }, {
    columns: 3,
    rows: 2,
    isWalkable: (x, y) => map.isWalkable('walls', x, y, [2]),
  });
  assert.ok(path && path.length > 0);
  assert.equal(path.some((p) => p.x === 1 && p.y === 0), false);
});

test('MAV-007: TileMap.fromLDtk imports gridTiles and intGridCsv layers bottom-to-top', () => {
  const ldtkLevel = {
    pxWid: 32,
    pxHei: 32,
    layerInstances: [
      {
        __identifier: 'Collisions',
        __cWid: 2,
        __cHei: 2,
        __gridSize: 16,
        visible: true,
        opacity: 1,
        intGridCsv: [0, 1, 0, 0],
      },
      {
        __identifier: 'Tiles',
        __cWid: 2,
        __cHei: 2,
        __gridSize: 16,
        visible: true,
        opacity: 1,
        gridTiles: [{ px: [0, 16], t: 4 }],
      },
    ],
  };

  const map = TileMap.fromLDtk(ldtkLevel, { '5': 'floorTile' });
  assert.equal(map.Config.columns, 2);
  assert.equal(map.Config.tileWidth, 16);
  assert.equal(map.getTile('Tiles', 0, 1), 5); // t + 1
  assert.equal(map.getTile('Collisions', 1, 0), 1);
  assert.equal(map.isWalkable('Collisions', 1, 0, [1]), false);
});
