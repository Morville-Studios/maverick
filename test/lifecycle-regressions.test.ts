import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, SystemPerformance, TimerManager, TweenManager } from '../src';

type FrameCallback = (timestamp: number) => void;

function installControlledAnimationFrames() {
  const previousRequest = (globalThis as any).requestAnimationFrame;
  const previousCancel = (globalThis as any).cancelAnimationFrame;
  const pending = new Map<number, FrameCallback>();
  let nextId = 1;
  let now = typeof performance !== 'undefined' ? performance.now() : Date.now();

  (globalThis as any).requestAnimationFrame = (callback: FrameCallback) => {
    const id = nextId++;
    pending.set(id, callback);
    return id;
  };
  (globalThis as any).cancelAnimationFrame = (id: number) => {
    pending.delete(id);
  };

  return {
    pending,
    runNext(deltaMilliseconds = 100) {
      const entry = pending.entries().next().value as [number, FrameCallback] | undefined;
      assert.ok(entry, 'expected a queued animation frame');
      pending.delete(entry[0]);
      now += deltaMilliseconds;
      entry[1](now);
    },
    restore() {
      (globalThis as any).requestAnimationFrame = previousRequest;
      (globalThis as any).cancelAnimationFrame = previousCancel;
    },
  };
}

function installControlledTimeouts() {
  const previousClock = Object.getOwnPropertyDescriptor(performance, 'now');
  let clock = 0;
  Object.defineProperty(performance, 'now', { configurable: true, value: () => clock });
  const previousRequest = (globalThis as any).requestAnimationFrame;
  const previousCancelFrame = (globalThis as any).cancelAnimationFrame;
  const previousSetTimeout = globalThis.setTimeout;
  const previousClearTimeout = globalThis.clearTimeout;
  const pending = new Map<number, () => void>();
  let nextId = 1;

  (globalThis as any).requestAnimationFrame = undefined;
  (globalThis as any).cancelAnimationFrame = undefined;
  (globalThis as any).setTimeout = (callback: () => void) => {
    const id = nextId++;
    pending.set(id, callback);
    return id;
  };
  (globalThis as any).clearTimeout = (id: number) => {
    pending.delete(id);
  };

  return {
    pending,
    runNext(elapsed = 100) {
      clock += elapsed;
      const entry = pending.entries().next().value as [number, () => void] | undefined;
      assert.ok(entry, 'expected a queued timeout');
      pending.delete(entry[0]);
      entry[1]();
    },
    restore() {
      (globalThis as any).requestAnimationFrame = previousRequest;
      (globalThis as any).cancelAnimationFrame = previousCancelFrame;
      if (previousClock) Object.defineProperty(performance, 'now', previousClock);
      else Reflect.deleteProperty(performance, 'now');
      (globalThis as any).setTimeout = previousSetTimeout;
      (globalThis as any).clearTimeout = previousClearTimeout;
    },
  };
}

class LifecycleGame extends Game {
  readyCount = 0;
  disengagedCount = 0;
  updateCount = 0;
  drawCount = 0;
  readyAction: (() => void) | null = null;
  disengagedAction: (() => void) | null = null;
  updateAction: (() => void) | null = null;

  onReady(): void {
    this.readyCount += 1;
    this.readyAction?.();
  }

  onDisengaged(): void {
    this.disengagedCount += 1;
    this.disengagedAction?.();
  }

  onUpdate(_timeDelta: number): void {
    this.updateCount += 1;
    this.updateAction?.();
  }

  onDraw(_timeDelta: number, _sysPerf: SystemPerformance): void {
    this.drawCount += 1;
  }
}

test('terminate remains authoritative when onDisengaged starts a nested run', () => {
  const frames = installControlledAnimationFrames();
  const game = new LifecycleGame({ name: 'DisengagedRestart' });
  game.disengagedAction = () => {
    if (game.disengagedCount === 1) game.start();
  };

  try {
    game.start();
    game.terminate();

    assert.equal(game.readyCount, 2);
    assert.equal(frames.pending.size, 0);
    assert.equal(game.IsLoopActive, false);
  } finally {
    game.disengagedAction = null;
    game.terminate();
    frames.restore();
  }
});

test('outer start does not resume when onReady terminates the run', () => {
  const frames = installControlledAnimationFrames();
  const game = new LifecycleGame({ name: 'ReadyTerminate' });
  game.readyAction = () => {
    if (game.readyCount === 1) game.terminate();
  };

  try {
    game.start();

    assert.equal(game.readyCount, 1);
    assert.equal(frames.pending.size, 0);
    assert.equal(game.IsLoopActive, false);
  } finally {
    game.readyAction = null;
    game.terminate();
    frames.restore();
  }
});

test('outer start preserves the scheduler generation created by nested start in onReady', () => {
  const frames = installControlledAnimationFrames();
  const game = new LifecycleGame({ name: 'ReadyRestart' });
  game.readyAction = () => {
    if (game.readyCount === 1) game.start();
  };

  try {
    game.start();

    assert.equal(game.readyCount, 2);
    assert.equal(frames.pending.size, 1);
    assert.equal(game.IsLoopActive, true);
  } finally {
    game.readyAction = null;
    game.terminate();
    frames.restore();
  }
});

test('terminate during an animation-frame update does not queue another frame', () => {
  const frames = installControlledAnimationFrames();
  const game = new LifecycleGame({ name: 'TerminateInFrame', viewport: { fps: 10 } });
  game.updateAction = () => game.terminate();

  try {
    game.start();
    assert.equal(frames.pending.size, 1);

    frames.runNext(150);

    assert.equal(game.updateCount, 1);
    assert.equal(frames.pending.size, 0);
    assert.equal(game.IsLoopActive, false);
  } finally {
    game.terminate();
    frames.restore();
  }
});

test('restart during an animation-frame update leaves exactly one scheduler generation', () => {
  const frames = installControlledAnimationFrames();
  const game = new LifecycleGame({ name: 'RestartInFrame', viewport: { fps: 10 } });
  game.updateAction = () => {
    if (game.updateCount === 1) game.start();
  };

  try {
    game.start();
    frames.runNext(150);

    assert.equal(game.readyCount, 2);
    assert.equal(frames.pending.size, 1);

    game.terminate();
    assert.equal(frames.pending.size, 0);
    assert.equal(game.IsLoopActive, false);
  } finally {
    game.terminate();
    frames.restore();
  }
});

test('timeout fallback starts on the same clock and carries fractional steps', () => {
  const timers = installControlledTimeouts();
  const game = new LifecycleGame({ name: 'TimeoutClock', viewport: { fps: 10 } });
  try {
    game.start();
    timers.runNext(40);
    assert.equal(game.updateCount, 0);
    timers.runNext(61);
    assert.equal(game.updateCount, 1);
  } finally {
    game.terminate();
    timers.restore();
  }
});

test('terminate during a timeout-fallback update does not queue another timeout', () => {
  const timeouts = installControlledTimeouts();
  const game = new LifecycleGame({ name: 'TerminateInTimeout', viewport: { fps: 10 } });
  game.updateAction = () => game.terminate();

  try {
    game.start();
    assert.equal(timeouts.pending.size, 1);

    timeouts.runNext();

    assert.equal(game.updateCount, 1);
    assert.equal(timeouts.pending.size, 0);
    assert.equal(game.IsLoopActive, false);
  } finally {
    game.terminate();
    timeouts.restore();
  }
});

test('restart during a timeout-fallback update leaves exactly one scheduler generation', () => {
  const timeouts = installControlledTimeouts();
  const game = new LifecycleGame({ name: 'RestartInTimeout', viewport: { fps: 10 } });
  game.updateAction = () => {
    if (game.updateCount === 1) game.start();
  };

  try {
    game.start();
    timeouts.runNext();

    assert.equal(game.readyCount, 2);
    assert.equal(timeouts.pending.size, 1);

    game.terminate();
    assert.equal(timeouts.pending.size, 0);
    assert.equal(game.IsLoopActive, false);
  } finally {
    game.terminate();
    timeouts.restore();
  }
});

test('failed mounted startup rolls back listeners, viewport, and an owned canvas', () => {
  const frames = installControlledAnimationFrames();
  const previousDocument = (globalThis as any).document;
  const previousCanvas = (globalThis as any).HTMLCanvasElement;
  const documentListeners: Record<string, Set<Function>> = {};

  class FakeCanvas {
    width = 0;
    height = 0;
    id = '';
    className = '';
    style: Record<string, string> = {};
    tabIndex = 0;
    parentNode: FakeContainer | null = null;
    listeners: Record<string, Set<Function>> = {};

    commands() {
      return { setTransform: () => {} } as unknown as CanvasRenderingContext2D;
    }

    getBoundingClientRect() {
      return { left: 0, top: 0, width: 360, height: 270 };
    }

    addEventListener(event: string, listener: Function) {
      (this.listeners[event] ??= new Set()).add(listener);
    }

    removeEventListener(event: string, listener: Function) {
      this.listeners[event]?.delete(listener);
    }
  }

  class FakeContainer {
    children: FakeCanvas[] = [];
    lastAppended: FakeCanvas | null = null;

    appendChild(canvas: FakeCanvas) {
      canvas.parentNode = this;
      this.children.push(canvas);
      this.lastAppended = canvas;
      return canvas;
    }

    removeChild(canvas: FakeCanvas) {
      this.children = this.children.filter((child) => child !== canvas);
      canvas.parentNode = null;
      return canvas;
    }
  }

  (globalThis as any).HTMLCanvasElement = FakeCanvas;
  (globalThis as any).document = {
    hidden: false,
    activeElement: null,
    createElement: () => new FakeCanvas(),
    addEventListener: (event: string, listener: Function) => {
      (documentListeners[event] ??= new Set()).add(listener);
    },
    removeEventListener: (event: string, listener: Function) => {
      documentListeners[event]?.delete(listener);
    },
  };

  const container = new FakeContainer();
  const game = new LifecycleGame({ name: 'FailedMount' });
  game.readyAction = () => {
    throw new Error('ready failed');
  };

  try {
    assert.throws(() => game.mount(container as unknown as HTMLElement), /ready failed/);
    const failedCanvas = container.lastAppended;

    assert.equal(container.children.length, 0);
    assert.ok(failedCanvas);
    assert.equal(game.Viewport.Canvas, null);
    assert.equal(game.IsLoopActive, false);
    assert.equal(documentListeners.visibilitychange?.size ?? 0, 0);
    assert.equal(
      Object.values(failedCanvas.listeners).reduce((count, listeners) => count + listeners.size, 0),
      0
    );
    assert.equal(game.disengagedCount, 0);

    game.readyAction = null;
    game.mount(container as unknown as HTMLElement);
    assert.equal(container.children.length, 1);
    assert.equal(game.IsLoopActive, true);
  } finally {
    if (game.Viewport.Canvas) game.unmount();
    frames.restore();
    (globalThis as any).document = previousDocument;
    (globalThis as any).HTMLCanvasElement = previousCanvas;
  }
});

test('pause during catch-up stops later updates and suppresses drawing', () => {
  const frames = installControlledAnimationFrames();
  const game = new LifecycleGame({ name: 'PauseCatchUp', viewport: { fps: 20 } });
  game.updateAction = () => {
    if (game.updateCount === 1) game.pause();
  };

  try {
    game.start();
    const steps = game.step(0.25);

    assert.equal(steps, 1);
    assert.equal(game.updateCount, 1);
    assert.equal(game.drawCount, 0);
  } finally {
    game.terminate();
    frames.restore();
  }
});

test('termination from a timer callback stops the partial substep before update and draw', () => {
  const frames = installControlledAnimationFrames();
  const game = new LifecycleGame({ name: 'TimerTerminate', viewport: { fps: 10 } });

  try {
    game.start();
    game.Timers.after(0, () => game.terminate());
    const steps = game.step(0.25);

    assert.equal(steps, 0);
    assert.equal(game.updateCount, 0);
    assert.equal(game.drawCount, 0);
  } finally {
    game.terminate();
    frames.restore();
  }
});

test('termination from a tween callback stops the partial substep before update and draw', () => {
  const frames = installControlledAnimationFrames();
  const game = new LifecycleGame({ name: 'TweenTerminate', viewport: { fps: 10 } });
  const target = { x: 0 };

  try {
    game.start();
    game.Tweens.to(target, { x: 1 }, 0.1, undefined, () => game.terminate());
    const steps = game.step(0.25);

    assert.equal(steps, 0);
    assert.equal(game.updateCount, 0);
    assert.equal(game.drawCount, 0);
  } finally {
    game.terminate();
    frames.restore();
  }
});

test('termination clears timers and tweens before a later restart', () => {
  const frames = installControlledAnimationFrames();
  const game = new LifecycleGame({ name: 'RunScopedManagers', viewport: { fps: 10 } });
  const target = { x: 0 };
  let timerCalls = 0;

  try {
    game.start();
    game.Timers.after(0.1, () => {
      timerCalls += 1;
    });
    game.Tweens.to(target, { x: 100 }, 0.1);

    game.terminate();
    game.start();
    game.step(0.1);

    assert.equal(timerCalls, 0);
    assert.equal(target.x, 0);
  } finally {
    game.terminate();
    frames.restore();
  }
});

test('timer cancellation and clear take effect during the current update', () => {
  const timers = new TimerManager();
  const calls: string[] = [];
  let laterId = 0;

  timers.after(0, () => {
    calls.push('first');
    timers.cancel(laterId);
  });
  laterId = timers.after(0, () => calls.push('later'));
  timers.update(0.1);
  assert.deepEqual(calls, ['first']);

  timers.after(0, () => {
    calls.push('clear');
    timers.clear();
  });
  timers.after(0, () => calls.push('after-clear'));
  timers.update(0.1);
  assert.deepEqual(calls, ['first', 'clear']);
});

test('a recurring timer canceled by its callback does not repeat in the same update', () => {
  const timers = new TimerManager();
  let calls = 0;
  let timerId = 0;
  timerId = timers.every(0.01, () => {
    calls += 1;
    timers.cancel(timerId);
  });

  timers.update(0.05);

  assert.equal(calls, 1);
});

test('tween cancellation and clear take effect during the current update', () => {
  const tweens = new TweenManager();
  const canceledTarget = { x: 0 };
  let canceledId = 0;

  tweens.to({}, {}, 0.1, undefined, () => tweens.cancel(canceledId));
  canceledId = tweens.to(canceledTarget, { x: 100 }, 1);
  tweens.update(0.1);
  assert.equal(canceledTarget.x, 0);

  const clearedTarget = { x: 0 };
  tweens.to({}, {}, 0.1, undefined, () => tweens.clear());
  tweens.to(clearedTarget, { x: 100 }, 1);
  tweens.update(0.1);
  assert.equal(clearedTarget.x, 0);
});
