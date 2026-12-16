import test from 'node:test';
import assert from 'node:assert/strict';
import { Camera2D, Game, GameElement, GameLog, GameLogLevels, ManagedTileMap, PrefabRegistry, Scene, SceneSerializer } from '../src';

class TestGame extends Game { onReady(): void {} onDisengaged(): void {} }
class Actor extends GameElement {
  onUpdate(): void {}
  onDraw(): void { (this.State.order as string[]).push(this.Config.name); }
}

function map(): ManagedTileMap {
  return new ManagedTileMap({ schemaVersion: 2, id: 'raised', orientation: 'isometric', columns: 2, rows: 2,
    tileWidth: 64, tileHeight: 32, origin: { x: 160, y: 16 }, elevationStepPixels: 16,
    elevationSteps: [0, 1, 0, 0], palette: [{ id: 'ground', sprite: 'ground', solid: false }],
    layers: [{ id: 'base', visible: true, alpha: 1, collisionEnabled: false,
      data: ['ground', 'ground', 'ground', 'ground'] }] });
}

test('v2 managed map projects raised cells and scene footprint occupancy stays separate from terrain', () => {
  const logger = new GameLog('raised', GameLogLevels.warn);
  const scene = new Scene(logger, { id: 'level', depthSort: true });
  scene.setMap(map());
  scene.registerObjectDefinition({ schemaVersion: 1, id: 'actor', footprint: [
    { dx: 0, dy: 0, solid: true, interaction: false },
    { dx: 1, dy: 0, solid: false, interaction: true },
    { dx: 1, dy: 1, solid: true, interaction: false },
  ] });
  const prefabs = new PrefabRegistry();
  prefabs.register('actor', (log, config, state) => new Actor(log, config, state));
  const authored = { version: 2, id: 'level', elements: [{ name: 'building', type: 'actor',
    pos: { x: 0, y: 0 }, size: { width: 64, height: 64, scale: 1 }, zIndex: 0,
    gridPlacement: { col: 1, row: 0, quarterTurns: 0 }, state: {} }] };
  assert.throws(() => SceneSerializer.populate(scene, authored, prefabs), /extends outside/);
  authored.elements[0].gridPlacement = { col: 0, row: 0, quarterTurns: 2 };
  assert.throws(() => SceneSerializer.populate(scene, authored, prefabs), /extends outside/);
  authored.elements[0].gridPlacement = { col: 0, row: 0, quarterTurns: 0 };
  SceneSerializer.populate(scene, authored, prefabs);
  assert.deepEqual(scene.Elements.All[0].Config.pos, { x: 160, y: 32 });
  assert.deepEqual(scene.Map!.tileToWorld(1, 0), { x: 192, y: 16 });
  assert.deepEqual(scene.Map!.worldToTile(192, 32), { x: 1, y: 0 });
  assert.equal(scene.Map!.isWalkable(0, 0), true);
  assert.equal(scene.isCellTraversable(0, 0), false);
  assert.deepEqual(scene.occupantsAt(1, 0), [{ name: 'building', solid: false, interaction: true }]);
  assert.equal(scene.isCellTraversable(1, 0), true);
  assert.equal(scene.isCellTraversable(0, 0, 'building'), true);
  assert.equal(SceneSerializer.serialize(scene).version, 2);
});

test('raised scene pass interleaves actors by ground anchor and draws foreground last', () => {
  const order: string[] = [];
  const game = new TestGame({ name: 'raised-order' });
  const scene = new Scene(game.Logger, { id: 'order' });
  const raised = map();
  raised.drawGroundCell = (col, row) => { order.push(`tile:${col},${row}`); };
  raised.drawForeground = () => { order.push('foreground'); };
  scene.setMap(raised);
  scene.Elements.add(new Actor(game.Logger, { name: 'middle', pos: { x: 0, y: 36 } }, { order }));
  scene.Elements.add(new Actor(game.Logger, { name: 'front', pos: { x: 0, y: 100 } }, { order }));
  scene.onDraw(game, 0);
  assert.ok(order.indexOf('tile:0,0') < order.indexOf('middle'));
  assert.ok(order.indexOf('middle') < order.indexOf('tile:1,1'));
  assert.ok(order.indexOf('tile:1,1') < order.indexOf('front'));
  assert.equal(order.at(-1), 'foreground');
});

test('grid steps keep visual anchors and footprint occupancy aligned for nearby interaction', () => {
  const game = new TestGame({ name: 'grid-actions' });
  const scene = new Scene(game.Logger, { id: 'market' });
  scene.setMap(new ManagedTileMap({ schemaVersion: 1, id: 'market-map', orientation: 'isometric',
    columns: 4, rows: 4, tileWidth: 64, tileHeight: 32, origin: { x: 160, y: 16 },
    palette: [{ id: 'grass', sprite: 'grass', solid: false }],
    layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: true, data: Array(16).fill('grass') }] }));
  scene.registerObjectDefinition({ schemaVersion: 1, id: 'walker', footprint: [{ dx: 0, dy: 0, solid: true, interaction: false }] });
  scene.registerObjectDefinition({ schemaVersion: 1, id: 'shop', footprint: [{ dx: 0, dy: 0, solid: true, interaction: true }] });
  const add = (name: string, type: string, col: number, row: number) => scene.Elements.add(new Actor(game.Logger,
    { name, type, pos: scene.Map!.groundAnchor(col, row), gridPlacement: { col, row, quarterTurns: 0 } }));
  add('hero', 'walker', 0, 0); add('shop', 'shop', 2, 1); add('wall', 'walker', 2, 0);
  assert.equal(scene.canInteractGrid('hero', 'shop'), false);
  assert.equal(scene.tryMoveGridObject('hero', 1, 0), true);
  assert.equal(scene.tryMoveGridObject('hero', 1, 0), false, 'solid footprint blocks the destination');
  assert.deepEqual(scene.Elements.get('hero').Config.gridPlacement, { col: 1, row: 0, quarterTurns: 0 });
  assert.deepEqual(scene.Elements.get('hero').Config.pos, scene.Map!.groundAnchor(1, 0));
  assert.equal(scene.tryMoveGridObject('hero', 0, 1), true);
  assert.equal(scene.canInteractGrid('hero', 'shop'), true);
  assert.equal(scene.isCellTraversable(1, 1), false, 'occupancy moved with the actor');
});

test('scene camera transforms raised world pass and screen-to-surface picking', () => {
  const logger = new GameLog('raised-camera', GameLogLevels.warn);
  const scene = new Scene(logger, { id: 'camera' });
  const raised = map();
  const calls: string[] = [];
  raised.drawGroundCell = () => { calls.push('ground'); };
  raised.drawForeground = () => { calls.push('foreground'); };
  scene.setMap(raised);
  const camera = new Camera2D({ viewportWidth: 640, viewportHeight: 360, x: 120, y: 64, zoom: 2 });
  scene.setCamera(camera);
  const screen = camera.worldToScreen({ x: 192, y: 24 });
  assert.deepEqual(scene.pickMapSurface(screen.x, screen.y), { col: 1, row: 0, elevationSteps: 1, surface: 'top' });
  const game = { Viewport: { beginCamera: (actual: Camera2D) => { assert.equal(actual, camera); calls.push('begin'); },
    endCamera: () => { calls.push('end'); } }, Sprites: {} } as unknown as Game;
  scene.onDraw(game, 0);
  assert.deepEqual(calls, ['begin', 'ground', 'ground', 'ground', 'ground', 'foreground', 'end']);
  raised.drawGroundCell = () => { throw new Error('draw failure'); };
  assert.throws(() => scene.onDraw(game, 0), /draw failure/);
  assert.equal(calls.at(-1), 'end');
});
