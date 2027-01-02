import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Game,
  GameLog,
  GameLogLevels,
  GameViewport,
  SpriteManager,
  UIButton,
  UILabel,
  UIPanel,
  UIProgressBar,
  UISelection,
  UIStack,
} from '../src';

test('GameViewport.measureText and drawTextBlock wrap and align multi-line text', () => {
  const fillCalls: Array<{ text: string; x: number; y: number }> = [];
  const fakeCtx: Record<string, any> = {
    font: '',
    textBaseline: '',
    fillStyle: '',
    setTransform: () => {},
    measureText: (t: string) => ({ width: t.length * 8 }),
    fillText: (text: string, x: number, y: number) => fillCalls.push({ text, x, y }),
  };
  const fakeCanvas = { width: 0, height: 0, commands: () => fakeCtx } as unknown as HTMLCanvasElement;
  const logger = new GameLog('test', GameLogLevels.warn);
  const viewport = new GameViewport(new SpriteManager(logger), logger, { width: 360, height: 270, dpr: 1 });
  viewport.attachCanvas(fakeCanvas);

  // "hello world" (11 * 8 = 88px) > maxWidth 60px -> wraps into ["hello", "world"]
  const metrics = viewport.measureText('hello world', { size: '10px', family: 'monospace' }, 60, { lineHeight: 14 });
  assert.deepEqual(metrics.lines, ['hello', 'world']);
  assert.equal(metrics.height, 28);

  viewport.drawTextBlock(
    'hello world',
    { x: 10, y: 20, width: 100, height: 60 },
    { size: '10px', family: 'monospace', color: '#fff' },
    { align: 'center', valign: 'middle', lineHeight: 14, wrap: false }
  );
  // Single line "hello world" width = 88 -> centered x = 10 + (100 - 88)/2 = 16, valign middle y = 20 + (60 - 14)/2 = 43
  assert.deepEqual(fillCalls[0], { text: 'hello world', x: 16, y: 43 });
});

test('UIStack layouts children and UIProgressBar clamps values', () => {
  const stack = new UIStack({ id: 'menu', bounds: { x: 20, y: 30, width: 200, height: 200 }, padding: 10, spacing: 5 });
  const lbl = new UILabel({ id: 'title', bounds: { x: 0, y: 0, width: 100, height: 20 }, text: 'Menu' });
  const bar = new UIProgressBar({ id: 'hp', bounds: { x: 0, y: 0, width: 100, height: 12 }, value: 1.5 });

  assert.equal(bar.Value, 1);
  bar.Value = -0.5;
  assert.equal(bar.Value, 0);

  stack.addChild(lbl);
  stack.addChild(bar);
  assert.equal(lbl.bounds.x, 30);
  assert.equal(lbl.bounds.y, 40);
  assert.equal(bar.bounds.x, 30);
  assert.equal(bar.bounds.y, 65);
});

test('Game.UI consumes pointer events on UIButton and suppresses gameplay mouse callbacks', () => {
  const listeners: Record<string, Function[]> = {};
  const fakeCanvas = {
    width: 0,
    height: 0,
    style: {} as Record<string, string>,
    tabIndex: 0,
    parentNode: null as unknown,
    commands: () => ({
      setTransform: () => {},
      fillRect: () => {},
      strokeRect: () => {},
      fillText: () => {},
      measureText: (t: string) => ({ width: t.length * 8 }),
    }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 360, height: 270 }),
    addEventListener: (ev: string, fn: Function) => {
      (listeners[ev] ??= []).push(fn);
    },
    removeEventListener: () => {},
  };

  const prevCanvas = (globalThis as any).HTMLCanvasElement;
  class FakeCanvas {}
  Object.setPrototypeOf(fakeCanvas, FakeCanvas.prototype);
  (globalThis as any).HTMLCanvasElement = FakeCanvas;

  try {
    let buttonClicks = 0;
    let gameplayDowns = 0;
    let gameplayClicks = 0;
    let gameplayKeyUps = 0;

    class UIGame extends Game {
      onReady(): void {
        this.UI.add(new UIPanel({ id: 'bg', bounds: { x: 0, y: 0, width: 360, height: 270 }, consumePointer: false }));
        this.UI.add(
          new UIButton({
            id: 'startBtn',
            bounds: { x: 10, y: 10, width: 100, height: 40 },
            label: 'Start',
            zIndex: 1,
            onClick: () => {
              buttonClicks += 1;
            },
          })
        );
      }
      onDisengaged(): void {}
      onMouseDown(): void {
        gameplayDowns += 1;
      }
      onMouseClick(): void { gameplayClicks += 1; }
      onKeyUp(): void { gameplayKeyUps += 1; }
    }

    const game = new UIGame({ name: 'UIGame', viewport: { width: 360, height: 270, dpr: 1 } });
    game.mount(fakeCanvas as unknown as HTMLCanvasElement);

    const makeMouse = (x: number, y: number) => ({
      button: 0,
      buttons: 1,
      clientX: x,
      clientY: y,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
      shiftKey: false,
      preventDefault: () => {},
    });

    // Click inside button (50, 25) -> triggers UIButton, NOT gameplay
    listeners['mousemove'][0](makeMouse(50, 25));
    assert.equal(game.UI.get('startBtn').isHovered, true);

    listeners['mousedown'][0](makeMouse(50, 25));
    listeners['mouseup'][0](makeMouse(50, 25));
    assert.equal(buttonClicks, 1);
    assert.equal(gameplayDowns, 0);

    // Keyboard activation while focused
    const key = (key: string) => {
      const press = Object.assign(new Event('keydown', {cancelable:true}), {key, code:key});
      listeners['keydown'][0](press);
      listeners['keyup'][0](Object.assign(new Event('keyup'), {key, code:key}));
      return press.defaultPrevented;
    };
    assert.equal(key('Enter'), true);
    assert.equal(buttonClicks, 2);

    // Closing a non-modal dropdown removes the option under the ensuing browser click.
    const menu = new UISelection({id:'menu', mode:'dropdown', options:['One','Two'],
      bounds:{x:120,y:10,width:100,height:20}});
    game.UI.add(menu);
    for (const y of [15,55]) {
      for (const event of ['mousedown','mouseup','click']) listeners[event][0](makeMouse(130,y));
    }
    assert.equal(menu.selected, 1);
    assert.equal(gameplayClicks, 0);
    assert.equal(key('ArrowUp'), true);
    assert.equal(menu.selected, 0);
    assert.equal(key(' '), true);
    assert.equal(key('End'), true);
    assert.equal(key('Escape'), true);
    assert.equal(menu.selected, 0);
    assert.equal(gameplayKeyUps, 0);
    assert.equal(key('g'), false);
    assert.equal(gameplayKeyUps, 1);

    // A modal that closes on release must not leak the browser's following click.
    const button = game.UI.get('startBtn') as UIButton;
    button.enabled = true;
    const closeModal = game.UI.pushModal([button]);
    button.onClick = () => closeModal();
    listeners['mousedown'][0](makeMouse(50, 25));
    listeners['mouseup'][0](makeMouse(50, 25));
    listeners['click'][0](makeMouse(50, 25));
    assert.equal(gameplayClicks, 0);

    let touchClicks = 0; button.onClick = () => touchClicks++;
    const touch = { identifier: 7, clientX: 50, clientY: 25 };
    const touchEvent = (type: string) => ({ type, changedTouches: [touch], preventDefault: () => {} });
    listeners['touchstart'][0](touchEvent('touchstart'));
    listeners['touchmove'][0](touchEvent('touchmove'));
    assert.equal(game.Input.ActiveTouches.length, 0);
    listeners['touchcancel'][0](touchEvent('touchcancel'));
    assert.equal(touchClicks, 0);
    listeners['touchstart'][0](touchEvent('touchstart'));
    listeners['touchend'][0](touchEvent('touchend'));
    assert.equal(touchClicks, 1);

    // Click outside button (250, 200) -> passes through to gameplay
    listeners['mousedown'][0](makeMouse(250, 200));
    listeners['mouseup'][0](makeMouse(250, 200));
    listeners['click'][0](makeMouse(250, 200));
    assert.equal(gameplayDowns, 1);
    assert.equal(gameplayClicks, 1);

    // Disabled button ignores clicks
    game.UI.get('startBtn').enabled = false;
    listeners['mousedown'][0](makeMouse(50, 25));
    listeners['mouseup'][0](makeMouse(50, 25));
    assert.equal(buttonClicks, 2);

    game.unmount();
  } finally {
    (globalThis as any).HTMLCanvasElement = prevCanvas;
  }
});
