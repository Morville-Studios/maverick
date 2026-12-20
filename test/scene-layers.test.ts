import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, Scene } from '../src';

class LayerGame extends Game {
  onReady() {}
  onDisengaged() {}
}

function fixture() {
  const game = new LayerGame({ name: 'Layers' });
  const stack = game.Scenes;
  const trace: string[] = [];
  for (const id of ['world', 'hud', 'dialogue', 'pause', 'settings']) {
    const scene = new Scene(game.Logger, { id });
    scene.onEnter = () => trace.push('enter ' + id);
    scene.onExit = () => trace.push('exit ' + id);
    scene.onUpdate = () => trace.push('tick ' + id);
    scene.onDraw = (_, dt) => trace.push('draw ' + id + ' ' + dt);
    stack.add(scene);
  }
  stack.switchTo('world', game);
  trace.length = 0;
  return { game, stack, trace };
}

test('nested overlays restore suspended state and focus without replaying entry', () => {
  const { game, stack, trace } = fixture();
  stack.setLayer('world', { onInput: () => { trace.push('world action'); return true; } });
  stack.pushLayer('dialogue', {
    modal: true, onSuspend: () => trace.push('freeze voice'), onResume: () => trace.push('resume voice')
  });
  stack.pushLayer('pause', { pauseBelow: true });
  stack.pushLayer('settings', { pauseBelow: true, onInput: () => {
    stack.popLayer();
    assert.equal(stack.LayerIds.slice(-1)[0], 'settings');
    return false;
  } });
  assert.equal(stack.Current?.Id, 'world');
  stack.update(game, 1);
  stack.draw(game, 1);
  assert.equal(stack.dispatchInput('dismiss'), true);
  stack.update(game, 1);
  stack.popLayer();
  stack.update(game, 1);
  assert.equal(stack.dispatchInput('outside'), true);
  stack.popLayer();
  assert.equal(stack.dispatchInput('world'), true);
  assert.deepEqual(trace, [
    'enter dialogue', 'enter pause', 'freeze voice', 'enter settings', 'tick settings',
    'draw world 0', 'draw dialogue 0', 'draw pause 0', 'draw settings 1',
    'exit settings', 'tick pause', 'exit pause', 'resume voice', 'tick world', 'tick dialogue',
    'exit dialogue', 'world action'
  ]);
});

test('stable independent orders, hidden updates, frozen capture and world ownership', () => {
  const { game, stack, trace } = fixture();
  stack.setLayer('world', { worldId: 'room', visible: false });
  assert.throws(() => stack.pushLayer('hud', { worldId: 'room' }), /owner/);
  stack.pushLayer('hud', { drawOrder: 5, capture: false, updateOrder: -1 });
  stack.pushLayer('dialogue', { drawOrder: 1, active: false });
  stack.pushLayer('pause', { drawOrder: 1 });
  trace.length = 0;
  stack.update(game, 1);
  stack.draw(game, 1);
  stack.draw(game, 1, true);
  assert.deepEqual(trace, ['tick hud', 'tick world', 'tick pause',
    'draw dialogue 0', 'draw pause 1', 'draw hud 1', 'draw dialogue 0', 'draw pause 1']);
});

test('layer replacement during update is deferred and exit is balanced across repeated use', () => {
  const { game, stack, trace } = fixture();
  stack.pushLayer('hud');
  stack.pushLayer('pause');
  stack.get('hud').onUpdate = () => stack.replaceLayer('settings');
  stack.update(game, 1);
  assert.deepEqual(trace, ['enter hud', 'enter pause', 'tick world', 'tick pause', 'exit pause', 'enter settings']);
  stack.remove('settings');
  stack.popLayer();
  for (let i = 0; i < 100; i++) {
    stack.pushLayer('pause', { pauseBelow: true });
    stack.popLayer();
  }
  assert.deepEqual(stack.LayerIds, ['world']);
  assert.equal(trace.filter(value => value === 'exit pause').length, 101);
  stack.pushLayer('pause', { modal: true });
  stack.disposeLayers();
  stack.disposeLayers();
  assert.equal(stack.Current, null);
  assert.deepEqual(trace.slice(-2), ['exit pause', 'exit world']);
  assert.equal(stack.HasModal, false);
});

test('scene timers freeze under nested suspension and clear on exit', () => {
  const {game,stack}=fixture();
  let calls=0;
  const world=stack.get('world');
  world.Timers.after(1,()=>calls++);
  stack.update(game,.5);
  stack.pushLayer('pause',{pauseBelow:true});
  stack.pushLayer('settings',{pauseBelow:true});
  stack.update(game,10);
  stack.popLayer();
  stack.update(game,10);
  assert.equal(calls,0);
  stack.popLayer();
  stack.update(game,.5);
  assert.equal(calls,1);
  world.Timers.after(1,()=>calls++);
  stack.switchTo('hud',game);
  stack.switchTo('world',game);
  stack.update(game,2);
  assert.equal(calls,1);
});

test('a consumed gamepad button stays blocked until released', () => {
  const { game, stack } = fixture();
  const buttons = Array.from({ length: 6 }, () => ({ pressed: false }));
  const navigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true, value: { getGamepads: () => [{ index: 0, buttons, axes: [] }] }
  });
  try {
    game.start();
    game.Input.bindAction('fire', [{gamepadButton: 5}]);
    stack.pushLayer('hud', { onInput: () => { stack.popLayer(); return true; } });
    buttons[5].pressed = true;
    game.step(1 / 60);
    game.step(1 / 60);
    assert.deepEqual(stack.LayerIds, ['world']);
    assert.equal(game.Input.isActionPressed('fire'), false);
    buttons[5].pressed = false;
    game.step(1 / 60);
    buttons[5].pressed = true;
    game.step(1 / 60);
    assert.equal(game.Input.isActionPressed('fire'), true);
  } finally {
    game.terminate();
    if (navigator) Object.defineProperty(globalThis, 'navigator', navigator);
    else Reflect.deleteProperty(globalThis, 'navigator');
  }
});

test('external compatibility drawing detaches the 2D context and retains logical sizing', () => {
  const ctx = {setTransform() {}};
  const source = { width: 0, height: 0, getContext: () => ctx };
  const visible = {
    width: 1, height: 1, ownerDocument: {createElement: () => source},
    getContext() { throw Error('visible context acquired'); }
  } as unknown as HTMLCanvasElement;
  let presented = 0;
  const {Viewport: view} = new LayerGame({name: 'Adapter', viewport: {
    renderer: 'external', width: 12, height: 8, dpr: 2,
    present2D(buffer, target) {
      assert.equal(buffer, source);
      assert.equal(target, visible);
      presented++;
    }
  }});
  view.attachCanvas(visible);
  assert.equal(view.Canvas2DContext, ctx);
  assert.equal(source.width, 24);
  view.resize(20, 10);
  view.flush();
  assert.deepEqual([source.width, source.height, visible.width, presented], [40, 20, 1, 1]);
  view.detachCanvas();
  view.flush();
  assert.equal(presented, 1);
});
