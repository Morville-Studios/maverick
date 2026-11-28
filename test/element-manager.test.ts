import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Game,
  GameElement,
  GameElementManager,
  GameLog,
  GameLogLevels,
  generateConfig,
} from '../src';

class DummyElement extends GameElement {
  updated = 0;
  drawn = 0;
  onUpdate(_game: Game, _timeDelta: number): void {
    this.updated += 1;
  }
  onDraw(_game: Game, _timeDelta: number): void {
    this.drawn += 1;
  }
}

test('generateConfig returns isolated nested pos and size objects', () => {
  const a = generateConfig({ name: 'a' });
  const b = generateConfig({ name: 'b' });
  a.pos!.x = 99;
  a.size!.width = 200;

  assert.equal(b.pos!.x, 0);
  assert.equal(b.size!.width, 10);
});

test('GameElementManager enforces unique names and supports remove/clear', () => {
  const logger = new GameLog('test', GameLogLevels.warn);
  const manager = new GameElementManager(logger);
  const e1 = new DummyElement(logger, { name: 'hero' });
  const e1Dup = new DummyElement(logger, { name: 'hero' });
  const e2 = new DummyElement(logger, { name: 'enemy' });

  manager.add(e1);
  assert.equal(manager.has('hero'), true);
  assert.equal(manager.get('hero'), e1);

  assert.throws(() => manager.add(e1Dup), /already exists/);

  manager.add(e2);
  assert.equal(manager.All.length, 2);

  assert.equal(manager.remove('hero'), true);
  assert.equal(manager.remove('hero'), false);
  assert.equal(manager.has('hero'), false);
  assert.throws(() => manager.get('hero'), /not found/);
  assert.equal(manager.All.length, 1);

  manager.clear();
  assert.equal(manager.All.length, 0);
});
