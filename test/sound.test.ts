import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, SoundMixer } from '../src';

test('SoundMixer handles non-DOM environment and validates sources', async () => {
  const logger = new GameLog('test', GameLogLevels.warn);
  const mixer = new SoundMixer(logger, 2);

  mixer.addSource('hit', 'hit.wav');
  assert.throws(() => mixer.addSource('hit', 'hit2.wav'), /already exists/);
  await assert.rejects(() => mixer.play('missing'), /does not exist/);

  const played = await mixer.play('hit');
  assert.equal(played, false);
});

test('SoundMixer stopAll returns channels to ready and failed play does not exhaust pool', async () => {
  const prevWindow = (globalThis as any).window;
  const prevAudio = (globalThis as any).Audio;

  let shouldReject = true;
  class FakeAudio {
    src = '';
    muted = false;
    currentTime = 0;
    onplay: (() => void) | null = null;
    onplaying: (() => void) | null = null;
    onwaiting: (() => void) | null = null;
    onpause: (() => void) | null = null;
    onended: (() => void) | null = null;
    async play() {
      if (shouldReject) {
        throw new Error('Autoplay blocked');
      }
      this.onplay?.();
    }
    pause() {
      this.onpause?.();
    }
  }

  (globalThis as any).window = {};
  (globalThis as any).Audio = FakeAudio;

  try {
    const logger = new GameLog('test', GameLogLevels.warn);
    const mixer = new SoundMixer(logger, 2);
    mixer.addSource('sfx', 'sfx.wav');

    // Repeated rejected plays must not exhaust the 2-channel pool
    assert.equal(await mixer.play('sfx'), false);
    assert.equal(await mixer.play('sfx'), false);
    assert.equal(await mixer.play('sfx'), false);

    // Successful plays occupy channels, and stopAll resets them to ready
    shouldReject = false;
    assert.equal(await mixer.play('sfx'), true);
    assert.equal(await mixer.play('sfx'), true);

    mixer.stopAll();
    assert.equal(await mixer.play('sfx'), true);
    assert.equal(await mixer.play('sfx'), true);
  } finally {
    (globalThis as any).window = prevWindow;
    (globalThis as any).Audio = prevAudio;
  }
});
