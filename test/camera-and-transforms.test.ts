import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Camera2D,
  Game,
  GameElement,
  GameElementManager,
  GameLog,
  GameLogLevels,
  GameViewport,
  SpriteManager,
} from '../src';

class TransformElement extends GameElement {
  onUpdate(_game: Game, _timeDelta: number): void {}
  onDraw(_game: Game, _timeDelta: number): void {}
}

test('Camera2D converts world/screen coordinates, clamps to bounds, follows, and culls', () => {
  const logger = new GameLog('test', GameLogLevels.warn);
  const target = new TransformElement(logger, { name: 'player', pos: { x: 950, y: 50 } });

  const cam = new Camera2D({
    viewportWidth: 400,
    viewportHeight: 300,
    zoom: 2,
    bounds: { x: 0, y: 0, width: 1000, height: 800 },
  });

  // At zoom 2, half-view is 100x75, so min center is (100, 75), max center is (900, 725)
  cam.followTarget = target;
  cam.update(0.016);
  assert.equal(cam.x, 900);
  assert.equal(cam.y, 75);

  const screen = cam.worldToScreen({ x: 900, y: 75 });
  assert.deepEqual(screen, { x: 200, y: 150 });
  const roundTrip = cam.screenToWorld(screen);
  assert.deepEqual(roundTrip, { x: 900, y: 75 });

  assert.equal(cam.isVisible({ x: 850, y: 50, width: 20, height: 20 }), true);
  assert.equal(cam.isVisible({ x: 0, y: 0, width: 10, height: 10 }), false);

  cam.shake(5, 0.1);
  cam.update(0.05);
  assert.ok(Math.abs(cam.ShakeOffset.x) <= 5);
  cam.update(0.1);
  assert.deepEqual(cam.ShakeOffset, { x: 0, y: 0 });
});

test('GameElementManager.getWorldPosition resolves parent hierarchy and detects cycles', () => {
  const logger = new GameLog('test', GameLogLevels.warn);
  const manager = new GameElementManager(logger);

  const root = new TransformElement(logger, { name: 'ship', pos: { x: 100, y: 200 } });
  const turret = new TransformElement(logger, { name: 'turret', parent: 'ship', pos: { x: 10, y: -5 } });
  manager.add(root);
  manager.add(turret);

  assert.deepEqual(manager.getWorldPosition('turret'), { x: 110, y: 195 });

  const a = new TransformElement(logger, { name: 'a', parent: 'b' });
  const b = new TransformElement(logger, { name: 'b', parent: 'a' });
  manager.add(a);
  manager.add(b);
  assert.throws(() => manager.getWorldPosition('a'), /Cyclic parent hierarchy/);
});

test('GameViewport applies beginCamera/endCamera and element rotation/flip/alpha', () => {
  const ops: Array<{ op: string; args: unknown[] }> = [];
  const fakeCtx: Record<string, any> = {
    globalAlpha: 1,
    save: () => ops.push({ op: 'save', args: [] }),
    restore: () => ops.push({ op: 'restore', args: [] }),
    translate: (...args: unknown[]) => ops.push({ op: 'translate', args }),
    rotate: (...args: unknown[]) => ops.push({ op: 'rotate', args }),
    scale: (...args: unknown[]) => ops.push({ op: 'scale', args }),
    setTransform: (...args: unknown[]) => ops.push({ op: 'setTransform', args }),
    drawImage: (...args: unknown[]) => ops.push({ op: 'drawImage', args }),
  };

  const fakeCanvas = {
    width: 0,
    height: 0,
    commands: () => fakeCtx,
  } as unknown as HTMLCanvasElement;

  const prevImage = (globalThis as any).Image;
  class ReadyImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    complete = true;
    naturalWidth = 32;
    src = '';
  }
  (globalThis as any).Image = ReadyImage;

  try {
    const logger = new GameLog('test', GameLogLevels.warn);
    const sprites = new SpriteManager(logger);
    sprites.addSource('hero', 'hero.png');

    const viewport = new GameViewport(sprites, logger, { width: 400, height: 300, dpr: 1 });
    viewport.attachCanvas(fakeCanvas);

    const cam = new Camera2D({ viewportWidth: 400, viewportHeight: 300, x: 50, y: 60, zoom: 2 });
    viewport.beginCamera(cam);
    const el = new TransformElement(logger, {
      name: 'hero',
      sprite: 'hero',
      pos: { x: 10, y: 20 },
      rotation: Math.PI / 2,
      flipX: true,
      alpha: 0.5,
    });
    viewport.drawElement(el);
    viewport.endCamera();

    assert.ok(ops.some((o) => o.op === 'scale' && o.args[0] === 2 && o.args[1] === 2));
    assert.ok(ops.some((o) => o.op === 'rotate' && o.args[0] === Math.PI / 2));
    assert.ok(ops.some((o) => o.op === 'scale' && o.args[0] === -1 && o.args[1] === 1));
    assert.equal(fakeCtx.globalAlpha, 0.5);
  } finally {
    (globalThis as any).Image = prevImage;
  }
});
