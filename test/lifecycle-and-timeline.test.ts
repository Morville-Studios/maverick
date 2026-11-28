import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AnimationTimeline,
  Game,
  GameLog,
  GameLogLevels,
  SoundMixer,
  SpriteManager,
} from '../src';

class AutoResumeGame extends Game {
  onReady(): void {}
  onDisengaged(): void {}
}

test('MAV-009: SpriteManager.unload and SoundMixer.unload release cached entries cleanly', () => {
  const logger = new GameLog('unload', GameLogLevels.info);
  const sprites = new SpriteManager(logger);
  (sprites as any).sources['sheet'] = {
    id: 'sheet',
    path: 'sheet.png',
    state: 'ready',
    image: { width: 32, height: 32, complete: true, naturalWidth: 32 },
  };
  sprites.addSprite('hero', 'sheet', {
    source: 'sheet',
    spriteCoordinates: { x: 0, y: 0, width: 16, height: 16 },
    renderOffset: { x: 0, y: 0 },
  });
  assert.equal(sprites.hasSprite('hero'), true);
  assert.equal(sprites.unload('sheet'), true);
  assert.equal(sprites.getSource('sheet'), null);
  assert.equal(sprites.hasSprite('hero'), false);
  assert.equal(sprites.unload('missing'), false);

  const mixer = new SoundMixer(logger, 2);
  mixer.addSource('coin', 'coin.wav');
  assert.equal(mixer.unload('coin'), true);
  assert.throws(() => mixer.getSourceState('coin'), /does not exist/);
  assert.equal(mixer.unload('missing'), false);
});

test('MAV-009: Game autoResumeOnFocus resumes after visibilitychange pause', () => {
  const origDoc = (globalThis as any).document;
  const listeners = new Map<string, Function>();
  const fakeDoc: any = {
    hidden: false,
    addEventListener: (ev: string, fn: Function) => listeners.set(ev, fn),
    removeEventListener: (ev: string) => listeners.delete(ev),
  };
  (globalThis as any).document = fakeDoc;

  const game = new AutoResumeGame({ name: 'AutoResume', autoResumeOnFocus: true });
  try {
    game.start();
    assert.equal(game.step(1 / 60), 1);

    fakeDoc.hidden = true;
    listeners.get('visibilitychange')!();
    assert.equal(game.step(1 / 60), 0); // paused

    fakeDoc.hidden = false;
    listeners.get('visibilitychange')!();
    assert.equal(game.step(1 / 60), 1); // resumed automatically
  } finally {
    game.terminate();
    (globalThis as any).document = origDoc;
  }
});

test('MAV-009: AnimationTimeline interpolates tracks and fires cues deterministically', () => {
  const tl = new AnimationTimeline(1.0, false);
  const actor = { x: 0, alpha: 0 };
  const cues: string[] = [];
  let completed = false;

  tl.addTrack({
    target: actor,
    property: 'x',
    keyframes: [{ time: 0, value: 0 }, { time: 1, value: 100 }],
  });
  tl.addCue(0.5, () => cues.push('halfway'));
  tl.onComplete = () => {
    completed = true;
  };

  tl.play();
  tl.update(0.25);
  assert.equal(actor.x, 25);
  assert.deepEqual(cues, []);

  tl.update(0.25);
  assert.equal(actor.x, 50);
  assert.deepEqual(cues, ['halfway']);

  tl.update(0.5);
  assert.equal(actor.x, 100);
  assert.equal(completed, true);
  assert.equal(tl.IsPlaying, false);
});
