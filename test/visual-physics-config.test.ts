import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, ManagedVisualElement, PrefabRegistry, Scene, SceneSerializer, isVisualPhysicsConfig } from '../src';

test('visual physics accepts the same settings for runtime and saved scenes', () => {
  const log = new GameLog('physics', GameLogLevels.warn);
  const prefabs = new PrefabRegistry();
  prefabs.register('box', (logger, config) => new ManagedVisualElement(logger, config));
  const scene = new Scene(log, { id: 'live' });
  scene.Elements.add(new ManagedVisualElement(log, { name: 'actor' }));
  const saved = new Scene(log, { id: 'saved' });
  for (const config of [[], true, null, { unknown: 1 }, { vx: Infinity }, { frictionX: -1 },
    { bounce: 1.1 }, { solidMask: 0.5 }, { solidMask: 2 ** 32 }]) {
    assert.equal(isVisualPhysicsConfig(config), false);
    assert.throws(() => scene.addVisualPhysics('actor', config as any), /invalid visual physics/);
    assert.throws(() => SceneSerializer.populate(saved, { version: 2, id: 'saved',
      elements: [{ name: 'actor', type: 'box', visualPhysics: config }] }, prefabs), /invalid visual physics/);
  }
  const valid = { gravityY: -1, bounce: 1, solidMask: 0xffffffff };
  assert.ok(isVisualPhysicsConfig(valid));
  scene.addVisualPhysics('actor', valid);
});
