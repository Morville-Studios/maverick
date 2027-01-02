import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AnimationPlayer,
  Camera2D,
  GameLog,
  GameLogLevels,
  GameViewport,
  SpriteManager,
  TileMap,
} from '../src';

test('AnimationPlayer advances frames, loops, and fires onComplete on one-shot clips', () => {
  const anim = new AnimationPlayer();
  const completed: string[] = [];
  anim.onComplete = (id) => completed.push(id);

  anim.addClip({ id: 'walk', frames: ['w1', 'w2', 'w3'], fps: 10, loop: true });
  anim.addClip({ id: 'attack', frames: ['a1', 'a2'], fps: 10, loop: false });

  anim.play('walk');
  assert.equal(anim.CurrentFrame, 'w1');

  anim.update(0.1);
  assert.equal(anim.CurrentFrame, 'w2');
  anim.update(0.2);
  assert.equal(anim.CurrentFrame, 'w1'); // looped back

  anim.play('attack');
  assert.equal(anim.CurrentFrame, 'a1');
  anim.update(0.1);
  assert.equal(anim.CurrentFrame, 'a2');
  anim.update(0.1);
  assert.equal(anim.IsPlaying, false);
  assert.deepEqual(completed, ['attack']);
});

test('TileMap supports orthogonal/isometric coordinates, setTile/getTile, and culled draw', () => {
  const ortho = new TileMap({
    columns: 4,
    rows: 4,
    tileWidth: 32,
    tileHeight: 32,
    orientation: 'orthogonal',
    tilePalette: { '1': 'grass' },
  });
  ortho.addLayer({
    name: 'ground',
    data: [
      1, 1, 0, 0,
      1, 0, 0, 0,
      0, 0, 0, 0,
      0, 0, 0, 1,
    ],
  });
  assert.equal(ortho.getTile('ground', 0, 0), 1);
  ortho.setTile('ground', 2, 2, 1);
  assert.equal(ortho.getTile('ground', 2, 2), 1);
  assert.deepEqual(ortho.tileToWorld(2, 3), { x: 64, y: 96 });
  assert.deepEqual(ortho.worldToTile(65, 97), { x: 2, y: 3 });

  const iso = new TileMap({
    columns: 4,
    rows: 4,
    tileWidth: 64,
    tileHeight: 32,
    orientation: 'isometric',
  });
  assert.deepEqual(iso.tileToWorld(2, 1), { x: 32, y: 48 });
  assert.deepEqual(iso.worldToTile(32, 48), { x: 2, y: 1 });

  // Verify culled draw in headless Node context
  const drawn: Array<{ dx: number; dy: number }> = [];
  const fakeCtx: Record<string, any> = {
    globalAlpha: 1,
    setTransform: () => {},
    drawImage: (_img: unknown, dx: number, dy: number) => drawn.push({ dx, dy }),
  };
  const fakeCanvas = { width: 0, height: 0, commands: () => fakeCtx } as unknown as HTMLCanvasElement;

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
    sprites.addSource('grass', 'grass.png');
    const viewport = new GameViewport(sprites, logger, { width: 64, height: 64, dpr: 1 });
    viewport.attachCanvas(fakeCanvas);

    // Camera covers (0..64, 0..64): tiles (0,0), (1,0), (0,1), and touching (2,2) draw; (3,3) at (96,96) is culled
    const cam = new Camera2D({ viewportWidth: 64, viewportHeight: 64, x: 32, y: 32 });
    ortho.draw(viewport, sprites, cam);
    assert.equal(drawn.length, 4);
    assert.equal(drawn.some((d) => d.dx === 96 && d.dy === 96), false);
    sprites.unload('grass');
    drawn.length = 0;
    ortho.draw(viewport, sprites, cam);
    assert.equal(drawn.length, 0);
    sprites.addSource('grass', 'replacement.png');
    ortho.draw(viewport, sprites, cam);
    assert.equal(drawn.length, 4);
  } finally {
    (globalThis as any).Image = prevImage;
  }
});
