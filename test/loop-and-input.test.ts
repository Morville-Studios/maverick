import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, GameKeyEvent, GameMouseEvent, SystemPerformance, InputManager } from '../src';

test('InputManager reports bound action state and edges for editor diagnostics', () => {
  const input = new InputManager();
  input.bindAction('jump', ['Space']);
  input.bindAction('pause', ['Escape']);
  input.update();
  assert.deepEqual(input.getActionStates(), [
    { action: 'jump', pressed: false, justPressed: false, justReleased: false },
    { action: 'pause', pressed: false, justPressed: false, justReleased: false },
  ]);
  input.setKeyState('Space', true);
  input.update();
  assert.deepEqual(input.getActionStates()[0], { action: 'jump', pressed: true, justPressed: true, justReleased: false });
  input.update();
  assert.equal(input.getActionStates()[0].justPressed, false);
  input.setKeyState('Space', false);
  input.update();
  assert.deepEqual(input.getActionStates()[0], { action: 'jump', pressed: false, justPressed: false, justReleased: true });
});

class StepGame extends Game {
  updates: number[] = [];
  draws = 0;
  lastMouse: GameMouseEvent | null = null;
  lastKey: GameKeyEvent | null = null;

  onReady(): void {}
  onDisengaged(): void {}
  onUpdate(timeDelta: number): void {
    this.updates.push(timeDelta);
  }
  onDraw(_timeDelta: number, _sysPerf: SystemPerformance): void {
    this.draws += 1;
  }
  onMouseDown(e: GameMouseEvent): void {
    this.lastMouse = e;
  }
  onKeyDown(e: GameKeyEvent): void {
    this.lastKey = e;
  }
}

test('Game.step executes fixed timesteps with bounded catch-up', () => {
  const game = new StepGame({ name: 'StepTest', viewport: { fps: 60 } });
  game.start();
  try {
    // 1/60s = ~0.01667s; 0.05s should execute 3 substeps (0.05 / 0.01667 = 3)
    const steps = game.step(0.05);
    assert.equal(steps, 3);
    assert.equal(game.updates.length, 3);
    assert.equal(game.draws, 1);

    // Huge spike (e.g. 5s) is clamped to 0.25s and capped at 5 substeps
    const spikeSteps = game.step(5);
    assert.equal(spikeSteps, 5);
  } finally {
    game.terminate();
  }
});

test('single-step advances one fixed update while the game stays paused', () => {
  const game = new StepGame({ name: 'SingleStep', viewport: { fps: 60 } });
  game.start();
  try {
    assert.throws(() => game.stepOnce(1 / 60), /paused/);
    game.pause();
    assert.equal(game.step(1 / 60), 0);
    assert.equal(game.stepOnce(1 / 60), 1);
    assert.equal(game.updates.length, 1);
    assert.equal(game.step(1 / 60), 0);
    assert.equal(game.stepOnce(1 / 60), 1);
    assert.equal(game.updates.length, 2);
  } finally { game.terminate(); }
});

test('Game scales CSS mouse coordinates to logical viewport coordinates and tracks keyboard', () => {
  const listeners: Record<string, Function[]> = {};
  let top = 50;
  let focused = false;
  const fakeCanvas = {
    focus(options?: FocusOptions) {
      focused = true;
      if (!options?.preventScroll) top = 0;
    },
    width: 0,
    height: 0,
    style: {} as Record<string, string>,
    tabIndex: 0,
    parentNode: null as unknown,
    commands: () => ({
      setTransform: () => {},
    }),
    // CSS size is 720x540 (2x of logical 360x270), offset at (100, 50)
    getBoundingClientRect: () => ({ left: 100, top, width: 720, height: 540 }),
    addEventListener: (ev: string, fn: Function) => {
      (listeners[ev] ??= []).push(fn);
    },
    removeEventListener: () => {},
  };

  const prevCanvas = (globalThis as any).HTMLCanvasElement;
  class FakeCanvas {}
  Object.setPrototypeOf(fakeCanvas, FakeCanvas.prototype);
  (globalThis as any).HTMLCanvasElement = FakeCanvas;

  let game: StepGame | undefined;
  try {
    game = new StepGame({
      name: 'InputTest',
      viewport: { width: 360, height: 270, dpr: 1 },
    });
    game.mount(fakeCanvas as unknown as HTMLCanvasElement);

    // Click at center of 720x540 CSS canvas => (100 + 360, 50 + 270) => logical (180, 135)
    listeners['mousedown'][0]({
      button: 0,
      buttons: 1,
      clientX: 460,
      clientY: 320,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
      shiftKey: false,
      preventDefault: () => {},
    });

    assert.equal(focused, true);
    assert.equal(game.lastMouse?.x, 180);
    assert.equal(game.lastMouse?.y, 135);

    // Keyboard down/up tracking
    listeners['keydown'][0]({
      key: 'ArrowRight',
      code: 'ArrowRight',
      repeat: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
      shiftKey: false,
    });
    assert.equal(game.isKeyDown('ArrowRight'), true);
    assert.equal(game.lastKey?.code, 'ArrowRight');

    listeners['keyup'][0]({
      key: 'ArrowRight',
      code: 'ArrowRight',
      repeat: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
      shiftKey: false,
    });
    assert.equal(game.isKeyDown('ArrowRight'), false);

  } finally {
    game?.unmount();
    (globalThis as any).HTMLCanvasElement = prevCanvas;
  }
});

test('G113 simulation scale preserves fixed dt, display time and paused inspection',()=>{
  for(const rate of [0,.5,1,2]){
    const game=new StepGame({name:'clock',viewport:{fps:60},timeScale:rate});
    let display=0;
    game.onDraw=dt=>{display+=dt;};
    game.start();
    try{
      for(let i=0;i<120;i++)game.step(1/60);
      assert.equal(game.updates.length,120*rate);
      assert.ok(game.updates.every(dt=>dt===1/60));
      assert.ok(Math.abs(display-2)<1e-8);
      game.pause();
      assert.equal(game.step(.1),0);
      assert.equal(game.stepOnce(1/60),1);
      assert.ok(game.IsPaused);
      game.pause();
      game.timeScale=20;
      assert.equal(game.step(1),5);
      for(const value of [NaN,-1,Infinity])assert.throws(()=>{game.timeScale=value;},RangeError);
    }finally{game.terminate();}
  }
});
