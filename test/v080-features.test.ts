import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Blackboard,
  Camera2D,
  CollisionBox,
  CollisionSets,
  CollisionSystem,
  Game,
  GameElement,
  GameLog,
  GameLogLevels,
  KinematicBody,
  ObjectPool,
  ParallaxLayer,
  Scene,
  SoundMixer,
  StateMachine,
} from '../src/index';

class DummyBox extends GameElement {
  onUpdate() {}
  onDraw() {}
}

class TestGame extends Game {
  onReady() {}
  onDisengaged() {}
}

test('StateMachine transitions, guards, elapsed time, and signals work across genres', () => {
  type FighterState = 'idle' | 'jab' | 'block';
  const ctx = { stamina: 10, ticks: 0, log: [] as string[] };
  const fsm = new StateMachine<FighterState, typeof ctx>(ctx);
  const transitions: string[] = [];
  fsm.onTransition.connect((e) => transitions.push(`${e.from ?? 'none'}->${e.to}`));

  fsm
    .addState('idle', {
      onEnter: () => ctx.log.push('enter:idle'),
      onUpdate: () => { ctx.ticks += 1; },
      onExit: (to) => ctx.log.push(`exit:idle:${to}`),
    })
    .addState('jab', {
      canEnter: (_from, c) => c.stamina >= 5,
      onEnter: (_from, c) => { c.stamina -= 5; ctx.log.push('enter:jab'); },
    })
    .addState('block', {
      canEnter: (_from, c) => c.stamina >= 100,
    });

  assert.equal(fsm.setState('idle'), true);
  fsm.update(0.25);
  assert.equal(fsm.StateElapsed, 0.25);
  assert.equal(ctx.ticks, 1);

  assert.equal(fsm.setState('block'), false);
  assert.equal(fsm.Current, 'idle');

  assert.equal(fsm.setState('jab'), true);
  assert.equal(fsm.Current, 'jab');
  assert.equal(ctx.stamina, 5);
  assert.deepEqual(transitions, ['none->idle', 'idle->jab']);
});

test('ObjectPool pre-warms, enforces maxSize, and recycles instances', () => {
  let created = 0;
  const pool = new ObjectPool({
    initialSize: 2,
    maxSize: 3,
    create: () => ({ id: ++created, active: false }),
    reset: (b) => { b.active = false; },
  });

  assert.equal(pool.AvailableCount, 2);
  assert.equal(pool.ActiveCount, 0);

  const a = pool.acquire()!;
  const b = pool.acquire()!;
  const c = pool.acquire()!;
  const d = pool.acquire();

  assert.ok(a && b && c);
  assert.equal(d, null);
  assert.equal(pool.ActiveCount, 3);
  assert.equal(pool.AvailableCount, 0);

  a.active = true;
  assert.equal(pool.release(a), true);
  assert.equal(a.active, false);
  assert.equal(pool.ActiveCount, 2);
  assert.equal(pool.AvailableCount, 1);

  pool.releaseAll();
  assert.equal(pool.ActiveCount, 0);
  assert.equal(pool.AvailableCount, 3);
});

test('Blackboard tracks state, increments, watchers, and JSON round-trip', () => {
  const board = new Blackboard({ score: 10 });
  const seen: Array<[unknown, unknown]> = [];
  const unwatch = board.watch<number>('score', (val, prev) => seen.push([val, prev]));

  assert.equal(board.increment('score', 15), 25);
  assert.equal(board.get('score'), 25);
  assert.deepEqual(seen, [[25, 10]]);

  unwatch();
  board.set('score', 30);
  assert.equal(seen.length, 1);

  const json = board.toJSON();
  const copy = new Blackboard();
  copy.fromJSON(json);
  assert.equal(copy.get('score'), 30);
});

test('SceneManager animated fade transition switches at midpoint and completes', () => {
  const game = new TestGame({ name: 'TransTest', viewport: { width: 320, height: 180, fps: 60 } });
  const events: string[] = [];
  class MenuScene extends Scene {
    onExit() { events.push('exit:menu'); }
  }
  class ArenaScene extends Scene {
    onEnter() { events.push('enter:arena'); }
  }
  const s1 = new MenuScene(game.Logger, { id: 'menu' });
  const s2 = new ArenaScene(game.Logger, { id: 'arena' });
  game.Scenes.add(s1);
  game.Scenes.add(s2);
  game.Scenes.switchTo('menu', game);

  game.Scenes.switchTo('arena', game, { type: 'fade', duration: 0.4, color: '#000000' });
  assert.equal(game.Scenes.IsTransitioning, true);
  assert.equal(game.Scenes.Current?.Id, 'menu');

  game.Scenes.update(game, 0.1);
  assert.equal(game.Scenes.Current?.Id, 'menu');

  game.Scenes.update(game, 0.12);
  assert.equal(game.Scenes.Current?.Id, 'arena');
  assert.equal(game.Scenes.IsTransitioning, true);

  game.Scenes.update(game, 0.25);
  assert.equal(game.Scenes.IsTransitioning, false);
  assert.deepEqual(events, ['exit:menu', 'enter:arena']);
  game.terminate();
});

test('ParallaxLayer computes camera-relative and auto-scroll wrapped offsets', () => {
  const cam = new Camera2D({ viewportWidth: 400, viewportHeight: 200, x: 300, y: 100 });
  const layer = new ParallaxLayer({
    scrollFactorX: 0.5,
    scrollFactorY: 0,
    autoScrollX: 20,
    tileWidth: 100,
    tileHeight: 100,
    repeatX: true,
    repeatY: false,
  });

  layer.update(1);
  const offset = layer.computeOffset(cam);
  // camX = 300 - 200 = 100 -> -100 * 0.5 + 20 = -30 -> wrapped in [-100, 0)
  assert.equal(offset.x, -30);
  assert.equal(offset.y, 0);
});

test('GameElement.flash tracks hit-flash duration and decays with updateFlash', () => {
  const log = new GameLog('flash', GameLogLevels.warn);
  const el = new DummyBox(log, { name: 'fighter' });
  assert.equal(el.IsFlashing, false);
  el.flash('#ff0000', 0.1);
  assert.equal(el.IsFlashing, true);
  assert.equal(el.FlashColor, '#ff0000');
  el.updateFlash(0.05);
  assert.equal(el.IsFlashing, true);
  el.updateFlash(0.06);
  assert.equal(el.IsFlashing, false);
});

test('SoundMixer.computeSpatialMix computes distance falloff and stereo pan', () => {
  const left = SoundMixer.computeSpatialMix({ x: -180, y: 0 }, { x: 0, y: 0 }, 600, 1);
  assert.ok(left.volume > 0.6 && left.volume < 0.75);
  assert.equal(left.pan, -0.5);

  const far = SoundMixer.computeSpatialMix({ x: 800, y: 0 }, { x: 0, y: 0 }, 600, 1);
  assert.equal(far.volume, 0);
});

test('KinematicBody.stepTopDown slides along walls and decays knockback impulses', () => {
  const log = new GameLog('topdown', GameLogLevels.warn);
  const makeSolid = (name: string, x: number, y: number, w: number, h: number) => {
    const el = new DummyBox(log, { name, pos: { x, y }, size: { width: w, height: h, scale: 1 } });
    const col = new CollisionSets(1, 0xffffffff);
    col.Active = true;
    col.addBox(new CollisionBox(el, { xOffset: 0, yOffset: 0, width: w, height: h, color: '#0f0' }));
    el.Config.collisions = col;
    return el;
  };
  const player = makeSolid('p', 0, 0, 20, 20);
  const wall = makeSolid('wall', 25, -20, 20, 80);
  const body = new KinematicBody();
  const sys = new CollisionSystem();

  body.applyImpulse(100, 0);
  assert.equal(body.impulseVx, 100);
  const res = body.stepTopDown(player, [wall], 0.1, 100, 120, sys);
  assert.ok(res.x <= 5);
  assert.ok((player.Config.pos?.y ?? 0) > 0);
  assert.ok(body.impulseVx < 100);
});
