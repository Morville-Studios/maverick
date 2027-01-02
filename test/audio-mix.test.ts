import test, {type TestContext} from 'node:test';
import assert from 'node:assert/strict';
import {mixMonoPCM, transformVoice} from '../src/AudioMix';

class Samples {
  readonly channels:Float32Array[];
  readonly numberOfChannels:number;
  readonly sampleRate:number;
  readonly length:number;
  constructor({numberOfChannels=1,sampleRate,length}:AudioBufferOptions){
    this.numberOfChannels=numberOfChannels;
    this.sampleRate=sampleRate;
    this.length=length;
    this.channels=Array.from({length:numberOfChannels},()=>new Float32Array(length));
  }
  getChannelData(c:number){return this.channels[c];}
}

function setup(t:TestContext){
  const saved=Object.getOwnPropertyDescriptor(globalThis,'AudioBuffer');
  Object.defineProperty(globalThis,'AudioBuffer',{value:Samples,configurable:true});
  t.after(()=>{
    if(saved)Object.defineProperty(globalThis,'AudioBuffer',saved);
    else Reflect.deleteProperty(globalThis,'AudioBuffer');
  });
}

test('AU7 exact beat alignment, per-source channel average, final clamp and duration clipping',()=>{
  const marker=Math.round(44100/24);
  const a=Float32Array.of(.5,.75,-.75,.25,1);
  const b=Float32Array.of(0,.75,-.75,-.25,1);
  const clips=[
    {start:marker,channels:[a,b]},
    {start:marker+1,channels:[Float32Array.of(.75,-.75,2)]},
    {start:marker+1,channels:[Float32Array.of(-.75,.25)]},
    {start:marker+6,channels:[a]}
  ];
  const pcm=mixMonoPCM(marker+4,clips);
  assert.equal(pcm.length,marker+4);
  assert.ok(pcm.subarray(0,marker).every(v=>v===0));
  assert.deepEqual(pcm.subarray(marker),Float32Array.of(.25,.75,-1,1));
  assert.deepEqual(mixMonoPCM(pcm.length,clips),pcm);
  assert.deepEqual(a,Float32Array.of(.5,.75,-.75,.25,1));
  for(const clip of [{start:-1,channels:[a]},{start:.1,channels:[a]},
    {start:0,channels:[]},{start:0,channels:[a,b.subarray(1)]}])
    assert.throws(()=>mixMonoPCM(20,[clip]),RangeError);
  const abort=new AbortController();
  abort.abort();
  assert.throws(()=>mixMonoPCM(20,clips,abort.signal),{name:'AbortError'});
});

function frequency(buffer:AudioBuffer,c:number){
  const data=buffer.getChannelData(c);
  const from=Math.round(data.length/4),end=Math.round(3*data.length/4);
  let cycles=0;
  for(let i=from;i<end;i++)if(data[i-1]<=0&&data[i]>0)cycles++;
  return {hz:cycles*buffer.sampleRate/(end-from),resolution:buffer.sampleRate/(end-from)};
}

test('AU4 independent pitch and speed preserve stereo phase, input and final burst',t=>{
  setup(t);
  const sampleRate=16000;
  const input=new AudioBuffer({length:sampleRate,sampleRate,numberOfChannels:2});
  const left=input.getChannelData(0),right=input.getChannelData(1);
  for(let i=0;i<input.length;i++){
    if(i<sampleRate*.85||i>=sampleRate*.98){
      left[i]=.5*Math.sin(2*Math.PI*200*i/sampleRate);
      right[i]=-.5*left[i];
    }
  }
  const original=left.slice();
  assert.equal(transformVoice(input),input);
  for(const [semitones,tempo] of [[12,1],[-12,1],[0,1.25],[12,.8]]){
    const out=transformVoice(input,{semitones,tempo});
    assert.equal(out.length,Math.round(input.length/tempo));
    assert.equal(out.numberOfChannels,2);
    assert.equal(out.sampleRate,sampleRate);
    const {hz,resolution}=frequency(out,0);
    assert.ok(Math.abs(hz-200*2**(semitones/12))<=2*resolution,JSON.stringify({semitones,tempo,hz}));
    const a=out.getChannelData(0),b=out.getChannelData(1);
    assert.ok(a.every((v,i)=>Number.isFinite(v)&&Math.abs(v*.5+b[i])<1e-6));
    assert.ok(a.subarray(Math.round(a.length*.98)).some(v=>Math.abs(v)>.1));
    assert.deepEqual(a,transformVoice(input,{semitones,tempo}).getChannelData(0));
    assert.deepEqual(left,original);
  }
});

test('AU4 aborted and invalid transforms reject, and very short signals stay finite',t=>{
  setup(t);
  const clip=new AudioBuffer({length:3,sampleRate:44100});
  clip.getChannelData(0).set([.1,-.2,.3]);
  const abort=new AbortController();
  abort.abort();
  assert.throws(()=>transformVoice(clip,{},abort.signal),{name:'AbortError'});
  for(const outOfRange of [{tempo:0},{tempo:NaN},{tempo:2.01},{semitones:-13},{semitones:13}])
    assert.throws(()=>transformVoice(clip,outOfRange),RangeError);
  const out=transformVoice(clip,{semitones:12,tempo:.5});
  assert.equal(out.length,6);
  assert.ok(out.getChannelData(0).every(Number.isFinite));
});
