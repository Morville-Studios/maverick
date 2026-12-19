import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setSceneLight, removeSceneLight } from '../scene-lighting.mjs';

test('scene light authoring preserves metadata, replaces by ID and rejects invalid data', () => {
  const source = { id: 'scene', metadata: { custom: 'kept' }, elements: [] };
  const settings = { ambientColor: '#050814', ambientAlpha: 0.65 };
  const light = { id: 'lamp', x: 10, y: 20, radius: 60, color: '#ffcc88', intensity: 0.8 };
  const next = setSceneLight(source, settings, light);
  assert.equal(source.metadata.maverickLighting, undefined);
  assert.equal(next.metadata.custom, 'kept');
  const edited = setSceneLight(next, settings, { ...light, radius: 80 });
  assert.equal(edited.metadata.maverickLighting.lights.length, 1);
  assert.equal(edited.metadata.maverickLighting.lights[0].radius, 80);
  assert.deepEqual(removeSceneLight(edited, 'lamp').metadata.maverickLighting.lights, []);
  assert.throws(() => setSceneLight(source, settings, { ...light, radius: 0 }), /positive radius/);
  assert.throws(() => setSceneLight({ ...source, metadata: { maverickLighting: { legacy: true } } }, settings, light), /non-Maverick lighting/);
});
