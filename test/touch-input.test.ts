import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, InputManager } from '../src';

class TouchGame extends Game {
  onReady(): void {}
  onDisengaged(): void {}
}

test('MAV-006: InputManager tracks multi-touch, touchRect bindings, and virtual stick', () => {
  const input = new InputManager();
  input.bindAction('jump', [{ touchRect: { x: 400, y: 200, width: 80, height: 80 } }]);

  // Finger 1 on virtual stick at (80, 220), Finger 2 on jump button at (440, 240)
  input.setTouchPoint(1, 80, 220, true);
  input.setTouchPoint(2, 440, 240, true);
  input.update();

  assert.equal(input.ActiveTouches.length, 2);
  assert.equal(input.isActionPressed('jump'), true);
  assert.equal(input.isActionJustPressed('jump'), true);

  // Drag finger 1 right by 40px (stick radius 40)
  input.setTouchPoint(1, 120, 220, true);
  const stick = input.getVirtualStick(80, 220, 40);
  assert.equal(stick.active, true);
  assert.equal(stick.x, 1);
  assert.equal(stick.y, 0);

  // Release finger 2
  input.setTouchPoint(2, 440, 240, false);
  input.update();
  assert.equal(input.isActionPressed('jump'), false);
  assert.equal(input.isActionJustReleased('jump'), true);
});

test('MAV-006: Game.mount registers touch listeners, scales coordinates, and cleans up on unmount', () => {
  const origDoc = (globalThis as any).document;
  const listeners = new Map<string, Function>();
  const fakeCanvas: any = {
    width: 0,
    height: 0,
    style: {},
    tabIndex: -1,
    appendChild: () => {},
    commands: () => ({ save: () => {}, restore: () => {}, setTransform: () => {}, clear: () => {}, fillRect: () => {}, strokeRect: () => {}, fillText: () => {} }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 400 }),
    addEventListener: (ev: string, fn: Function) => listeners.set(ev, fn),
    removeEventListener: (ev: string) => listeners.delete(ev),
  };
  (globalThis as any).document = {
    hidden: false,
    createElement: () => fakeCanvas,
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  const game = new TouchGame({ name: 'TouchMount', viewport: { width: 400, height: 200 } });
  game.mount(fakeCanvas);
  try {
    assert.equal(fakeCanvas.style.touchAction, 'none');
    assert.ok(listeners.has('touchstart'));
    assert.ok(listeners.has('touchmove'));
    assert.ok(listeners.has('touchend'));

    // Touch at CSS (400, 200) -> logical (200, 100) due to 2x CSS scaling
    listeners.get('touchstart')!({
      preventDefault: () => {},
      changedTouches: [{ identifier: 7, clientX: 400, clientY: 200 }],
    });
    assert.equal(game.Input.ActiveTouches.length, 1);
    assert.equal(game.Input.ActiveTouches[0].x, 200);
    assert.equal(game.Input.ActiveTouches[0].y, 100);

    let attempts = 0;
    game.Sounds.unlock = async () => { attempts++; };
    listeners.get('touchend')!({
      type: 'touchend',
      preventDefault: () => {},
      changedTouches: [{ identifier: 7, clientX: 400, clientY: 200 }],
    });
    assert.equal(game.Input.ActiveTouches.length, 0);
    listeners.get('touchcancel')!({ type: 'touchcancel', preventDefault: () => {}, changedTouches: [] });
    assert.equal(attempts, 1);
  } finally {
    game.unmount();
    assert.equal(listeners.has('touchstart'), false);
    (globalThis as any).document = origDoc;
  }
});
