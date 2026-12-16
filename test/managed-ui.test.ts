import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, UIButton, UIDialogBox, UILabel, UIScrollView, mountManagedUI, resolveManagedUIBounds, validateManagedUILayout, type ManagedUILayoutData } from '../src';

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
  handle.dispose();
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
