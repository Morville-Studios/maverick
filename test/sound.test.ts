import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, SoundMixer } from '../src';

test('SoundMixer handles non-DOM environment and validates sources', async () => {
  const logger = new GameLog('test', GameLogLevels.warn);
  const mixer = new SoundMixer(logger, 2);

  mixer.addSource('hit', 'hit.wav');
  const first = mixer.getSourceRegistration('hit');
  assert.ok(first);
  assert.throws(() => mixer.addSource('hit', 'hit2.wav'), /already exists/);
  assert.equal(mixer.getSourceRegistration('hit'), first);
  assert.equal(mixer.unload('hit'), true);
  assert.equal(mixer.getSourceRegistration('hit'), null);
  mixer.addSource('hit', 'hit.wav');
  assert.notEqual(mixer.getSourceRegistration('hit'), first);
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

test('SoundMixer dispose and reopen close audio contexts without losing registrations or bus settings', () => {
  const previousWindow = (globalThis as any).window;
  const contexts: Array<{ state: string; closed: boolean }> = [];
  class FakeContext {
    state = 'running';
    closed = false;
    currentTime = 0;
    destination = {};
    constructor() { contexts.push(this); }
    createGain() { return { gain: { value: 1, setValueAtTime(value: number) { this.value = value; } }, connect() {} }; }
    async suspend() { this.state = 'suspended'; }
    async close() { this.state = 'closed'; this.closed = true; }
  }
  (globalThis as any).window = { AudioContext: FakeContext };
  try {
    const mixer = new SoundMixer(new GameLog('audio-reopen', GameLogLevels.warn), 0);
    mixer.addSource('cue', 'cue.wav');
    const registration = mixer.getSourceRegistration('cue');
    mixer.setBusVolume('music', 0.25);
    mixer.setBusMuted('sfx', true);
    mixer.dispose();
    assert.equal(contexts[0].closed, true);
    mixer.reopen();
    assert.equal(contexts.length, 2);
    assert.equal(mixer.getSourceRegistration('cue'), registration);
    assert.equal(mixer.getBusVolume('music'), 0.25);
    assert.equal(mixer.isBusMuted('sfx'), true);
    mixer.dispose();
    assert.equal(contexts[1].closed, true);
  } finally {
    (globalThis as any).window = previousWindow;
  }
});

test('stereo outputs preserve playback, disconnect independently and expire on disposal', () => {
  const previous = (globalThis as any).window;
  class Context {
    state='running';
    destination={context:this,numberOfInputs:1};
    nodes: Set<unknown>[]=[];
    createGain(){
      const links=new Set<unknown>();
      this.nodes.push(links);
      return {gain:{value:1},connect:(target:unknown)=>links.add(target),
        disconnect:(target?:unknown)=>target ? links.delete(target) : links.clear()};
    }
    async close(){this.state='closed';}
  }
  (globalThis as any).window={AudioContext:Context};
  try {
    const mixer=new SoundMixer(new GameLog('routing',GameLogLevels.warn),0);
    const ctx=mixer.outputContext!;
    const master=(ctx as unknown as Context).nodes[0];
    const out={context:ctx,numberOfInputs:1} as unknown as AudioNode;
    const release=mixer.connectOutput(out);
    assert.equal(mixer.connectOutput(out),release);
    assert.throws(()=>mixer.connectOutput(ctx.destination));
    assert.equal(master.size,2);
    release();
    mixer.connectOutput(out);
    release();
    assert.equal(master.size,2);
    mixer.dispose();
    assert.deepEqual([...master],[ctx.destination]);
    assert.equal(mixer.outputContext,null);
    mixer.reopen();
    assert.throws(()=>mixer.connectOutput(out));
    mixer.dispose();
  } finally { (globalThis as any).window=previous; }
});
