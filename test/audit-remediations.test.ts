import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Camera2D,
  CollisionBox,
  CollisionSets,
  CollisionSystem,
  Game,
  GameElement,
  GameElementManager,
  GameLog,
  GameLogLevels,
  GameViewport,
  PrefabRegistry,
  Scene,
  SceneManager,
  SceneSerializer,
  SoundMixer,
  SpriteManager,
  TileMap,
} from '../src';

class TestActor extends GameElement {
  onUpdate(): void {}
  onDraw(): void {}
}

class DummyGame extends Game {
  onReady(): void {}
  onDisengaged(): void {}
}

test('MAV-001.03: TileMap does not cache blank orthogonal chunks while sprite images are still loading', () => {
  const origDoc = (globalThis as any).document;
  let drawCalls = 0;
  (globalThis as any).document = {
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => ({
        clearRect: () => {},
        drawImage: () => {
          drawCalls += 1;
        },
      }),
    }),
  };

  try {
    const logger = new GameLog('tile-cache', GameLogLevels.info);
    const sprites = new SpriteManager(logger);
    const viewport = new GameViewport(sprites, logger, { width: 128, height: 128 });
    viewport.attachCanvas({
      width: 0,
      height: 0,
      style: {},
      getContext: () => ({
        save: () => {},
        restore: () => {},
        setTransform: () => {},
        clearRect: () => {},
        fillRect: () => {},
        drawImage: () => {},
      }),
    } as any);

    const map = new TileMap({
      columns: 1,
      rows: 1,
      tileWidth: 32,
      tileHeight: 32,
      orientation: 'orthogonal',
      tilePalette: { '1': 'grass' },
    });
    map.addLayer({ name: 'ground', data: [1] });

    // First draw: image not loaded yet -> should NOT lock in a blank cache
    map.draw(viewport, sprites);
    assert.equal(drawCalls, 0);

    // Simulate image becoming ready
    (sprites as any).sources['grass'] = {
      id: 'grass',
      path: 'grass.png',
      state: 'ready',
      image: { width: 32, height: 32, complete: true, naturalWidth: 32 },
    };
    map.draw(viewport, sprites);
    assert.equal(drawCalls, 1);
  } finally {
    (globalThis as any).document = origDoc;
  }
});

test('MAV-001.04: Camera2D.isVisible accounts for camera rotation and shake offset', () => {
  const cam = new Camera2D({
    viewportWidth: 200,
    viewportHeight: 100,
    x: 0,
    y: 0,
    zoom: 1,
    rotation: Math.PI / 2,
  });
  // Unrotated half-height is 50, but rotated 90 deg, half-width (100) extends vertically to y = +-100
  assert.equal(cam.isVisible({ x: -10, y: 80, width: 20, height: 10 }), true);

  cam.rotation = 0;
  cam.shake(40, 0.5);
  cam.update(0.016);
  // Ensure shake offset is reflected in visibility bounds
  const offset = cam.ShakeOffset;
  const edgeX = offset.x >= 0 ? 100 + offset.x - 5 : -100 + offset.x - 5;
  assert.equal(cam.isVisible({ x: edgeX, y: 0, width: 10, height: 10 }), true);
});

test('MAV-001.05: CollisionSystem tracks pair identity by element instance across same-name replacement', () => {
  const logger = new GameLog('col-id', GameLogLevels.info);
  const events: string[] = [];

  const target = new TestActor(logger, { name: 'target', pos: { x: 0, y: 0 } });
  const tCol = new CollisionSets(0b10, 0b01);
  tCol.Active = true;
  tCol.addBox(new CollisionBox(target, { xOffset: 0, yOffset: 0, width: 32, height: 32, color: '#f00' }));
  target.Config.collisions = tCol;

  const makeHero = (tag: string) => {
    const h = new TestActor(logger, { name: 'hero', pos: { x: 4, y: 4 } });
    const col = new CollisionSets(0b01, 0b10);
    col.Active = true;
    col.addBox(new CollisionBox(h, { xOffset: 0, yOffset: 0, width: 16, height: 16, color: '#0f0' }));
    col.onCollisionEnter = () => events.push(`enter:${tag}`);
    col.onCollisionStay = () => events.push(`stay:${tag}`);
    col.onCollisionExit = () => events.push(`exit:${tag}`);
    h.Config.collisions = col;
    return h;
  };

  const cs = new CollisionSystem(64);
  const heroA = makeHero('A');
  cs.step([heroA, target]);
  assert.deepEqual(events, ['enter:A']);

  // Replace heroA with a new instance sharing the same name 'hero'
  const heroB = makeHero('B');
  cs.step([heroB, target]);
  assert.ok(events.includes('exit:A'));
  assert.ok(events.includes('enter:B'));
  assert.equal(events.includes('stay:B'), false);
});

test('MAV-001.09: SceneManager.remove calls onExit when removing the active scene', () => {
  const logger = new GameLog('scene-rm', GameLogLevels.info);
  const game = new DummyGame({ name: 'SceneRm' });
  const mgr = new SceneManager(logger);
  let exited = 0;

  const s = new Scene(logger, { id: 'level1' });
  s.onExit = () => {
    exited += 1;
  };
  mgr.add(s);
  mgr.switchTo('level1', game);

  assert.equal(mgr.remove('level1'), true);
  assert.equal(exited, 1);
  assert.equal(mgr.Current, null);
});

test('MAV-001.10: CollisionBox resolves parented world position when managed by GameElementManager', () => {
  const logger = new GameLog('col-parent', GameLogLevels.info);
  const mgr = new GameElementManager(logger);
  const parent = new TestActor(logger, { name: 'ship', pos: { x: 100, y: 200 } });
  const child = new TestActor(logger, { name: 'turret', parent: 'ship', pos: { x: 12, y: -8 } });
  const box = new CollisionBox(child, { xOffset: 2, yOffset: 3, width: 10, height: 10, color: '#0f0' });

  mgr.add(parent);
  mgr.add(child);

  assert.equal(box.XPos, 114);
  assert.equal(box.YPos, 195);
  assert.equal(box.X2Pos, 124);
  assert.equal(box.Y2Pos, 205);
});

test('MAV-001.11: SceneSerializer preserves rotation, flipX, flipY, and alpha', () => {
  const logger = new GameLog('ser-vis', GameLogLevels.info);
  const prefabs = new PrefabRegistry();
  prefabs.register('actor', (l, c, s) => new TestActor(l, c, s));

  const scene = new Scene(logger, { id: 'stage' });
  scene.Elements.add(
    prefabs.create('actor', logger, {
      name: 'hero',
      type: 'actor',
      pos: { x: 10, y: 20 },
      rotation: 0.75,
      flipX: true,
      flipY: true,
      alpha: 0.4,
    })
  );

  const json = SceneSerializer.serialize(scene);
  const restored = SceneSerializer.deserialize(json, logger, prefabs);
  const hero = restored.Elements.get('hero');

  assert.equal(hero.Config.rotation, 0.75);
  assert.equal(hero.Config.flipX, true);
  assert.equal(hero.Config.flipY, true);
  assert.equal(hero.Config.alpha, 0.4);
});

test('MAV-001.12: SoundMixer.stopAll suspends running AudioContext and dispose closes it', () => {
  const logger = new GameLog('snd-dispose', GameLogLevels.info);
  const mixer = new SoundMixer(logger, 2);
  let suspended = 0;
  let closed = 0;
  (mixer as any).audioCtx = {
    state: 'running',
    suspend: async () => {
      suspended += 1;
    },
    close: async () => {
      closed += 1;
    },
  };

  mixer.stopAll();
  assert.equal(suspended, 1);

  mixer.dispose();
  assert.equal(closed, 1);
  assert.equal((mixer as any).audioCtx, null);
});

test('MAV-001.13: TileMap isometric draw anchor aligns visual center (0, 16) with worldToTile (0, 0)', () => {
  const logger = new GameLog('iso-anchor', GameLogLevels.info);
  const sprites = new SpriteManager(logger);
  (sprites as any).sources['grass'] = {
    id: 'grass',
    path: 'grass.png',
    state: 'ready',
    image: { width: 64, height: 32, complete: true, naturalWidth: 64 },
  };
  const drawn: Array<{ dx: number; dy: number }> = [];
  const viewport = new GameViewport(sprites, logger, { width: 256, height: 256 });
  viewport.attachCanvas({
    width: 0,
    height: 0,
    style: {},
    getContext: () => ({
      save: () => {},
      restore: () => {},
      setTransform: () => {},
      clearRect: () => {},
      fillRect: () => {},
      drawImage: (_img: unknown, dx: number, dy: number) => drawn.push({ dx, dy }),
    }),
  } as any);

  const map = new TileMap({
    columns: 2,
    rows: 2,
    tileWidth: 64,
    tileHeight: 32,
    orientation: 'isometric',
    tilePalette: { '1': 'grass' },
  });
  map.addLayer({ name: 'ground', data: [1, 0, 0, 0] });
  map.draw(viewport, sprites);

  // Origin tile (0,0) draws at (-32, 0)..(32, 32), so its visual center is (0, 16)
  assert.deepEqual(drawn[0], { dx: -32, dy: 0 });
  assert.deepEqual(map.worldToTile(0, 16), { x: 0, y: 0 });
  assert.deepEqual(map.worldToTile(32, 48), { x: 2, y: 1 });
});
