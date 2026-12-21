import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attachSceneBreakpoints, sceneHookLines } from '../play-breakpoints.mjs';

test('scene update breakpoint pauses after the selected hook and restores it', () => {
  const events = [];
  const scene = { Id: 'farm', onUpdate(value) { events.push(`update:${value}`); return 42; } };
  const game = { step(value) { const result = scene.onUpdate(value); events.push('frame-end'); return result; } };
  const original = scene.onUpdate, originalStep = game.step; let enabled = false;
  const dispose = attachSceneBreakpoints(game, [scene], id => enabled && id === 'farm', id => events.push(`break:${id}`));
  assert.equal(game.step(1), 42); enabled = true; assert.equal(game.step(2), 42);
  assert.deepEqual(events, ['update:1', 'frame-end', 'update:2', 'frame-end', 'break:farm']);
  dispose(); dispose(); assert.equal(scene.onUpdate, original); assert.equal(game.step, originalStep);
});

test('source lines ignore quoted examples, comments and calls', () => {
  const source = [
    '/* onUpdate()',
    'onDraw() */',
    "const text = 'onDraw()';",
    'class Test extends Scene {',
    '  public override onDraw(game: Game) {',
    '    super.onUpdate(game);',
    '  }',
    '}',
  ].join('\n');
  assert.deepEqual(sceneHookLines(source), { draw: 5 });
});

test('draw selection works without an update, pauses once and restores inherited hooks', () => {
  let calls = 0;
  class Stage { onDraw() { calls++; } }
  const scene = new Stage(); scene.Id = 'farm';
  const hits = [];
  const game = { step(draw) { if (draw) { scene.onDraw(); scene.onDraw(); } } };
  const dispose = attachSceneBreakpoints(game, [scene], key => key === 'farm:draw', (id, phase) => hits.push([id, phase, calls]));
  game.step(false); game.step(true); game.step(false);
  assert.deepEqual(hits, [['farm', 'draw', 2]]);
  dispose();
  assert.equal(Object.hasOwn(scene, 'onDraw'), false);
});
