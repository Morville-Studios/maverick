import test from 'node:test';
import assert from 'node:assert/strict';
import {
  boxesOverlap,
  CollisionBox,
  CollisionSets,
  CollisionSystem,
  GameElement,
  GameLog,
  GameLogLevels,
} from '../src';

class PhysActor extends GameElement {
  onUpdate(): void {}
  onDraw(): void {}
}

function makeActor(
  logger: GameLog,
  name: string,
  x: number,
  y: number,
  boxCfg: Partial<{ width: number; height: number; oneWay: boolean; slope: 'left' | 'right'; radius: number }>
): GameElement {
  const el = new PhysActor(logger, { name, pos: { x, y } });
  const col = new CollisionSets(1, 1);
  col.Active = true;
  col.addBox(new CollisionBox(el, {
    xOffset: 0,
    yOffset: 0,
    width: boxCfg.width ?? 20,
    height: boxCfg.height ?? 20,
    color: '#0f0',
    oneWay: boxCfg.oneWay,
    slope: boxCfg.slope,
    radius: boxCfg.radius,
  }));
  el.Config.collisions = col;
  return el;
}

test('MAV-016: oneWay platform allows jumping up from below and lands on top', () => {
  const logger = new GameLog('oneway', GameLogLevels.info);
  const cs = new CollisionSystem(64);
  const player = makeActor(logger, 'hero', 20, 110, { width: 20, height: 20 });
  const ledge = makeActor(logger, 'ledge', 0, 100, { width: 100, height: 10, oneWay: true });

  // Jump upward from y=110 through ledge at y=100
  const up = cs.moveAndSlide(player, [ledge], 0, -40);
  assert.equal(up.onCeiling, false);
  assert.equal(player.Config.pos!.y, 70);

  // Fall back down onto ledge at y=100 (player bottom 90 -> 110 crosses top y=100)
  const down = cs.moveAndSlide(player, [ledge], 0, 20);
  assert.equal(down.onFloor, true);
  assert.equal(player.Config.pos!.y, 80); // 100 - 20
});

test('MAV-016: slope collider lifts actor smoothly up a 45-degree ramp', () => {
  const logger = new GameLog('slope', GameLogLevels.info);
  const cs = new CollisionSystem(64);
  const player = makeActor(logger, 'hero', 0, 80, { width: 20, height: 20 });
  // Ramp from (20, 100) bottom-left to (60, 60) top-right (40x40)
  const ramp = makeActor(logger, 'ramp', 20, 60, { width: 40, height: 40, slope: 'right' });

  // Walk right onto ramp (footX = x + 20 = 40 -> halfway up 40px ramp -> surfaceY = 80 -> pos.y = 60)
  const res = cs.moveAndSlide(player, [ramp], 20, 4);
  assert.equal(res.onFloor, true);
  assert.equal(player.Config.pos!.x, 20);
  assert.equal(player.Config.pos!.y, 60);
});

test('MAV-016: CircleCollider supports circle-vs-circle and circle-vs-AABB overlap', () => {
  const logger = new GameLog('circle', GameLogLevels.info);
  const c1 = makeActor(logger, 'c1', 0, 0, { width: 20, height: 20, radius: 10 });
  const c2 = makeActor(logger, 'c2', 18, 0, { width: 20, height: 20, radius: 10 });
  const c3 = makeActor(logger, 'c3', 25, 0, { width: 20, height: 20, radius: 10 });
  const box = makeActor(logger, 'box', 15, 15, { width: 20, height: 20 });

  assert.equal(boxesOverlap(c1.Config.collisions!.Boxes[0], c2.Config.collisions!.Boxes[0]), true);
  assert.equal(boxesOverlap(c1.Config.collisions!.Boxes[0], c3.Config.collisions!.Boxes[0]), false);
  // c1 center (10,10) radius 10 -> closest point on box [15..35, 15..35] is (15,15), dist^2 = 50 <= 100
  assert.equal(boxesOverlap(c1.Config.collisions!.Boxes[0], box.Config.collisions!.Boxes[0]), true);
});
