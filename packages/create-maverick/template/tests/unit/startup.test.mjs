import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Game, Scene } from '@morvillestudios/maverick';

test('Maverick loads and the initial scene belongs to this game', () => {
  assert.equal(typeof Game.prototype.launch, 'function');
  assert.equal(typeof Scene, 'function');
  const index = JSON.parse(readFileSync(new URL('../../maverick.project.json', import.meta.url), 'utf8'));
  assert.ok(index.resources.some(({ kind, id }) => kind === 'scene' && id === index.startupSceneId));
});
