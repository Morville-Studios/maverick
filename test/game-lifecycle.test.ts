import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, SystemPerformance } from '../src';

class TestGame extends Game {
  readyCount = 0;
  disengagedCount = 0;

  onReady(): void {
    this.readyCount += 1;
  }
  onDisengaged(): void {
    this.disengagedCount += 1;
  }
  onUpdate(_timeDelta: number): void {}
  onDraw(_timeDelta: number, _sysPerf: SystemPerformance): void {}
}

test('Game constructs safely in non-DOM environment and cleans up start/terminate', () => {
  const game = new TestGame({ name: 'Headless' });

  game.start();
  assert.equal(game.readyCount, 1);
  assert.equal(game.IsLoopActive, true);

  game.start();
  assert.equal(game.readyCount, 2);
  assert.equal(game.IsLoopActive, true);

  game.terminate();
  assert.equal(game.disengagedCount, 1);
  assert.equal(game.IsLoopActive, false);
});

test('Game mount and unmount manage DOM listeners cleanly', () => {
  const listeners: Record<string, Set<Function>> = {};
  const docListeners: Record<string, Set<Function>> = {};

  const fakeCanvas = {
    width: 0,
    height: 0,
    style: {} as Record<string, string>,
    tabIndex: 0,
    parentNode: null as unknown,
    commands: () => ({} as CanvasRenderingContext2D),
    getBoundingClientRect: () => ({ left: 10, top: 20 }),
    addEventListener: (ev: string, fn: Function) => {
      (listeners[ev] ??= new Set()).add(fn);
    },
    removeEventListener: (ev: string, fn: Function) => {
      listeners[ev]?.delete(fn);
    },
  };

  const prevDoc = (globalThis as any).document;
  const prevCanvas = (globalThis as any).HTMLCanvasElement;

  class FakeCanvas {}
  Object.setPrototypeOf(fakeCanvas, FakeCanvas.prototype);

  (globalThis as any).HTMLCanvasElement = FakeCanvas;
  (globalThis as any).document = {
    hidden: false,
    addEventListener: (ev: string, fn: Function) => {
      (docListeners[ev] ??= new Set()).add(fn);
    },
    removeEventListener: (ev: string, fn: Function) => {
      docListeners[ev]?.delete(fn);
    },
  };

  try {
    const game = new TestGame({ name: 'Mounted' });
    game.mount(fakeCanvas as unknown as HTMLCanvasElement);

    assert.equal(listeners['click']?.size, 1);
    assert.equal(listeners['mousedown']?.size, 1);
    assert.equal(docListeners['visibilitychange']?.size, 1);
    assert.equal(game.Viewport.Canvas, fakeCanvas as unknown as HTMLCanvasElement);

    // Re-mounting should clean up previous listeners before re-attaching
    game.mount(fakeCanvas as unknown as HTMLCanvasElement);
    assert.equal(listeners['click']?.size, 1);
    assert.equal(docListeners['visibilitychange']?.size, 1);

    game.unmount();
    assert.equal(listeners['click']?.size, 0);
    assert.equal(listeners['mousedown']?.size, 0);
    assert.equal(listeners['keydown']?.size, 0);
    assert.equal(docListeners['visibilitychange']?.size, 0);
    assert.equal(game.Viewport.Canvas, null);
    assert.equal(game.IsLoopActive, false);
  } finally {
    (globalThis as any).document = prevDoc;
    (globalThis as any).HTMLCanvasElement = prevCanvas;
  }
});
