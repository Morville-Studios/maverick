import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createManagedLighting, validateManagedLighting } from '../src';

test('authored lighting validates and produces independent renderer state', () => {
  const source = { format: 'maverick-lighting-v1', ambientColor: '#112233', ambientAlpha: 0.5, lights: [{ id: 'torch', x: 10, y: 20, radius: 50, intensity: 0.8, color: '#ffcc88' }] };
  const renderer = createManagedLighting(source);
  assert.equal(renderer.ambientAlpha, 0.5); assert.equal(renderer.Lights[0].id, 'torch');
  source.lights[0].radius = 4; assert.equal(renderer.Lights[0].radius, 50);
  assert.throws(() => validateManagedLighting({ ...source, lights: [source.lights[0], source.lights[0]] }), /Invalid scene light/);
  assert.throws(() => validateManagedLighting({ ...source, ambientAlpha: 2 }), /Invalid scene lighting/);
});
