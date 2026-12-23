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

test('one-shot handles follow the suspended audio clock and finish exactly once', async () => {
  const prev = (globalThis as any).window;
  let clock = 2;
  const starts: number[] = [];
  const ends: Array<() => void> = [];
  class Context {
    get currentTime() { return clock; }
    state = 'suspended';
    destination = {};
    createGain() { return {gain:{value:1}, connect(){}}; }
    createBufferSource() {
      return {onended:null as null|(()=>void), playbackRate:{value:1}, connect(){}, disconnect(){},
        start(t:number) { starts.push(t); ends.push(this.onended!); }, stop(){}};
    }
  }
  (globalThis as any).window = {AudioContext:Context};
  try {
    const mixer = new SoundMixer(new GameLog('test',GameLogLevels.warn),0);
    const buffer = {duration:1} as AudioBuffer;
    const a = mixer.schedule(buffer,{at:mixer.audioTime!+.06})!;
    const b = mixer.schedule(buffer,{at:a.startTime,rate:2})!;
    assert.deepEqual(starts,[2.06,2.06]);
    assert.equal(b.elapsed,0);
    a.cancel(); ends[0]();
    assert.equal(await a.finished,'cancelled');
    const replacement = mixer.schedule(buffer)!;
    clock = 2.31;
    assert.equal(b.elapsed,.5);
    assert.equal(a.elapsed,0);
    clock = 2.56;
    ends[1](); b.cancel();
    assert.equal(await b.finished,'ended');
    assert.equal(b.elapsed,1);
    mixer.dispose();
    assert.equal(await replacement.finished,'cancelled');
    assert.equal(mixer.schedule(buffer),null);
  } finally { (globalThis as any).window = prev; }
});
