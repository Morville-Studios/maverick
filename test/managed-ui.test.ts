import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, GameMouseButtons, UIButton, UIDialogBox, UILabel, UIScrollView, mountManagedUI, resolveManagedUIBounds, validateManagedUILayout, type ManagedUILayoutData } from '../src';

test('managed scroll and dialog route translated pointer and choice commands', () => {
  const game = new UiGame({ name: 'ui-advanced' });
  const calls: string[] = [];
  const layout: ManagedUILayoutData = { schemaVersion: 1, id: 'advanced', nodes: [
    { id: 'scroll', type: 'scroll', bounds: { x: 0, y: 0, width: 100, height: 80 }, contentHeight: 160, children: ['item'] },
    { id: 'item', type: 'button', bounds: { x: 8, y: 90, width: 80, height: 30 }, text: 'Item', command: 'choose' },
    { id: 'dialog', type: 'dialog', bounds: { x: 120, y: 0, width: 180, height: 100 }, text: 'Hello', speaker: 'Guide',
      charsPerSecond: 1000, choices: [{ label: 'Yes', command: 'yes' }] },
  ] };
  const handle = mountManagedUI(game, layout, { commands: { choose: () => calls.push('choose'), yes: () => calls.push('yes') } });
  assert.equal(game.UI.has('advanced/item'), false, 'scroll children are not separate root draws');
  const scroll = handle.nodes.get('scroll') as UIScrollView;
  game.UI.setFocus(scroll);
  assert.equal(game.UI.handleKeyDown('PageDown'), true);
  assert.equal(scroll.ScrollY, 64);
  assert.equal(game.UI.handlePointerDown(30, 40), true);
  assert.equal(game.UI.handlePointerUp(30, 40), true);
  assert.deepEqual(calls, ['choose']);
  const dialog = handle.nodes.get('dialog') as UIDialogBox;
  handle.update(1);
  assert.equal(dialog.VisibleText, 'Hello');
  game.UI.setFocus(dialog);
  assert.equal(game.UI.handleKeyDown('Enter'), true);
  assert.deepEqual(calls, ['choose', 'yes']);
  handle.dispose();
  assert.equal(game.UI.has('advanced/scroll'), false);
  assert.equal(game.UI.has('advanced/dialog'), false);
  assert.throws(() => validateManagedUILayout({ ...layout, nodes: layout.nodes.map(node => node.id === 'scroll' ? { ...node, children: ['missing'] } : node) }), /scroll child/);
});

class UiGame extends Game {
  onReady(): void {}
  onDisengaged(): void {}
}

const title: ManagedUILayoutData = { schemaVersion: 1, id: 'title', nodes: [
  { id: 'backdrop', type: 'panel', bounds: { x: 0, y: 0, width: 320, height: 180 }, color: '#101820' },
  { id: 'heading', type: 'label', bounds: { x: 20, y: 20, width: 280, height: 40 }, textKey: 'menu.title', fontId: 'heading' },
  { id: 'start', type: 'button', bounds: { x: 20, y: 80, width: 120, height: 32 }, text: 'Start', command: 'start-game' },
] };

test('managed UI mounts real widgets with commands and disposes only its own nodes', () => {
  const game = new UiGame({ name: 'ui-test' });
  game.Fonts.add('heading', { family: 'Georgia', size: '24px' });
  const calls: Array<[unknown, string]> = [];
  const view = mountManagedUI(game, title, { commands: { 'start-game': (value, id) => calls.push([value, id]) }, resolveText: key => key === 'menu.title' ? 'Maverick' : key });
  assert.equal((view.nodes.get('heading') as UILabel).text, 'Maverick');
  assert.equal(game.UI.has('title/start'), true);
  (view.nodes.get('start') as UIButton).onClick?.();
  assert.deepEqual(calls, [[undefined, 'start']]);
  assert.equal(game.UI.handlePointerDown(40, 96), true);
  assert.equal(game.UI.handlePointerUp(40, 96), true);
  assert.deepEqual(calls, [[undefined, 'start'], [undefined, 'start']]);
  const start = view.nodes.get('start')!;
  game.UI.setFocus(start);
  view.dispose();
  view.dispose();
  assert.equal(game.UI.has('title/start'), false);
  assert.equal(start.isFocused, false);
  assert.equal(game.UI.has('title/heading'), false);
  const again = mountManagedUI(game, title, { commands: { 'start-game': () => {} }, resolveText: key => key });
  game.UI.remove('title/start');
  const foreign = new UIButton({ id: 'title/start', bounds: { x: 0, y: 0, width: 10, height: 10 }, label: 'Foreign' });
  game.UI.add(foreign);
  again.dispose();
  assert.equal(game.UI.get('title/start'), foreign);
});

test('managed UI rejects bad data and missing bindings before touching UI', () => {
  const game = new UiGame({ name: 'ui-invalid' });
  assert.throws(() => mountManagedUI(game, title, { commands: {} }), /missing text resolver|unknown font|missing command/);
  assert.equal(game.UI.has('title/backdrop'), false);
  game.Fonts.add('heading', { family: 'Georgia' });
  assert.throws(() => mountManagedUI(game, title, { commands: {}, resolveText: key => key }), /missing command start-game/);
  assert.equal(game.UI.has('title/backdrop'), false);
  assert.throws(() => validateManagedUILayout({ ...title, nodes: [title.nodes[0], title.nodes[0]] }), /duplicate widget/);
  assert.throws(() => validateManagedUILayout({ ...title, nodes: [{ ...title.nodes[0], bounds: { x: 0, y: 0, width: -1, height: 1 } }] }), /invalid bounds/);
  assert.throws(() => validateManagedUILayout({ ...title, nodes: [{ ...title.nodes[0], focusOrder: 1 }] }), /focusOrder/);
  assert.throws(() => validateManagedUILayout({ ...title, nodes: [{ ...title.nodes[2], focusOrder: -1 }] }), /focusOrder/);
  assert.throws(() => validateManagedUILayout({ ...title, nodes: [{ ...title.nodes[2], focusOrder: 0.5 }] }), /focusOrder/);
});

test('managed UI transfers authored focus order to real widgets', () => {
  const game = new UiGame({ name: 'ui-focus' });
  const layout: ManagedUILayoutData = { schemaVersion: 1, id: 'menu', nodes: [
    { id: 'later', type: 'button', bounds: { x: 0, y: 0, width: 80, height: 30 }, text: 'Later', command: 'open', focusOrder: 2 },
    { id: 'first', type: 'button', bounds: { x: 0, y: 40, width: 80, height: 30 }, text: 'First', command: 'open', focusOrder: 1 },
  ] };
  const handle = mountManagedUI(game, layout, { commands: { open: () => {} } });
  assert.equal(game.UI.handleKeyDown('Tab'), true);
  assert.equal(handle.nodes.get('first')?.isFocused, true);
  handle.dispose();
});

test('modal UI scopes restrict pointer and focus, nest and restore previous focus', () => {
  const game = new UiGame({ name: 'ui-modal' });
  let behind = 0, modal = 0;
  const background = new UIButton({ id: 'background', bounds: { x: 0, y: 0, width: 50, height: 30 }, label: 'Behind', onClick: () => behind++ });
  const first = new UIButton({ id: 'first-modal', bounds: { x: 60, y: 0, width: 50, height: 30 }, label: 'First', onClick: () => modal++ });
  const second = new UIButton({ id: 'second-modal', bounds: { x: 120, y: 0, width: 50, height: 30 }, label: 'Second' });
  for (const item of [background, first, second]) game.UI.add(item);
  game.UI.setFocus(background);
  const closeFirst = game.UI.pushModal([first]);
  assert.equal(first.isFocused, true);
  game.UI.setFocus(background); assert.equal(first.isFocused, true);
  assert.equal(game.UI.handlePointerDown(10, 10), true);
  assert.equal(game.UI.handlePointerUp(10, 10), true);
  assert.equal(behind, 0);
  game.UI.handlePointerDown(70, 10); game.UI.handlePointerUp(70, 10);
  assert.equal(modal, 1);
  const closeSecond = game.UI.pushModal([second]);
  assert.equal(second.isFocused, true);
  game.UI.handleKeyDown('Tab'); assert.equal(second.isFocused, true);
  closeSecond(); assert.equal(first.isFocused, true);
  closeFirst(); closeFirst(); assert.equal(background.isFocused, true);
  assert.equal(game.UI.HasModal, false);
});

test('modal scope suppresses gameplay inputs until held controls are released', () => {
  const game = new UiGame({ name: 'ui-modal-input' });
  const button = new UIButton({ id: 'modal', bounds: { x: 0, y: 0, width: 50, height: 30 }, label: 'Modal' });
  game.UI.add(button);
  const input = game.Input;
  input.bindAction('key', ['x']); input.bindAction('pad', [{ gamepadButton: 0 }]);
  input.bindAction('mouse', [{ mouseButton: GameMouseButtons.left }]);
  input.bindAction('touch', [{ touchRect: { x: 0, y: 0, width: 50, height: 50 } }]);
  input.setKeyState('x', true); input.setGamepadButtonState(0, true); input.setMouseButtonState(GameMouseButtons.left, true); input.setTouchPoint(1, 10, 10, true); input.update();
  assert.equal(input.isActionPressed('key'), true);
  const close = game.UI.pushModal([button]); input.update();
  for (const id of ['key', 'pad', 'mouse', 'touch']) assert.equal(input.isActionPressed(id), false);
  close();
  input.setKeyState('x', true); input.setGamepadButtonState(0, true); input.setMouseButtonState(GameMouseButtons.left, true); input.setTouchPoint(1, 10, 10, true); input.update();
  for (const id of ['key', 'pad', 'mouse', 'touch']) assert.equal(input.isActionPressed(id), false);
  input.setKeyState('x', false); input.setGamepadButtonState(0, false); input.setMouseButtonState(GameMouseButtons.left, false); input.setTouchPoint(1, 10, 10, false);
  input.setKeyState('x', true); input.setGamepadButtonState(0, true); input.setMouseButtonState(GameMouseButtons.left, true); input.setTouchPoint(1, 10, 10, true); input.update();
  for (const id of ['key', 'pad', 'mouse', 'touch']) assert.equal(input.isActionJustPressed(id), true);
});

test('managed modal layouts acquire and release their input scope', () => {
  const game = new UiGame({ name: 'managed-modal' });
  const layout: ManagedUILayoutData = { schemaVersion: 1, id: 'modal', modal: true, nodes: [
    { id: 'close', type: 'button', bounds: { x: 0, y: 0, width: 80, height: 30 }, text: 'Close', command: 'close' },
  ] };
  const view = mountManagedUI(game, layout, { commands: { close: () => {} } });
  assert.equal(game.UI.HasModal, true);
  view.dispose(); assert.equal(game.UI.HasModal, false);
  assert.throws(() => validateManagedUILayout({ ...layout, modal: 'yes' }), /modal flag/);
});

test('modal suppresses gamepad axes until they return to neutral', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  let axis = 0.8;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { getGamepads: () => [{ index: 0, buttons: [], axes: [axis] }] } });
  try {
    const game = new UiGame({ name: 'ui-modal-axis' });
    const button = new UIButton({ id: 'modal-axis', bounds: { x: 0, y: 0, width: 40, height: 30 }, label: 'Modal' });
    game.UI.add(button);
    const close = game.UI.pushModal([button]);
    game.Input.pollGamepads(); assert.equal(game.Input.getGamepadAxis(0), 0);
    close(); assert.equal(game.Input.getGamepadAxis(0), 0);
    axis = 0; assert.equal(game.Input.getGamepadAxis(0), 0);
    axis = 0.8; assert.equal(game.Input.getGamepadAxis(0), 0.8);
  } finally { if (previous) Object.defineProperty(globalThis, 'navigator', previous); else Reflect.deleteProperty(globalThis, 'navigator'); }
});

test('modal gamepad navigation changes focus and activates without triggering gameplay', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const buttons = Array.from({ length: 16 }, () => ({ pressed: false }));
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { getGamepads: () => [{ index: 0, buttons, axes: [] }] } });
  const game = new UiGame({ name: 'ui-modal-gamepad' });
  try {
    let activated = 0;
    const first = new UIButton({ id: 'first', bounds: { x: 0, y: 0, width: 40, height: 30 }, label: 'First' });
    const second = new UIButton({ id: 'second', bounds: { x: 0, y: 40, width: 40, height: 30 }, label: 'Second', onClick: () => activated++ });
    game.UI.add(first); game.UI.add(second); game.Input.bindAction('confirm', [{ gamepadButton: 0 }]);
    game.start(); const close = game.UI.pushModal([first, second]);
    buttons[13].pressed = true; game.step(0.02); assert.equal(second.isFocused, true);
    buttons[13].pressed = false; game.step(0.02);
    buttons[0].pressed = true; game.step(0.02); assert.equal(activated, 1); assert.equal(game.Input.isActionPressed('confirm'), false);
    close(); game.step(0.02); assert.equal(game.Input.isActionPressed('confirm'), false);
  } finally { game.terminate(); if (previous) Object.defineProperty(globalThis, 'navigator', previous); else Reflect.deleteProperty(globalThis, 'navigator'); }
});

test('managed UI anchors resolve against logical viewport without changing source', () => {
  const bounds = { x: 10, y: 20, width: 100, height: 40 };
  const layout: ManagedUILayoutData = { schemaVersion: 1, id: 'responsive', referenceSize: { width: 640, height: 360 }, nodes: [
    { id: 'fixed', type: 'panel', bounds, anchors: { horizontal: 'left', vertical: 'top' } },
    { id: 'center', type: 'panel', bounds, anchors: { horizontal: 'center', vertical: 'center' } },
    { id: 'end', type: 'panel', bounds, anchors: { horizontal: 'right', vertical: 'bottom' } },
    { id: 'fill', type: 'panel', bounds, anchors: { horizontal: 'stretch', vertical: 'stretch' } },
  ] };
  const snapshot = JSON.stringify(layout);
  const resolved = resolveManagedUIBounds(layout, { width: 800, height: 450 });
  assert.deepEqual(resolved.get('fixed'), bounds);
  assert.deepEqual(resolved.get('center'), { x: 90, y: 65, width: 100, height: 40 });
  assert.deepEqual(resolved.get('end'), { x: 170, y: 110, width: 100, height: 40 });
  assert.deepEqual(resolved.get('fill'), { x: 10, y: 20, width: 260, height: 130 });
  const game = new UiGame({ name: 'ui-anchors', viewport: { width: 800, height: 450 } });
  const handle = mountManagedUI(game, layout, { commands: {} });
  assert.deepEqual(handle.nodes.get('fill')?.bounds, resolved.get('fill'));
  const fixed = handle.nodes.get('fixed');
  handle.reflow({ width: 700, height: 400 });
  assert.equal(handle.nodes.get('fixed'), fixed);
  assert.deepEqual(handle.nodes.get('end')?.bounds, { x: 70, y: 60, width: 100, height: 40 });
  const beforeInvalid = [...handle.nodes.values()].map(node => ({ ...node.bounds }));
  assert.throws(() => handle.reflow({ width: 500, height: 350 }), /nonpositive bounds/);
  assert.deepEqual([...handle.nodes.values()].map(node => node.bounds), beforeInvalid);
  game.Viewport.resize(800, 450);
  assert.deepEqual(handle.nodes.get('fill')?.bounds, resolved.get('fill'));
  assert.throws(() => game.Viewport.resize(500, 350), /nonpositive bounds/);
  assert.equal(game.Viewport.Config.width, 800);
  assert.deepEqual(handle.nodes.get('fill')?.bounds, resolved.get('fill'));
  handle.dispose();
  assert.throws(() => handle.reflow({ width: 800, height: 450 }), /disposed/);
  assert.equal(JSON.stringify(layout), snapshot);
  const tooSmall = new UiGame({ name: 'ui-small', viewport: { width: 500, height: 350 } });
  assert.throws(() => mountManagedUI(tooSmall, layout, { commands: {} }), /nonpositive bounds/);
  assert.equal(tooSmall.UI.has('responsive/fixed'), false);
});

test('managed UI rejects malformed anchor data in runtime validator', () => {
  const node = { ...title.nodes[0], anchors: { horizontal: 'right' } };
  assert.throws(() => validateManagedUILayout({ ...title, nodes: [node] }), /missing referenceSize/);
  assert.throws(() => validateManagedUILayout({ ...title, referenceSize: { width: 0, height: 360 } }), /referenceSize/);
  assert.throws(() => validateManagedUILayout({ ...title, referenceSize: { width: 640, height: 360 }, nodes: [{ ...node, anchors: { horizontal: 'diagonal' } }] }), /invalid anchors/);
});

test('reflow preserves focus and scroll state while clamping to the resized viewport', () => {
  const game = new UiGame({ name: 'ui-reflow', viewport: { width: 200, height: 100 } });
  const layout: ManagedUILayoutData = { schemaVersion: 1, id: 'reflow', referenceSize: { width: 200, height: 100 }, nodes: [
    { id: 'list', type: 'scroll', bounds: { x: 0, y: 0, width: 100, height: 50 }, anchors: { vertical: 'stretch' }, contentHeight: 150, children: ['item'] },
    { id: 'item', type: 'button', bounds: { x: 5, y: 110, width: 80, height: 20 }, text: 'Open', command: 'open' },
  ] };
  const view = mountManagedUI(game, layout, { commands: { open: () => {} } });
  const scroll = view.nodes.get('list') as UIScrollView;
  game.UI.setFocus(scroll); scroll.scrollTo(100);
  view.reflow({ width: 200, height: 150 });
  assert.equal(scroll.ScrollY, 50);
  assert.equal(scroll.isFocused, true);
  assert.equal(view.nodes.get('list'), scroll);
  view.reflow({ width: 200, height: 100 });
  assert.equal(scroll.ScrollY, 50);
  view.dispose();
});

test('managed UI rolls back widgets if an add fails', () => {
  const game = new UiGame({ name: 'ui-rollback' });
  game.Fonts.add('heading', { family: 'Georgia' });
  const original = game.UI.add.bind(game.UI);
  let calls = 0;
  game.UI.add = node => { if (++calls === 2) throw new Error('add failure'); original(node); };
  assert.throws(() => mountManagedUI(game, title, { commands: { 'start-game': () => {} }, resolveText: key => key }), /add failure/);
  assert.equal(game.UI.has('title/backdrop'), false);
  assert.equal(game.UI.has('title/heading'), false);
});

test('modal traversal reveals scroll children and excludes controls disabled after mounting', () => {
  const game = new UiGame({ name: 'modal-scroll' });
  const calls: string[] = [];
  const layout: ManagedUILayoutData = { schemaVersion: 1, id: 'list', modal: true, nodes: [
    { id: 'scroll', type: 'scroll', bounds: { x: 0, y: 10, width: 100, height: 60 }, contentHeight: 180, children: ['one', 'two'] },
    { id: 'one', type: 'button', text: 'One', command: 'one', bounds: { x: 0, y: 10, width: 80, height: 20 } },
    { id: 'two', type: 'button', text: 'Two', command: 'two', bounds: { x: 0, y: 160, width: 80, height: 20 } }
  ] };
  const mounted = mountManagedUI(game, layout, { commands: { one: () => calls.push('one'), two: () => calls.push('two') } });
  const scroll = mounted.nodes.get('scroll') as UIScrollView;
  const one = mounted.nodes.get('one')!, two = mounted.nodes.get('two')!;
  assert.ok(scroll.isFocused);
  game.UI.handleKeyDown('ArrowDown');
  one.enabled = false;
  game.UI.handleKeyDown('Enter');
  assert.deepEqual(calls, []);
  game.UI.handleKeyDown('Tab');
  assert.ok(two.isFocused);
  assert.equal(scroll.ScrollY, 110);
  game.UI.handleKeyDown('Enter');
  assert.deepEqual(calls, ['two']);
  const other = new UIButton({ id: 'second-modal', bounds: { x: 0, y: 0, width: 80, height: 20 }, label: 'Second' });
  game.UI.add(other);
  const close = game.UI.pushModal([other]);
  scroll.enabled = false;
  close();
  assert.equal(two.isFocused, false);
  game.UI.setFocus(two);
  assert.equal(two.isFocused, false);
  scroll.enabled = true;
  one.enabled = true;
  game.UI.setFocus(one);
  assert.equal(scroll.ScrollY, 0);
  mounted.dispose();
});
