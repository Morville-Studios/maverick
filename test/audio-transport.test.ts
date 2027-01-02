import test, {type TestContext} from 'node:test';
import assert from 'node:assert/strict';
import {AudioTransport} from '../src/AudioTransport';
import {SoundMixer} from '../src/SoundMixer';
import {GameLog, GameLogLevels} from '../src/GameLog';

const buffer = {duration:4, sampleRate:44100, length:176400} as AudioBuffer;

class Voice {
  playbackRate = {value:1};
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  timing: number[] = [];
  connected = false;
  onended?: () => void;
  connect() { this.connected=true; }
  disconnect() { this.connected=false; }
  start(...args:number[]) { this.timing=args; }
  stop() {}
}

class Clock {
  currentTime = 0;
  destination = {};
  state = 'running';
  voices: Voice[] = [];
  gains: {value:number}[] = [];
  decodes = 0;
  createBufferSource() {
    const voice = new Voice();
    this.voices.push(voice);
    return voice;
  }
  createGain() {
    const gain = {value:1,setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}};
    this.gains.push(gain);
    return {gain, connect() {}, disconnect() {}};
  }
  async decodeAudioData() { this.decodes++; return buffer; }
  async resume() { this.state='running'; }
  async suspend() { this.state='suspended'; }
}

function setup(t:TestContext) {
  const env = globalThis as any, saved = env.window;
  env.window = {AudioContext:Clock};
  const mixer = new SoundMixer(new GameLog('transport',GameLogLevels.warn),0);
  t.after(() => {mixer.dispose(); if(saved===undefined) delete env.window; else env.window=saved;});
  const clock = mixer.outputContext as unknown as Clock;
  return {clock,mixer,cue:new AudioTransport(mixer)};
}

test('two scheduled clips retain sample offsets, exclusive trim ends and independent cancellation', async t => {
  const {clock,mixer} = setup(t);
  const at=1837/44100;
  const slow=mixer.schedule(buffer,{at,offset:.25,endOffset:1.25})!;
  const fast=mixer.schedule(buffer,{at,offset:.5,endOffset:1.5,rate:2})!;
  assert.deepEqual(clock.voices.map(v=>v.timing),[[at,.25,1],[at,.5,1]]);
  assert.equal(fast.position,.5);
  clock.currentTime=at+.5;
  assert.equal(fast.position,1.5);
  assert.equal(slow.position,.75);
  slow.cancel();
  clock.voices[1].onended!();
  assert.deepEqual(await Promise.all([slow.finished,fast.finished]),['cancelled','ended']);
  for (const invalid of [{offset:-1},{offset:1,endOffset:1},{endOffset:5},{loop:true,endOffset:1}])
    assert.throws(()=>mixer.schedule(buffer,invalid),RangeError);
});

test('seeks, pause and resume follow the audio clock and only the live cue ends once', async t => {
  const {clock,cue} = setup(t);
  let ends=0;
  assert.ok(await cue.play(buffer,{offset:.5,rate:2,endOffset:3,onEnded:()=>ends++}));
  const stale=clock.voices[0].onended!;
  clock.currentTime=.25;
  cue.pause();
  clock.currentTime=12;
  assert.equal(cue.position,1);
  cue.seek(1.25);
  assert.equal(clock.voices.length,1);
  assert.ok(cue.resume());
  assert.deepEqual(clock.voices[1].timing,[12,1.25,1.75]);
  cue.seek(2);
  cue.seek(.75);
  stale();
  await Promise.resolve();
  assert.equal(ends,0);
  assert.equal(clock.voices.filter(v=>v.connected).length,1);
  assert.throws(()=>cue.seek(3),RangeError);
  const finish=clock.voices[3].onended!;
  finish();
  finish();
  await Promise.resolve();
  assert.deepEqual([ends,cue.position,cue.elapsed,cue.state],[1,3,3,'stopped']);
  assert.ok(clock.voices.every(v=>!v.connected));
});

test('replace or dispose cancels even uncooperative producers and ignores their late completion', async t => {
  const {clock,cue,mixer}=setup(t);
  let resolve!: (value:AudioBuffer)=>void;
  let signal!: AbortSignal;
  let started!: ()=>void;
  const ready=new Promise<void>(ok=>{started=ok;});
  const pending=cue.play(s=>new Promise<AudioBuffer>(ok=>{signal=s;resolve=ok;started();}));
  await ready;
  const replacement=cue.play(buffer,{loop:true,offset:3.75});
  assert.equal(await pending,false);
  assert.equal(signal.aborted,true);
  resolve(buffer);
  assert.equal(await replacement,true);
  clock.currentTime=.5;
  assert.deepEqual([cue.position,cue.elapsed],[.25,4.25]);
  cue.pause();
  mixer.stopAll();
  assert.equal(cue.resume(),false);
  assert.equal(clock.voices.length,1);
  const next=cue.play(buffer);
  mixer.dispose();
  assert.equal(await next,false);
  assert.equal(cue.state,'stopped');
});

test('pending seeks, denied autoplay, load failures and retry do not leak voices', async t => {
  const {cue,clock}=setup(t);
  clock.state='suspended';
  clock.resume=async()=>{throw Error('gesture required');};
  assert.equal(await cue.play(buffer),false);
  clock.state='running';
  await assert.rejects(cue.play(async()=>{throw Error('load');}),/load/);
  const retry=cue.play(async()=>buffer);
  cue.seek(.5);
  cue.seek(.875);
  assert.ok(await retry);
  assert.deepEqual(clock.voices.map(v=>v.timing),[[0,.875]]);
});

test('six rematches reuse one decode and respect mute, interrupted fades and resampled loop markers', async t => {
  const {mixer,cue,clock}=setup(t);
  t.mock.method(globalThis,'fetch',async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)}));
  mixer.addSource('theme','fixture');
  const region={version:1 as const,sampleRate:48000,startFrame:24000,endFrame:72000};
  for(let i=0;i<6;i++){
    mixer.setBusMuted('music',i%2===0);
    assert.equal(clock.gains[2].value,i%2);
    assert.ok(await cue.play('theme',{bus:'music',region}));
    assert.equal(clock.voices.filter(v=>v.connected).length,1);
    assert.equal(cue.position,0);
    clock.currentTime+=1.5;
    assert.equal(cue.position,.5);
    assert.equal(cue.elapsed,1.5);
    cue.seek(2.75);
    assert.equal(cue.position,.75);
  }
  assert.equal(clock.decodes,1);
  cue.stop();
  assert.ok(clock.voices.every(v=>!v.connected));
  assert.ok(await mixer.crossfadeMusic('theme',0,{region}));
  assert.ok(await mixer.crossfadeMusic('theme',1,{region}));
  assert.equal(clock.voices.filter(v=>v.connected).length,2);
  const transition=mixer.crossfadeMusic('theme',1,{region});
  mixer.stopMusic();
  assert.equal(await transition,false);
  assert.ok(clock.voices.every(v=>!v.connected));
});

test('pausing during decode cannot revive an unloaded registration on resume', async t => {
  const {mixer,cue,clock}=setup(t);
  t.mock.method(globalThis,'fetch',async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)}));
  mixer.addSource('clip','old');
  const pending=cue.play('clip');
  cue.pause();
  assert.ok(await pending);
  assert.equal(cue.state,'paused');
  mixer.unload('clip');
  mixer.addSource('clip','replacement');
  await mixer.preload('clip');
  assert.equal(cue.resume(),false);
  assert.equal(clock.voices.length,0);
  assert.equal(cue.state,'stopped');
});
