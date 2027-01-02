import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  drawNineSlice,
  GameLog,
  GameLogLevels,
  GameViewport,
  SpriteManager,
  UICheckbox,
  UILabel,
  UIManager,
  UIPanel,
  UIButton,
  UIStack,
  UIScrollView,
  UISlider,
  UITextInput,
} from '../src';

test('Canvas UI Tab traversal skips noninteractive and unavailable widgets', () => {
  const ui = new UIManager();
  const bounds = { x: 0, y: 0, width: 40, height: 20 };
  const first = new UIButton({ id: 'first', bounds, label: 'First' });
  const disabled = new UIButton({ id: 'disabled', bounds, label: 'Disabled', enabled: false });
  const stack = new UIStack({ id: 'stack', bounds });
  let clicks = 0;
  const nested = new UIButton({ id: 'nested', bounds, label: 'Nested', onClick: () => { clicks += 1; } });
  stack.addChild(nested);
  ui.add(new UIPanel({ id: 'panel', bounds }));
  ui.add(first);
  ui.add(disabled);
  ui.add(stack);
  assert.equal(ui.handleKeyDown('Tab'), true);
  assert.equal(first.isFocused, true);
  assert.equal(ui.handleKeyDown('Tab'), true);
  assert.equal(nested.isFocused, true);
  assert.equal(first.isFocused, false);
  assert.equal(ui.handleKeyDown('Tab', true), true);
  assert.equal(first.isFocused, true);
  first.visible = false;
  assert.equal(ui.handleKeyDown('Tab'), true);
  assert.equal(nested.isFocused, true);
  ui.remove('stack');
  assert.equal(nested.isFocused, false);
  ui.add(stack);
  ui.setFocus(nested);
  stack.visible = false;
  assert.equal(ui.handleKeyDown('Enter'), false);
  assert.equal(clicks, 0);
  assert.equal(nested.isFocused, false);
  assert.equal(ui.handleKeyDown('Tab'), false);
  ui.remove('stack');
  assert.equal(ui.handleKeyDown('Tab'), false);
});

test('Canvas UI orders keyboard focus by explicit order with stable ties', () => {
  const ui = new UIManager();
  const bounds = { x: 0, y: 0, width: 40, height: 20 };
  const implicit = new UIButton({ id: 'implicit', bounds, label: 'Implicit' });
  const second = new UIButton({ id: 'second', bounds, label: 'Second', focusOrder: 2 });
  const first = new UIButton({ id: 'first', bounds, label: 'First', focusOrder: 1 });
  const tied = new UIButton({ id: 'tied', bounds, label: 'Tied', focusOrder: 2 });
  for (const node of [implicit, second, first, tied]) ui.add(node);
  for (const node of [first, second, tied, implicit, first]) {
    assert.equal(ui.handleKeyDown('Tab'), true);
    assert.equal(node.isFocused, true);
  }
  assert.equal(ui.handleKeyDown('Tab', true), true);
  assert.equal(implicit.isFocused, true);
  second.enabled = false;
  ui.setFocus(first);
  assert.equal(ui.handleKeyDown('Tab'), true);
  assert.equal(tied.isFocused, true);
});

test('MAV-008: UISlider, UICheckbox, and UITextInput handle pointer and keyboard input', () => {
  const ui = new UIManager();
  let sliderVal = 0;
  let checkedVal = false;
  let submitted = '';

  const slider = new UISlider({
    id: 'vol',
    bounds: { x: 0, y: 0, width: 100, height: 20 },
    min: 0,
    max: 100,
    step: 10,
    value: 20,
    ariaLabel: 'Master Volume',
    onChange: (v) => {
      sliderVal = v;
    },
  });
  const cb = new UICheckbox({
    id: 'mute',
    bounds: { x: 0, y: 30, width: 120, height: 24 },
    label: 'Mute',
    onChange: (c) => {
      checkedVal = c;
    },
  });
  const input = new UITextInput({
    id: 'name',
    bounds: { x: 0, y: 60, width: 160, height: 28 },
    maxLength: 8,
    onSubmit: (v) => {
      submitted = v;
    },
  });

  ui.add(slider);
  ui.add(cb);
  ui.add(input);

  // Drag slider to 75% -> snaps to 80
  ui.handlePointerDown(75, 10);
  ui.handlePointerUp(75, 10);
  assert.equal(slider.Value, 80);
  assert.equal(sliderVal, 80);
  assert.equal(slider.ariaLabel, 'Master Volume');

  // Toggle checkbox via click & Space
  ui.handlePointerDown(10, 40);
  ui.handlePointerUp(10, 40);
  assert.equal(checkedVal, true);
  ui.handleKeyDown(' ');
  assert.equal(checkedVal, false);

  // Type into text input
  ui.setFocus(input);
  ui.handleKeyDown('M');
  ui.handleKeyDown('a');
  ui.handleKeyDown('v');
  ui.handleKeyDown('Backspace');
  ui.handleKeyDown('x');
  ui.handleKeyDown('Enter');
  assert.equal(input.value, 'Max');
  assert.equal(submitted, 'Max');
});

test('UITextInput draws a visible caret at the end of focused text', () => {
  const rects: Array<{ x: number; y: number; width: number; height: number; color: string }> = [];
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    save() {},
    restore() {},
    fillRect(x: number, y: number, width: number, height: number) {
      rects.push({ x, y, width, height, color: this.fillStyle });
    },
    strokeRect() {},
    measureText(text: string) { return { width: text.length * 8 }; },
  };
  const viewport = { Draw: ctx, drawText() {} } as unknown as GameViewport;
  const input = new UITextInput({ id: 'name-caret', bounds: { x: 52, y: 138, width: 152, height: 22 } });
  const ui = new UIManager();
  ui.add(input);
  ui.setFocus(input);

  input.draw(viewport);
  assert.deepEqual(rects.at(-1), { x: 62, y: 142, width: 2, height: 14, color: '#facc15' });

  input.value = 'DON';
  input.draw(viewport);
  assert.deepEqual(rects.at(-1), { x: 86, y: 142, width: 2, height: 14, color: '#facc15' });

  input.value = 'A'.repeat(40);
  input.draw(viewport);
  assert.deepEqual(rects.at(-1), { x: 200, y: 142, width: 2, height: 14, color: '#facc15' });

  ui.setFocus(null);
  rects.length = 0;
  input.draw(viewport);
  assert.equal(rects.length, 1);
});

test('MAV-008: UIScrollView clamps scroll and clips drawing; drawNineSlice draws 9 regions', () => {
  const logger = new GameLog('ui-exp', GameLogLevels.info);
  const sprites = new SpriteManager(logger);
  const viewport = new GameViewport(sprites, logger, { width: 320, height: 200 });
  let clips = 0;
  let drawImageCalls = 0;
  const firstSources: number[][] = [];
  viewport.attachCanvas({
    width: 0,
    height: 0,
    style: {},
    commands: () => ({
      save: () => {},
      restore: () => {},
      setTransform: () => {},
      clear: () => {},
      fillRect: () => {},
      beginPath: () => {},
      rect: () => {},
      clip: () => { clips += 1; },
      translate: () => {},
      fillText: () => {},
      drawImage: (...args: number[]) => { drawImageCalls += 1; firstSources.push(args.slice(1, 5)); },
    }),
  } as any);

  const scroll = new UIScrollView({
    id: 'list',
    bounds: { x: 10, y: 10, width: 100, height: 80 },
    contentHeight: 200,
  });
  scroll.addChild(new UILabel({ id: 'item1', bounds: { x: 10, y: 20, width: 80, height: 20 }, text: 'Item' }));
  scroll.scrollBy(50);
  assert.equal(scroll.ScrollY, 50);
  scroll.scrollBy(500);
  assert.equal(scroll.ScrollY, 120); // clamped to 200 - 80

  scroll.draw(viewport);
  assert.equal(clips, 1);

  drawNineSlice(viewport.Draw, { image: { width: 30, height: 30 } as any, border: 6 }, { x: 0, y: 0, width: 100, height: 60 });
  assert.equal(drawImageCalls, 9);
  drawNineSlice(viewport.Draw, { image: { width: 64, height: 32 } as any, border: 4,
    source: { x: 32, y: 0, width: 32, height: 32 } }, { x: 0, y: 0, width: 100, height: 60 });
  assert.equal(drawImageCalls, 18);
  assert.deepEqual(firstSources[9], [32, 0, 4, 4]);
});
