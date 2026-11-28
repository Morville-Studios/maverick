import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, SpriteManager } from '../src';

test('SpriteManager tracks ready/error states and validates sprite lookups', async () => {
  const prevImage = (globalThis as any).Image;

  class FakeImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    complete = false;
    naturalWidth = 0;
    private _src = '';
    set src(value: string) {
      this._src = value;
      queueMicrotask(() => {
        if (value.includes('fail')) {
          this.onerror?.();
        } else {
          this.complete = true;
          this.naturalWidth = 32;
          this.onload?.();
        }
      });
    }
    get src() {
      return this._src;
    }
  }

  (globalThis as any).Image = FakeImage;

  try {
    const logger = new GameLog('test', GameLogLevels.warn);
    const sprites = new SpriteManager(logger);

    sprites.addSource('hero', 'hero.png');
    assert.equal(sprites.getSourceState('hero'), 'loading');
    assert.equal(sprites.getSource('hero'), null);

    await sprites.preload('hero');
    assert.equal(sprites.getSourceState('hero'), 'ready');
    assert.notEqual(sprites.getSource('hero'), null);

    sprites.addSource('broken', 'fail.png');
    await assert.rejects(() => sprites.preload('broken'), /Failed to load/);
    assert.equal(sprites.getSourceState('broken'), 'error');
    assert.equal(sprites.getSource('broken'), null);

    assert.throws(() => sprites.getSourceState('unknown'), /does not exist/);
    assert.throws(() => sprites.getSprite('unknown'), /does not exist/);
  } finally {
    (globalThis as any).Image = prevImage;
  }
});
