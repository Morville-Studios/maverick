import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sliceSpriteGrid } from '../sprite-grid.mjs';

test('uniform grid slicing respects margins, gaps, complete cells and stable IDs', () => {
  const frames = sliceSpriteGrid({ width: 103, height: 71 },
    { prefix: 'walk', frameWidth: 30, frameHeight: 30, marginX: 3, marginY: 2, gapX: 4, gapY: 3 });
  assert.deepEqual(frames.map(frame => [frame.id, frame.rect.x, frame.rect.y]), [
    ['walk-1-1', 3, 2], ['walk-1-2', 37, 2], ['walk-1-3', 71, 2],
    ['walk-2-1', 3, 35], ['walk-2-2', 37, 35], ['walk-2-3', 71, 35],
  ]);
  assert.deepEqual(frames[0].pivot, { x: 0, y: 0 });
  assert.deepEqual(frames[0].regions, []);
});

test('grid slicing rejects collisions and invalid dimensions before caller mutation', () => {
  const image = { width: 64, height: 32 };
  const options = { prefix: 'idle', frameWidth: 32, frameHeight: 32 };
  const existing = ['idle-1-2'];
  assert.throws(() => sliceSpriteGrid(image, options, existing), /already exists: idle-1-2/);
  assert.deepEqual(existing, ['idle-1-2']);
  assert.throws(() => sliceSpriteGrid(image, { ...options, frameWidth: 0 }), /whole nonnegative pixels/);
  assert.throws(() => sliceSpriteGrid(image, { ...options, gapX: 0.5 }), /whole nonnegative pixels/);
  assert.throws(() => sliceSpriteGrid(image, { ...options, frameWidth: 128 }), /No complete grid frame/);
  assert.throws(() => sliceSpriteGrid({ width: 544, height: 544 }, { ...options, frameWidth: 32 }), /at most 256 frames/);
});
