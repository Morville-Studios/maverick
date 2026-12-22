import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, SoundMixer } from '../src';

test('SoundMixer manages Web Audio buses, preload, and playMusic/stopMusic', async () => {
  const prevWindow = (globalThis as any).window;
  const prevFetch = (globalThis as any).fetch;
  let startedCount = 0;
  let stoppedCount = 0;

  class FakeGain {
    gain = { value: 1 };
    connect() {}
  }

  class FakeSource {
    buffer: unknown = null;
    loop = false;
    playbackRate = { value: 1 };
    onended: (() => void) | null = null;
    connect() {}
    start() {
      startedCount += 1;
    }
    stop() {
      stoppedCount += 1;
    }
  }

  class FakeAudioContext {
    state = 'suspended';
    destination = {};
    async resume() {
      this.state = 'running';
    }
    createGain() {
      return new FakeGain();
    }
    createBufferSource() {
      return new FakeSource();
    }
    async decodeAudioData() {
      return { duration: 1.5 };
    }
  }

  (globalThis as any).window = { AudioContext: FakeAudioContext };
  (globalThis as any).fetch = async () => ({
    arrayBuffer: async () => new ArrayBuffer(8),
  });

  try {
    const logger = new GameLog('test', GameLogLevels.warn);
    const mixer = new SoundMixer(logger, 2);

    mixer.setBusVolume('sfx', 0.5);
    assert.equal(mixer.getBusVolume('sfx'), 0.5);
    mixer.setBusMuted('music', true);
    assert.equal(mixer.isBusMuted('music'), true);

    mixer.addSource('boom', 'boom.ogg');
    mixer.addSource('bgm', 'bgm.ogg');
    assert.equal(mixer.getSourceState('boom'), 'idle');

    await mixer.preload();
    assert.equal(mixer.getSourceState('boom'), 'ready');

    assert.equal(await mixer.play('boom', { bus: 'sfx', volume: 0.8 }), true);
    assert.equal(await mixer.playMusic('bgm'), true);
    assert.equal(startedCount, 2);

    mixer.stopAll();
    assert.equal(stoppedCount, 2);

    const state = mixer as any;
    await mixer.playMusic('bgm', { loop: false });
    const first = state.activeMusicSource;
    await mixer.playMusic('bgm', { loop: false });
    const current = state.activeMusicSource;
    first.onended();
    assert.equal(state.activeMusicSource, current);
    assert.ok(state.activeMusicGain);
    current.onended();
    assert.equal(state.activeMusicSource, null);
    assert.equal(state.activeMusicGain, null);
  } finally {
    (globalThis as any).window = prevWindow;
    (globalThis as any).fetch = prevFetch;
  }
});
