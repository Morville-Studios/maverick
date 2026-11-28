import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CollisionBox,
  CollisionSets,
  Game,
  GameElement,
  GameLog,
  GameLogLevels,
  SystemPerformance,
} from '../src';

class BoxElement extends GameElement {
  onUpdate(_game: Game, _timeDelta: number): void {}
  onDraw(_game: Game, _timeDelta: number): void {}
}

function makeElement(name: string, x: number, y: number, width: number, height: number, active = true) {
  const logger = new GameLog('test', GameLogLevels.warn);
  const collisions = new CollisionSets();
  collisions.Active = active;
  const el = new BoxElement(logger, { name, pos: { x, y }, collisions });
  collisions.addBox(new CollisionBox(el, { xOffset: 0, yOffset: 0, width, height, color: '#0f0' }));
  return el;
}

test('GameElement preserves passed collisions', () => {
  const el = makeElement('a', 0, 0, 10, 10, true);
  assert.equal(el.Config.collisions?.Active, true);
  assert.equal(el.Config.collisions?.Boxes.length, 1);
});

test('CollisionSets detects edge-crossing overlap with no corners inside', () => {
  // Horizontal bar: x [0..100], y [40..60]
  const horizontal = makeElement('h', 0, 40, 100, 20, true);
  // Vertical bar: x [40..60], y [0..100]
  const vertical = makeElement('v', 40, 0, 20, 100, true);

  assert.equal(horizontal.Config.collisions!.collidesWithElement(vertical), true);
  assert.equal(vertical.Config.collisions!.collidesWithElement(horizontal), true);
});

test('CollisionSets returns false when separated or inactive', () => {
  const a = makeElement('a', 0, 0, 10, 10, true);
  const b = makeElement('b', 20, 0, 10, 10, true);
  assert.equal(a.Config.collisions!.collidesWithElement(b), false);

  const c = makeElement('c', 5, 5, 10, 10, false);
  assert.equal(a.Config.collisions!.collidesWithElement(c), false);
});
