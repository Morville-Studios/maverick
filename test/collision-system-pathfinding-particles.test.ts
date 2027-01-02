import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CollisionBox,
  CollisionSets,
  CollisionSystem,
  Game,
  GameElement,
  GameLog,
  GameLogLevels,
  GridPathfinder,
  ParticleEmitter,
  GameViewport,
  SpriteManager,
} from '../src';

class ColliderElement extends GameElement {
  onUpdate(_game: Game, _timeDelta: number): void {}
  onDraw(_game: Game, _timeDelta: number): void {}
}

function makeCollider(name: string, x: number, y: number, w: number, h: number, layer = 1, mask = 0xffffffff) {
  const logger = new GameLog('test', GameLogLevels.warn);
  const col = new CollisionSets(layer, mask);
  col.Active = true;
  const el = new ColliderElement(logger, { name, pos: { x, y }, collisions: col });
  col.addBox(new CollisionBox(el, { xOffset: 0, yOffset: 0, width: w, height: h, color: '#0f0' }));
  return el;
}

test('CollisionSystem dispatches enter/stay/exit, respects layer/mask, and supports raycast/queries', () => {
  const sys = new CollisionSystem(64);
  const events: string[] = [];

  const player = makeCollider('player', 0, 0, 20, 20, 0b001, 0b010); // layer 1, collides with layer 2
  const enemy = makeCollider('enemy', 10, 10, 20, 20, 0b010, 0b001); // layer 2, collides with layer 1
  const ghost = makeCollider('ghost', 10, 10, 20, 20, 0b100, 0b100); // layer 4, does not collide with player

  player.Config.collisions!.onCollisionEnter = (o) => events.push(`enter:${o.Config.name}`);
  player.Config.collisions!.onCollisionStay = (o) => events.push(`stay:${o.Config.name}`);
  player.Config.collisions!.onCollisionExit = (o) => events.push(`exit:${o.Config.name}`);

  const list = [player, enemy, ghost];
  sys.step(list);
  assert.deepEqual(events, ['enter:enemy']);

  sys.step(list);
  assert.deepEqual(events, ['enter:enemy', 'stay:enemy']);

  enemy.Config.pos!.x = 100;
  sys.step(list);
  assert.deepEqual(events, ['enter:enemy', 'stay:enemy', 'exit:enemy']);

  assert.equal(sys.queryPoint(list, 5, 5, 0b001).length, 1);
  assert.equal(sys.queryRect(list, { x: 95, y: 5, width: 10, height: 10 }, 0b010).length, 1);

  const hit = sys.raycast(list, 0, 15, 1, 0, 200, 0b010);
  assert.equal(hit?.element.Config.name, 'enemy');
  assert.equal(hit?.distance, 100);
});

test('GridPathfinder finds shortest path around obstacles', () => {
  // 4x4 grid with wall at (1,0), (1,1), (1,2)
  const blocked = new Set(['1,0', '1,1', '1,2']);
  const path = GridPathfinder.findPath(
    { x: 0, y: 0 },
    { x: 2, y: 0 },
    {
      columns: 4,
      rows: 4,
      isWalkable: (x, y) => !blocked.has(`${x},${y}`),
    }
  );
  assert.ok(path.length > 0);
  assert.deepEqual(path[0], { x: 0, y: 0 });
  assert.deepEqual(path[path.length - 1], { x: 2, y: 0 });
  assert.equal(path.some((p) => blocked.has(`${p.x},${p.y}`)), false);

  // Completely blocked goal returns empty path
  const noPath = GridPathfinder.findPath(
    { x: 0, y: 0 },
    { x: 1, y: 1 },
    { columns: 4, rows: 4, isWalkable: (x, y) => !blocked.has(`${x},${y}`) }
  );
  assert.deepEqual(noPath, []);
});

test('ParticleEmitter spawns, updates, draws, and expires particles', () => {
  const emitter = new ParticleEmitter({ maxParticles: 10, lifetime: 0.5 });
  emitter.emit(50, 60, 5);
  assert.equal(emitter.ActiveCount, 5);

  const rects: number[][] = [];
  const fakeCtx: Record<string, any> = {
    globalAlpha: 1,
    fillStyle: '',
    setTransform: () => {},
    fillRect: (...args: number[]) => rects.push(args),
  };
  const fakeCanvas = { width: 0, height: 0, commands: () => fakeCtx } as unknown as HTMLCanvasElement;
  const logger = new GameLog('test', GameLogLevels.warn);
  const viewport = new GameViewport(new SpriteManager(logger), logger, { width: 200, height: 200, dpr: 1 });
  viewport.attachCanvas(fakeCanvas);

  emitter.update(0.25);
  emitter.draw(viewport);
  assert.equal(rects.length, 5);

  emitter.update(0.3);
  assert.equal(emitter.ActiveCount, 0);
});
