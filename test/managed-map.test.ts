import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Camera2D, Game, GameElement, GameLog, GameLogLevels, ManagedMapData, ManagedTileMap, Scene } from '../src';

function mapData(orientation: 'orthogonal' | 'isometric' = 'isometric'): ManagedMapData {
  return { schemaVersion: 1, id: 'courtyard', orientation, columns: 3, rows: 2,
    tileWidth: 64, tileHeight: orientation === 'isometric' ? 32 : 64, origin: { x: 160, y: 16 },
    palette: [{ id: 'grass', sprite: 'grass', solid: false }, { id: 'stone', sprite: 'stone', solid: true }],
    layers: [
      { id: 'ground', visible: true, alpha: 1, collisionEnabled: false, data: ['grass', 'grass', 'grass', 'grass', 'grass', 'grass'] },
      { id: 'walls', visible: true, alpha: 1, collisionEnabled: true, data: [null, 'stone', null, null, null, null] },
    ] };
}

test('managed map projects orthogonal and isometric cells with origin and deterministic edge ownership', () => {
  const ortho = new ManagedTileMap(mapData('orthogonal'));
  assert.deepEqual(ortho.tileToWorld(2, 1), { x: 288, y: 80 });
  assert.deepEqual(ortho.worldToTile(288, 80), { x: 2, y: 1 });
  assert.deepEqual(ortho.worldToTile(159, 16), { x: -1, y: 0 });
  const iso = new ManagedTileMap(mapData());
  assert.deepEqual(iso.tileToWorld(0, 0), { x: 160, y: 16 });
  assert.deepEqual(iso.worldToTile(160, 32), { x: 0, y: 0 });
  assert.deepEqual(iso.worldToTile(192, 32), { x: 1, y: 0 });
  assert.deepEqual(iso.worldToTile(128, 32), { x: 0, y: 1 });
  assert.deepEqual(iso.worldToTile(96, 16), { x: -1, y: 1 });
  const camera = new Camera2D({ viewportWidth: 640, viewportHeight: 360, x: 100, y: 80, zoom: 1.5, rotation: Math.PI / 6 });
  const screen = camera.worldToScreen({ x: 160, y: 32 });
  const world = camera.screenToWorld(screen);
  assert.ok(Math.abs(world.x - 160) < 1e-8 && Math.abs(world.y - 32) < 1e-8);
  assert.deepEqual(iso.worldToTile(world.x, world.y), { x: 0, y: 0 });
});

test('managed map walkability checks all collision layers and rejects outside cells', () => {
  const map = new ManagedTileMap(mapData());
  assert.equal(map.isWalkable(0, 0), true);
  assert.equal(map.isWalkable(1, 0), false);
  assert.equal(map.isWalkable(-1, 0), false);
  assert.equal(map.isWalkable(3, 0), false);
  assert.equal(map.getTile('walls', 1, 0), 'stone');
  assert.equal(map.getTile('walls', 0, 0), null);
});

test('base scene draws managed ground map before indexed elements', () => {
  const events: string[] = [];
  const logger = new GameLog('map-scene', GameLogLevels.info);
  const scene = new Scene(logger, { id: 'courtyard' });
  scene.setMap(new ManagedTileMap(mapData()));
  class Actor extends GameElement {
    onUpdate(): void {}
    onDraw(): void { events.push('actor'); }
  }
  scene.Elements.add(new Actor(logger, { name: 'actor' }));
  const sprites = { hasSprite: () => false, getSource: () => ({ complete: true, naturalWidth: 64 }) };
  const context = { globalAlpha: 1, drawImage: () => events.push('tile') };
  const game = { Sprites: sprites, Viewport: { Canvas2DContext: context } } as unknown as Game;
  scene.onDraw(game, 0);
  assert.equal(events.at(-1), 'actor');
  assert.ok(events.includes('tile'));
});
