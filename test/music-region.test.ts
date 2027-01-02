import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, type MusicLoopRegion, SoundMixer } from '../src';

const markers: MusicLoopRegion = { version:1, sampleRate:48000, startFrame:480, endFrame:960, crossfadeFrames:96 };

function block(channels=2,length=1200,sampleRate=44100) {
  const data = Array.from({length:channels},()=>new Float32Array(length));
  return {numberOfChannels:channels,length,sampleRate,duration:length/sampleRate,getChannelData:(c:number)=>data[c]};
}

class Voice {
  buffer!: ReturnType<typeof block>;
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  playbackRate = {value:1};
  startAt = -1;
  stopAt = -1;
  connected = false;
  onended?: ()=>void;
  connect(){this.connected=true;}
  disconnect(){this.connected=false;}
  start(at:number){this.startAt=at;}
  stop(at=0){this.stopAt=at;}
}

class Clock {
  state = 'running';
  currentTime = 4;
  destination = {};
  original = block();
  sources:Voice[] = [];
  decodes = 0;
  async resume(){ this.state='running'; }
  async suspend(){ this.state='suspended'; }
  createBuffer = block;
  createGain(){
    return {connect(){},disconnect(){}, gain:{value:1,setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}}};
  }
  createBufferSource(){ const node = new Voice(); this.sources.push(node); return node; }
  async decodeAudioData(){ this.decodes++; return this.original; }
}

function setup(t:import('node:test').TestContext) {
  const env = globalThis as any, window = env.window;
  env.window = {AudioContext: Clock};
  t.mock.method(globalThis,'fetch',async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)}));
  const mixer = new SoundMixer(new GameLog('music',GameLogLevels.warn),0);
  t.after(()=>{mixer.dispose(); if(window===undefined) delete env.window; else env.window=window;});
  mixer.addSource('track','fixture');
  return {mixer,ctx:mixer.outputContext as unknown as Clock};
}

test('region playback shares decoding, preserves the intro and joins stereo lead-in at the decoded rate',async t=>{
  const {mixer,ctx}=setup(t);
  await Promise.all([mixer.preload(),mixer.preload('track')]);
  assert.equal(ctx.decodes,1);
  const input=ctx.original;
  input.getChannelData(0).fill(.25);
  input.getChannelData(1).fill(-.25);
  for (const c of [0,1]) input.getChannelData(c).fill(.5,794,882);
  assert.ok(await mixer.playMusic('track',{region:markers, rate:.8}));
  const first=ctx.sources[0];
  assert.deepEqual([first.startAt,first.loop,first.loopStart,first.loopEnd,first.playbackRate.value],[0,true,.01,.02,.8]);
  for (const c of [0,1]) {
    const joined=first.buffer.getChannelData(c), original=input.getChannelData(c);
    assert.deepEqual(joined.subarray(0,794),original.subarray(0,794));
    for (let i=0;i<88;i++) {
      const phase=i*Math.PI/174;
      assert.ok(Math.abs(joined[794+i]-(.5*Math.cos(phase)+original[353+i]*Math.sin(phase)))<1e-7);
    }
    assert.equal(original[881],.5);
    assert.equal(joined[881],original[440]);
  }
  await mixer.crossfadeMusic('track',.2,{region:markers});
  assert.equal(ctx.sources[1].buffer,first.buffer);
  assert.ok(first.stopAt>4);
  mixer.stopMusic();
  assert.ok(ctx.sources.every(node=>!node.connected && node.stopAt===0));
  assert.ok(await mixer.playMusic('track'));
  assert.equal(ctx.sources[2].buffer,input);
});

test('scheduled loop handles cancel before or after the repeat and close with the mixer',async t=>{
  const {mixer,ctx}=setup(t);
  assert.equal(mixer.schedule('track',{region:markers}),null);
  assert.equal(await mixer.playMusic('track',{region:markers}),false);
  await mixer.preload();
  for(const patch of [{startFrame:2},{endFrame:2000},{crossfadeFrames:1},{startFrame:.2},{version:2}])
    assert.throws(()=>mixer.schedule('track',{region:{...markers,...patch} as MusicLoopRegion}),RangeError);
  const a=mixer.schedule('track',{region:markers,at:5,bus:'music'})!;
  assert.equal(ctx.sources.at(-1)?.startAt,5);
  a.cancel();
  assert.equal(await a.finished,'cancelled');
  const prepared=ctx.sources.at(-1)?.buffer;
  for (let i=0;i<64;i++) {
    const track=mixer.schedule('track',{region:markers,at:5+i})!;
    assert.equal(ctx.sources.at(-1)?.buffer,prepared);
    track.cancel();
    assert.equal(await track.finished,'cancelled');
  }
  assert.equal(ctx.decodes,1);
  const b=mixer.schedule('track',{region:markers,rate:2})!;
  ctx.currentTime+=3;
  assert.equal(b.elapsed,6);
  mixer.stopAll();
  assert.equal(await b.finished,'cancelled');
  assert.ok(ctx.sources.every(node=>!node.connected));
});

test('mobile interruptions, stale decodes and delayed starts respect the current owner',async t=>{
  const {mixer,ctx}=setup(t);
  const first=mixer.preload();
  mixer.unload('track');
  mixer.addSource('track','replacement');
  await first;
  assert.equal(mixer.getSourceState('track'),'idle');
  await mixer.preload();
  ctx.state='interrupted';
  mixer.setPageSuspended(true);
  await mixer.unlock();
  assert.equal(ctx.state,'interrupted');
  mixer.setPageSuspended(false);
  await mixer.unlock();
  assert.equal(ctx.state,'running');
  const delayed=mixer.playMusic('track');
  mixer.stopMusic();
  assert.equal(await delayed,false);
  assert.equal(ctx.sources.length,0);
});

test('cancelled preloads release loading state without clearing another decode',async t=>{
  const {mixer}=setup(t);
  const abort = new AbortController();
  const pending = mixer.preload('track',abort.signal);
  abort.abort();
  await pending;
  assert.equal(mixer.getSourceState('track'),'idle');
  const retry = new AbortController();
  const next = mixer.preload('track',retry.signal);
  const shared = mixer.preload('track');
  retry.abort();
  await Promise.all([next,shared]);
  assert.equal(mixer.getSourceState('track'),'ready');
});

test('mixer disposal clears in-flight state even before the load settles',async t=>{
  const {mixer}=setup(t);
  const pending=mixer.preload();
  mixer.dispose();
  assert.equal(mixer.getSourceState('track'),'idle');
  await pending;
  assert.equal(mixer.getSourceState('track'),'idle');
});
