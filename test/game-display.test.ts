import { recordSurface } from './gpu-probe';
recordSurface();
import assert from 'node:assert/strict';
import test from 'node:test';
import { GameLog, GameLogLevels, GameViewport, SoundMixer, SpriteManager } from '../src';

test('render scale preserves logical size and pointer mapping across resizes', () => {
  const log = new GameLog('display', GameLogLevels.warn);
  const view = new GameViewport(new SpriteManager(log), log, {width:320,height:180,dpr:2});
  const canvas = {
    width:0, height:0, commands:()=>({setTransform(){}}),
    getBoundingClientRect:()=>({left:10,top:20,width:640,height:360})
  } as unknown as HTMLCanvasElement;
  view.attachCanvas(canvas);
  view.setRenderScale(.75);
  assert.deepEqual([canvas.width,canvas.height],[480,270]);
  assert.deepEqual(view.clientToLogical(330,200),{x:160,y:90});
  assert.throws(()=>view.setRenderScale(NaN));
  view.resize(400,200);
  assert.deepEqual([canvas.width,canvas.height],[600,300]);
  view.setRenderScale(1);
  assert.equal(canvas.width,800);
  view.detachCanvas();
});

test('fallback audio follows master and per-bus changes during playback', async () => {
  const env = globalThis as any;
  const {Audio,window} = env;
  const channels: {volume:number}[] = [];
  env.window = {};
  env.Audio = class {
    volume=1;
    constructor(){channels.push(this);}
    async play(){}
    pause(){}
  };
  try {
    const mixer = new SoundMixer(new GameLog('sound',GameLogLevels.warn),1);
    mixer.addSource('song','song.wav');
    mixer.setBusVolume('master',.5);
    await mixer.playMusic('song',{volume:.5});
    assert.equal(channels[0].volume,.25);
    mixer.setBusVolume('music',.5);
    assert.equal(channels[0].volume,.125);
    mixer.setBusMuted('master',true);
    assert.equal(channels[0].volume,0);
    mixer.setBusMuted('master',false);
    assert.equal(channels[0].volume,.125);
    mixer.dispose();
  } finally {
    Object.assign(env,{Audio,window});
  }
});
