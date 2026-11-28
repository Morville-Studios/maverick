import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AssetManifestLoader,
  Easing,
  Game,
  GameLog,
  GameLogLevels,
  SaveManager,
  Signal,
  SoundMixer,
  SpriteManager,
} from '../src';

class StepManagersGame extends Game {
  onReady(): void {}
  onDisengaged(): void {}
}

test('Game.Input tracks action pressed/justPressed/justReleased per fixed step', () => {
  const game = new StepManagersGame({ name: 'InputActions', viewport: { fps: 60 } });
  game.Input.bindAction('jump', [' ', 'ArrowUp']);
  game.start();
  try {
    game.Input.setKeyState(' ', true);
    game.step(1 / 60);
    assert.equal(game.Input.isActionPressed('jump'), true);
    assert.equal(game.Input.isActionJustPressed('jump'), true);
    assert.equal(game.Input.isActionJustReleased('jump'), false);

    game.step(1 / 60);
    assert.equal(game.Input.isActionPressed('jump'), true);
    assert.equal(game.Input.isActionJustPressed('jump'), false);

    game.Input.setKeyState(' ', false);
    game.step(1 / 60);
    assert.equal(game.Input.isActionPressed('jump'), false);
    assert.equal(game.Input.isActionJustReleased('jump'), true);
  } finally {
    game.terminate();
  }
});

test('Game.Input supports gamepad button bindings and Game tracks IsFocused', () => {
  const game = new StepManagersGame({ name: 'GamepadFocus', viewport: { fps: 60 } });
  game.Input.bindAction('confirm', [{ gamepadButton: 0 }]);
  game.start();
  try {
    assert.equal(game.IsFocused, false);
    game.Input.setGamepadButtonState(0, true, 0);
    game.step(1 / 60);
    assert.equal(game.Input.isActionPressed('confirm'), true);
    assert.equal(game.Input.isActionJustPressed('confirm'), true);

    game.Input.setGamepadButtonState(0, false, 0);
    game.step(1 / 60);
    assert.equal(game.Input.isActionPressed('confirm'), false);
    assert.equal(game.Input.isActionJustReleased('confirm'), true);
  } finally {
    game.terminate();
  }
});

test('Game.Timers, Game.Tweens, and Signal<T> work deterministically and respect pause', () => {
  const game = new StepManagersGame({ name: 'TimersTweens', viewport: { fps: 10 } });
  let afterCount = 0;
  let everyCount = 0;
  let tweenDone = false;
  const obj = { x: 0 };

  const sig = new Signal<number>();
  const received: number[] = [];
  const off = sig.connect((v) => received.push(v));
  sig.emit(42);
  off();
  sig.emit(99);
  assert.deepEqual(received, [42]);

  game.start();
  try {
    game.Timers.after(0.2, () => {
      afterCount += 1;
    });
    const recurId = game.Timers.every(0.1, () => {
      everyCount += 1;
    });
    game.Tweens.to(obj, { x: 100 }, 0.2, Easing.linear, () => {
      tweenDone = true;
    });

    game.step(0.1);
    assert.equal(everyCount, 1);
    assert.equal(afterCount, 0);
    assert.ok(Math.abs(obj.x - 50) < 0.001);

    // Pausing stops timers and tweens
    game.pause();
    game.step(0.1);
    assert.equal(everyCount, 1);

    game.pause();
    game.step(0.1);
    assert.equal(afterCount, 1);
    assert.equal(everyCount, 2);
    assert.equal(obj.x, 100);
    assert.equal(tweenDone, true);

    assert.equal(game.Timers.cancel(recurId), true);
  } finally {
    game.terminate();
  }
});

test('SaveManager migrates versions and AssetManifestLoader reports progress', async () => {
  const saves = new SaveManager('ekonomiya', 2);
  // Seed legacy v1 save
  const legacyKey = 'ekonomiya:save:slot1';
  (saves as any)._storage.setItem(
    legacyKey,
    JSON.stringify({ version: 1, savedAt: '2026-01-01T00:00:00Z', data: { gold: 50 } })
  );

  const migrated = saves.load<{ gold: number; rank: string }>('slot1', {
    1: (d) => ({ ...d, rank: 'merchant' }),
  });
  assert.equal(migrated?.version, 2);
  assert.deepEqual(migrated?.data, { gold: 50, rank: 'merchant' });

  saves.save('slot2', { gold: 999, rank: 'tycoon' });
  assert.equal(saves.load<{ gold: number }>('slot2')?.data.gold, 999);
  saves.delete('slot2');
  assert.equal(saves.load('slot2'), null);

  // AssetManifestLoader with mocked Image
  const prevImage = (globalThis as any).Image;
  class ReadyImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    complete = true;
    naturalWidth = 16;
    src = '';
  }
  (globalThis as any).Image = ReadyImage;
  try {
    const logger = new GameLog('test', GameLogLevels.warn);
    const sprites = new SpriteManager(logger);
    const sounds = new SoundMixer(logger, 1);
    const progressEvents: number[] = [];

    const result = await AssetManifestLoader.load(
      { images: { hero: 'hero.png', tile: 'tile.png' }, sounds: { click: 'click.wav' } },
      sprites,
      sounds,
      (p) => progressEvents.push(p.progress)
    );

    assert.equal(result.loaded, 3);
    assert.equal(result.total, 3);
    assert.equal(result.progress, 1);
    assert.equal(progressEvents.length, 3);
  } finally {
    (globalThis as any).Image = prevImage;
  }
});
