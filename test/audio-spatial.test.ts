import assert from 'node:assert/strict';
import test from 'node:test';
import { GameLog, GameLogLevels, SoundMixer } from '../src';

class MockNode {
  destination?: MockNode;
  connect(node: MockNode) { this.destination = node; }
  disconnect() { this.destination = undefined; }
}
class MockWebAudio {
  static instance: MockWebAudio;
  constructor() { MockWebAudio.instance = this; }
  destination = {};
  state = 'suspended';
  sampleRate = 48000;
  fail = false;
  listener = {positionX:{value:0},positionY:{},positionZ:{},forwardX:{value:0},forwardY:{},forwardZ:{},upX:{},upY:{},upZ:{}};
  gains: ReturnType<MockWebAudio['gain']>[]=[];
  pan = Object.assign(new MockNode(),{positionX:{value:0},positionY:{},positionZ:{},maxDistance:0,distanceModel:''});
  filter = Object.assign(new MockNode(),{frequency:{value:0},Q:{}});
  stops = 0;
  source = Object.assign(new MockNode(),{playbackRate:{},onended:null as null | (()=>void),
    stop:()=>this.stops++,start:()=>{if (this.fail) throw Error('Failed start');}});
  async resume() { this.state='running'; }
  async suspend() { this.state='suspended'; }
  async close() { this.state='closed'; }
  async decodeAudioData() { return {duration:5}; }
  createPanner() { return this.pan; }
  createBiquadFilter() { return this.filter; }
  createBufferSource() { return this.source; }
  gain() { return Object.assign(new MockNode(),{gain:{value:1}}); }
  createGain() { const node=this.gain(); this.gains.push(node); return node; }
}

test('moving spatial sound respects mixer lifecycle, environment filtering, bus route and listener',async()=>{
  const prevWindow = (globalThis as any).window, prevFetch = globalThis.fetch;
  (globalThis as any).window = {AudioContext:MockWebAudio};
  globalThis.fetch = async()=>({arrayBuffer:async()=>new ArrayBuffer(0)}) as Response;
  try {
    const mixer = new SoundMixer(new GameLog('spatial',GameLogLevels.warn),0);
    const ctx = MockWebAudio.instance;
    mixer.addSource('action','action.wav');
    assert.equal(mixer.playSpatial3D('action',[0,0,1]),null);
    await mixer.preload();
    assert.equal(mixer.playSpatial3D('action',[0,0,1]),null);
    await mixer.unlock();
    assert.ok(mixer.setListener3D({position:[3,2,0],forward:[2,0,0]}));
    assert.equal(ctx.listener.positionX.value,3);
    assert.equal(ctx.listener.forwardX.value,1);
    assert.throws(()=>mixer.setListener3D({position:[4,0,0],forward:[0,1,0]}),RangeError);
    assert.equal(ctx.listener.positionX.value,3);
    assert.throws(()=>mixer.playSpatial3D('action',[0,0,0],{far:1}),RangeError);
    const voice = mixer.playSpatial3D('action',[4,2,1],{far:12,volume:0.8,loop:true})!;
    assert.equal(ctx.pan.positionX.value,4);
    assert.equal(ctx.pan.distanceModel,'linear');
    assert.equal(ctx.pan.maxDistance,12);
    assert.equal(ctx.source.destination,ctx.filter);
    assert.equal(ctx.filter.destination,ctx.pan);
    assert.equal(ctx.pan.destination?.destination,ctx.gains[1]);
    mixer.setBusMuted('sfx',true);
    assert.equal(ctx.gains[1].gain.value,0);
    voice.move([5,0,0]);
    voice.setEnvironment({gain:0.25,lowpassHz:900});
    assert.equal(ctx.pan.positionX.value,5);
    assert.equal(ctx.filter.frequency.value,900);
    assert.equal(ctx.gains[3].gain.value,0.2);
    ctx.source.onended!();
    assert.equal(voice.active,false);
    assert.equal(ctx.pan.destination,undefined);
    ctx.fail=true;
    assert.throws(()=>mixer.playSpatial3D('action',[0,0,0]),/Failed start/);
    assert.equal(ctx.filter.destination,undefined);
    ctx.fail=false;
    const next = mixer.playSpatial3D('action',[0,0,0])!;
    mixer.dispose(); next.stop();
    assert.equal(next.active,false);
    assert.equal(ctx.stops,1);
    assert.equal(mixer.setListener3D({position:[0,0,0]}),false);
    assert.equal(ctx.state,'closed');
  } finally {
    (globalThis as any).window=prevWindow;
    globalThis.fetch=prevFetch;
  }
});
