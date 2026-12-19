import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attachPlayProfiler } from '../play-profiler.mjs';

test('Play profiler measures hooks, bounds samples and restores owned wrappers', () => {
  let clock = 0;
  const scene = { Id: 'farm', onUpdate() { clock += 3; }, onDraw() { clock += 5; } };
  const game = { step() { this.onUpdate(); this.onDraw(); }, onUpdate() { scene.onUpdate(); }, onDraw() { scene.onDraw(); } };
  const originalStep = game.step, originalUpdate = scene.onUpdate;
  const profiler = attachPlayProfiler(game, [scene], () => clock);
  for (let index = 0; index < 305; index++) game.step();
  const frame = profiler.report().find(item => item.label === 'frame');
  const update = profiler.report().find(item => item.label === 'scene:farm update');
  assert.deepEqual(frame, { label: 'frame', count: 300, average: 8, maximum: 8 });
  assert.deepEqual(update, { label: 'scene:farm update', count: 300, average: 3, maximum: 3 });
  profiler.reset(); assert.deepEqual(profiler.report(), []);
  profiler.dispose(); assert.equal(game.step, originalStep); assert.equal(scene.onUpdate, originalUpdate);
});
