import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attachSceneBreakpoints } from '../play-breakpoints.mjs';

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
