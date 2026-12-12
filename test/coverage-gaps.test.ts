import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AnimationPlayer,
  Game,
  GameFontManager,
  GameLog,
  GameLogLevels,
  GameViewport,
  Scene,
  SpriteManager,
  TileMap,
  UIButton,
  UILabel,
  UIManager,
  UIPanel,
  UIProgressBar,
  UIStack,
} from '../src';

test('GameFontManager validates duplicate and missing font IDs', () => {
  const logger = new GameLog('test', GameLogLevels.warn);
  const fonts = new GameFontManager(logger);

  assert.equal(fonts.get('default').family, 'Arial');
  fonts.add('hud', { family: 'monospace', size: '16px', color: '#0f0' });
  assert.equal(fonts.get('hud').size, '16px');
  const token = fonts.get('hud');
  assert.equal(fonts.has('hud'), true);
  assert.equal(fonts.remove('hud'), true);
  assert.equal(fonts.has('hud'), false);
  assert.equal(fonts.remove('default'), false);
  assert.equal(fonts.has('default'), true);
  fonts.add('hud', { family: 'monospace' });
  assert.notEqual(fonts.get('hud'), token);

  assert.throws(() => fonts.add('hud'), /already set/);
  assert.throws(() => fonts.get('missing'), /not set/);
});

test('SceneManager and AnimationPlayer handle validation and removal branches', () => {
  class DummyGame extends Game {
    onReady(): void {}
    onDisengaged(): void {}
  }
  const game = new DummyGame({ name: 'CovGame' });
  const scene = new Scene(game.Logger, { id: 'intro' });
  game.Scenes.add(scene);
  assert.equal(game.Scenes.has('intro'), true);
  assert.equal(game.Scenes.get('intro'), scene);
  game.Scenes.switchTo('intro', game);
  assert.equal(game.Scenes.Current, scene);
  assert.equal(game.Scenes.remove('intro'), true);
  assert.equal(game.Scenes.remove('intro'), false);
  assert.equal(game.Scenes.Current, null);
  assert.throws(() => game.Scenes.get('intro'), /not found/);

  const anim = new AnimationPlayer();
  assert.equal(anim.CurrentFrame, null);
  assert.throws(() => anim.addClip({ id: 'empty', frames: [], fps: 10 }), /at least one frame/);
  assert.throws(() => anim.addClip({ id: 'badfps', frames: ['f1'], fps: 0 }), /greater than 0/);
  anim.addClip({ id: 'idle', frames: ['f1', 'f2'], fps: 5 });
  assert.throws(() => anim.addClip({ id: 'idle', frames: ['f1'], fps: 5 }), /already registered/);
  assert.throws(() => anim.play('nope'), /does not exist/);

  anim.play('idle');
  assert.equal(anim.CurrentClipId, 'idle');
  assert.equal(anim.FrameIndex, 0);
  anim.stop();
  assert.equal(anim.IsPlaying, false);
});

test('TileMap chunk caching and error guards work with DOM canvas', () => {
  const prevDoc = (globalThis as any).document;
  const prevImage = (globalThis as any).Image;
  const drawCalls: unknown[][] = [];

  class ReadyImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    complete = true;
    naturalWidth = 32;
    src = '';
  }

  const fakeChunkCtx = {
    clearRect: () => {},
    drawImage: () => {},
  };

  (globalThis as any).Image = ReadyImage;
  (globalThis as any).document = {
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => fakeChunkCtx,
    }),
  };

  try {
    const map = new TileMap({
      columns: 2,
      rows: 2,
      tileWidth: 16,
      tileHeight: 16,
      chunkSize: 2,
      tilePalette: { '1': 'tile1' },
    });

    assert.throws(() => map.addLayer({ name: 'bad', data: [1] }), /expected 4 cells/);
    map.addLayer({ name: 'base', data: [1, 0, 0, 1] });
    assert.throws(() => map.addLayer({ name: 'base', data: [1, 0, 0, 1] }), /already exists/);
    assert.throws(() => map.setTile('missing', 0, 0, 1), /does not exist/);
    assert.throws(() => map.setTile('base', 9, 0, 1), /out of bounds/);
    assert.equal(map.getTile('base', -1, 0), null);

    const logger = new GameLog('test', GameLogLevels.warn);
    const sprites = new SpriteManager(logger);
    sprites.addSource('tile1', 'tile1.png');
    const viewport = new GameViewport(sprites, logger, { width: 64, height: 64, dpr: 1 });
    viewport.attachCanvas({
      width: 0,
      height: 0,
      getContext: () => ({
        globalAlpha: 1,
        setTransform: () => {},
        drawImage: (...args: unknown[]) => drawCalls.push(args),
      }),
    } as unknown as HTMLCanvasElement);

    map.draw(viewport, sprites);
    assert.equal(drawCalls.length, 1); // 1 cached chunk blitted
    map.setTile('base', 0, 1, 1);
    map.draw(viewport, sprites);
    assert.equal(drawCalls.length, 2); // rebuilt dirty chunk and blitted
  } finally {
    (globalThis as any).document = prevDoc;
    (globalThis as any).Image = prevImage;
  }
});

test('UIManager and widgets draw and manage removal/clear', () => {
  const ops: string[] = [];
  const fakeCtx = {
    font: '',
    textBaseline: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    setTransform: () => {},
    fillRect: () => ops.push('fillRect'),
    strokeRect: () => ops.push('strokeRect'),
    fillText: () => ops.push('fillText'),
    measureText: (t: string) => ({ width: t.length * 6 }),
  };

  const logger = new GameLog('test', GameLogLevels.warn);
  const viewport = new GameViewport(new SpriteManager(logger), logger, { width: 320, height: 240, dpr: 1 });
  viewport.attachCanvas({ width: 0, height: 0, getContext: () => fakeCtx } as unknown as HTMLCanvasElement);

  const ui = new UIManager();
  const panel = new UIPanel({ id: 'p', bounds: { x: 0, y: 0, width: 200, height: 150 }, borderColor: '#fff' });
  const stack = new UIStack({ id: 's', bounds: { x: 10, y: 10, width: 180, height: 100 }, direction: 'horizontal' });
  const lbl = new UILabel({ id: 'l', bounds: { x: 0, y: 0, width: 60, height: 20 }, text: 'HP' });
  const bar = new UIProgressBar({ id: 'b', bounds: { x: 0, y: 0, width: 80, height: 16 }, value: 0.5 });
  const btn = new UIButton({ id: 'btn', bounds: { x: 10, y: 80, width: 80, height: 30 }, label: 'Go' });

  stack.addChild(lbl);
  stack.addChild(bar);
  ui.add(panel);
  ui.add(stack);
  ui.add(btn);

  assert.throws(() => ui.add(panel), /already exists/);
  ui.draw(viewport);
  assert.ok(ops.includes('fillRect'));
  assert.ok(ops.includes('strokeRect'));
  assert.ok(ops.includes('fillText'));

  assert.equal(ui.remove('btn'), true);
  assert.equal(ui.remove('btn'), false);
  ui.clear();
  assert.throws(() => ui.get('p'), /not found/);
});
