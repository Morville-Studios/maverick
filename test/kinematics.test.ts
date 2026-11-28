import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CollisionBox,
  CollisionSets,
  CollisionSystem,
  GameElement,
  GameLog,
  GameLogLevels,
  KinematicBody,
} from '../src';

class SolidActor extends GameElement {
  onUpdate(): void {}
  onDraw(): void {}
}

function makeBoxActor(
  logger: GameLog,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  layer: number,
  mask = 0xffffffff
): GameElement {
  const el = new SolidActor(logger, { name, pos: { x, y } });
  const col = new CollisionSets(layer, mask);
  col.Active = true;
  col.addBox(new CollisionBox(el, { xOffset: 0, yOffset: 0, width: w, height: h, color: '#0f0' }));
  el.Config.collisions = col;
  return el;
}

test('MAV-005: CollisionSystem.moveAndSlide slides along walls and walks smoothly across floor seams', () => {
  const logger = new GameLog('kin-slide', GameLogLevels.info);
  const cs = new CollisionSystem(64);
  const LAYER_PLAYER = 0b01;
  const LAYER_WALL = 0b10;

  const player = makeBoxActor(logger, 'player', 10, 80, 20, 20, LAYER_PLAYER, LAYER_WALL);
  const floor1 = makeBoxActor(logger, 'floor1', 0, 100, 50, 20, LAYER_WALL);
  const floor2 = makeBoxActor(logger, 'floor2', 50, 100, 50, 20, LAYER_WALL);
  const rightWall = makeBoxActor(logger, 'wall', 80, 40, 20, 60, LAYER_WALL);
  const trigger = makeBoxActor(logger, 'coin', 40, 80, 10, 10, 0b100); // not in LAYER_WALL

  const solids = [floor1, floor2, rightWall, trigger];

  // Walk right across floor1 -> floor2 seam while gravity pushes down
  const r1 = cs.moveAndSlide(player, solids, 45, 5);
  assert.equal(r1.onFloor, true);
  assert.equal(r1.onWallRight, false);
  assert.equal(r1.x, 55); // passed seam at x=50 without snagging
  assert.equal(r1.y, 80); // flush on floor y=100 (80 + 20)

  // Move diagonally into rightWall at x=80 while falling
  const r2 = cs.moveAndSlide(player, solids, 20, 10);
  assert.equal(r2.onWallRight, true);
  assert.equal(r2.onFloor, true);
  assert.equal(r2.x, 60); // stopped flush at x=80 - 20
  assert.equal(r2.y, 80);
});

test('MAV-005: KinematicBody applies gravity, friction, bounce, and prevents high-speed tunneling', () => {
  const logger = new GameLog('kin-body', GameLogLevels.info);
  const cs = new CollisionSystem(64);
  const LAYER_PLAYER = 0b01;
  const LAYER_WALL = 0b10;

  const ball = makeBoxActor(logger, 'ball', 10, 0, 16, 16, LAYER_PLAYER, LAYER_WALL);
  const thinFloor = makeBoxActor(logger, 'thinFloor', 0, 100, 100, 6, LAYER_WALL);

  const body = new KinematicBody({
    vx: 100,
    vy: 0,
    gravityY: 600,
    frictionX: 120,
    bounce: 0.5,
    maxSpeedY: 1200,
  });

  // High-speed step that would tunnel past a 6px-thick floor without substepping
  body.vy = 1000;
  const res = body.step(ball, [thinFloor], 0.2, cs);
  assert.equal(res.onFloor, true);
  assert.ok(ball.Config.pos!.y <= 84); // 100 - 16 (bounced upward from floor)
  assert.ok(res.vy < 0); // bounced upward
  assert.equal(res.vx, 76); // 100 - 120 * 0.2
});
