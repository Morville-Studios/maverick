import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CollisionBox,
  CollisionSets,
  Game,
  GameElement,
  GameLog,
  GameLogLevels,
  GameViewport,
  SpriteManager,
  isoToWorld,
  worldToIso,
} from '../src';

class DrawableElement extends GameElement {
  drawOrder: string[];
  constructor(logger: GameLog, name: string, y: number, zIndex = 0, drawOrder: string[] = []) {
    super(logger, { name, pos: { x: 10, y }, zIndex });
    this.drawOrder = drawOrder;
  }
  onUpdate(_game: Game, _timeDelta: number): void {}
  onDraw(_game: Game, _timeDelta: number): void {
    this.drawOrder.push(this.Config.name);
  }
}

test('worldToIso and isoToWorld round-trip 2.5D coordinates', () => {
  const tile = { tileWidth: 64, tileHeight: 32 };
  const iso = worldToIso(3, 2, 0, tile);
  assert.deepEqual(iso, { x: 32, y: 80 });

  const world = isoToWorld(iso.x, iso.y, tile);
  assert.deepEqual(world, { x: 3, y: 2 });

  const elevated = worldToIso(3, 2, 16, tile);
  assert.deepEqual(elevated, { x: 32, y: 64 });
});

test('GameElementManager.redrawSorted sorts by zIndex then pos.y', () => {
  const logger = new GameLog('test', GameLogLevels.warn);
  const drawOrder: string[] = [];

  class DummyGame extends Game {
    onReady(): void {}
    onDisengaged(): void {}
    onUpdate(): void {}
    onDraw(): void {}
  }

  const game = new DummyGame({ name: 'IsoSort' });
  game.Elements.add(new DrawableElement(logger, 'front', 100, 0, drawOrder));
  game.Elements.add(new DrawableElement(logger, 'back', 20, 0, drawOrder));
  game.Elements.add(new DrawableElement(logger, 'overlay', 10, 5, drawOrder));
  game.Elements.add(new DrawableElement(logger, 'ground', 200, -1, drawOrder));

  game.Elements.redrawSorted(game, 0.016);
  assert.deepEqual(drawOrder, ['ground', 'back', 'front', 'overlay']);
});

test('GameViewport applies DPR, SpriteConfig crop/scale/offset, font style, and collision debug', () => {
  const calls: Array<{ op: string; args: unknown[] }> = [];
  const fakeCtx: Record<string, any> = {
    font: '',
    textBaseline: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    setTransform: (...args: unknown[]) => calls.push({ op: 'setTransform', args }),
    clear: (...args: unknown[]) => calls.push({ op: 'clearRect', args }),
    fillRect: (...args: unknown[]) => calls.push({ op: 'fillRect', args }),
    drawImage: (...args: unknown[]) => calls.push({ op: 'drawImage', args }),
    beginPath: () => calls.push({ op: 'beginPath', args: [] }),
    rect: (...args: unknown[]) => calls.push({ op: 'rect', args }),
    stroke: () => calls.push({ op: 'stroke', args: [] }),
    fillText: (...args: unknown[]) => calls.push({ op: 'fillText', args: [fakeCtx.textBaseline, ...args] }),
    strokeText: (...args: unknown[]) => calls.push({ op: 'strokeText', args }),
  };

  const fakeCanvas = {
    width: 0,
    height: 0,
    commands: () => fakeCtx,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 360, height: 270 }),
  } as unknown as HTMLCanvasElement;

  const prevImage = (globalThis as any).Image;
  class ReadyImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    complete = true;
    naturalWidth = 128;
    src = '';
  }
  (globalThis as any).Image = ReadyImage;

  try {
    const logger = new GameLog('test', GameLogLevels.warn);
    const sprites = new SpriteManager(logger);
    sprites.addSource('sheet', 'sheet.png');
    sprites.addSprite('heroIdle', 'sheet', {
      source: 'sheet',
      spriteCoordinates: { x: 32, y: 0, width: 16, height: 24 },
      renderOffset: { x: -8, y: -12 },
      scale: 2,
    });

    const viewport = new GameViewport(sprites, logger, {
      width: 360,
      height: 270,
      dpr: 2,
      showCollisions: true,
    });
    viewport.attachCanvas(fakeCanvas);

    assert.equal(fakeCanvas.width, 720);
    assert.equal(fakeCanvas.height, 540);
    assert.equal(calls.length, 0); // The viewport applies DPR only at GPU submission.

    const collisions = new CollisionSets();
    collisions.Active = true;
    const el = new DrawableElement(logger, 'hero', 50, 0);
    el.Config.sprite = 'heroIdle';
    el.Config.collisions = collisions;
    collisions.addBox(new CollisionBox(el, { xOffset: 1, yOffset: 2, width: 14, height: 20, color: '#0f0' }));

    viewport.drawElement(el);
    const drawCall = calls.find((c) => c.op === 'drawImage');
    assert.ok(drawCall);
    // (image, sx=32, sy=0, sw=16, sh=24, dx=10-8=2, dy=50-12=38, dw=32, dh=48)
    assert.deepEqual(drawCall.args.slice(1), [32, 0, 16, 24, 2, 38, 32, 48]);

    const rectCall = calls.find((c) => c.op === 'rect');
    assert.deepEqual(rectCall?.args, [11, 52, 14, 20]);

    viewport.drawText('Hi', { x: 5, y: 6 }, {
      style: 'italic',
      variant: 'small-caps',
      weight: 'bold',
      size: '16px',
      family: 'sans-serif',
      color: '#fff',
    });
    assert.equal(fakeCtx.font, 'italic small-caps bold 16px sans-serif');
    const textCall = calls.find((c) => c.op === 'fillText');
    assert.deepEqual(textCall?.args, ['top', 'Hi', 5, 6]);
  } finally {
    (globalThis as any).Image = prevImage;
  }
});
