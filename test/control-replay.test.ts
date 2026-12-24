import test from 'node:test';
import assert from 'node:assert/strict';
import {
  captureInputFrame, controlProfile, FixedReplay, GameMouseButtons, InputManager,
  loadControlProfile, saveControlProfile, SaveManager, SubtitleTrack,
} from '../src';

test('a profile persists, remaps without stuck keys and rejects invalid data atomically', () => {
  const input = new InputManager(), saves = new SaveManager('actions');
  const rect = {x:0, y:0, width:16, height:24};
  input.applyProfile({actions:{use:[' ', {gamepadButton:1}, {touchRect:rect}], click:[{mouseButton:GameMouseButtons.left}]}});
  rect.width = 0;
  assert.equal(loadControlProfile(saves,'P1'), null);
  saveControlProfile(saves, 'P1', input.getProfile());
  input.setKeyState(' ', true);
  input.update();
  assert.equal(input.currentDevice,'keyboard');
  assert.ok(input.isActionPressed('use'));
  input.applyProfile({actions:{alt:[' ']}});
  input.update();
  assert.ok(!input.isActionPressed('alt'));
  input.setKeyState(' ',false); input.setKeyState(' ',true); input.update();
  assert.ok(input.isActionJustPressed('alt'));
  assert.throws(()=>input.applyProfile({actions:{bad:[{gamepadButton:-1}]}}),RangeError);
  assert.ok(input.hasAction('alt'));
  input.applyProfile(loadControlProfile(saves,'P1')!);
  input.setTouchPoint(1,10,5,true);
  input.update();
  assert.equal(input.currentDevice,'touch');
  assert.ok(input.isActionPressed('use'));
  input.setMouseButtonState(GameMouseButtons.left,true);
  input.update();
  assert.equal(input.currentDevice,'mouse');
  assert.ok(input.isActionPressed('click') && input.isActionPressed('use'));
  assert.throws(()=>controlProfile({actions:{}, deadzone:1}), RangeError);
});

test('analog settings survive save/load and drift or a held pad does not steal prompts', () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const pad = {index:0,connected:true,buttons:[{pressed:false}],axes:[0.1,-0.75]};
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>[pad]}});
  try {
    const input = new InputManager(), saves = new SaveManager('actions');
    saveControlProfile(saves, 'P2',{actions:{use:[{gamepadButton:0}]},deadzone:0.2,sensitivity:2,invertedAxes:[1]});
    input.applyProfile(loadControlProfile(saves,'P2')!);
    pad.buttons[0].pressed = true;
    input.pollGamepads(); input.update();
    assert.equal(input.currentDevice,'gamepad');
    assert.deepEqual(captureInputFrame(input,[0,1]).axes,[0,1]);
    input.setKeyState('w',true); input.pollGamepads();
    assert.equal(input.currentDevice,'keyboard');
    input.setSuppressed(true); input.setSuppressed(false); input.pollGamepads();
    assert.equal(input.getGamepadAxis(1),0);
    pad.connected=false; input.pollGamepads(); input.update();
    assert.equal(input.getGamepadAxis(1),0);
    pad.connected=true; input.pollGamepads(); input.update();
    assert.equal(input.currentDevice,'gamepad');
    assert.equal(input.getGamepadAxis(1),1);
    assert.ok(input.isActionJustPressed('use'));
    input.clearAll();
    assert.equal(input.currentDevice,null);

    pad.buttons[0].pressed = false;
    pad.axes = [0.3,0];
    input.applyProfile({actions:{},deadzone:0.5});
    input.pollGamepads();
    assert.equal(input.getGamepadAxis(0),0);
    input.applyProfile({actions:{},deadzone:0.1});
    input.pollGamepads();
    assert.equal(input.getGamepadAxis(0),0);
    assert.equal(input.currentDevice,null);
    pad.axes[0] = 0;
    input.pollGamepads();
    pad.axes[0] = 0.3;
    input.pollGamepads();
    assert.equal(input.getGamepadAxis(0),0.3);
    assert.equal(input.currentDevice,'gamepad');
  } finally {
    if (prior) Object.defineProperty(globalThis,'navigator',prior);
    else Reflect.deleteProperty(globalThis,'navigator');
  }
});

test('recorded gameplay seeks from checkpoints across JSON, independent of current devices', () => {
  const initial = {distance:0,jumps:0}, input = new InputManager();
  const step = (state: typeof initial, frame: ReturnType<typeof captureInputFrame>, dt: number) => {
    if (frame.held.includes('walk')) state.distance += dt;
    if (frame.pressed.includes('jump')) state.jumps++;
  };
  const tape = new FixedReplay(0.25,initial);
  input.bindAction('walk',['d']);
  input.bindAction('jump',[' ']);
  input.setKeyState('d',true);
  for (let i=0; i<8; i++) {
    input.setKeyState(' ',i===1 || i===2 || i===7);
    input.setTouchPoint(2,i,i,true);
    input.update();
    const frame = captureInputFrame(input,[]);
    tape.record(frame);
    step(initial, frame, tape.stepSeconds);
    if (i===3) tape.checkpoint(initial);
  }
  input.clearAll();
  const dump = tape.snapshot();
  assert.equal(dump.frames[1].touches[0].x,1);
  assert.deepEqual(dump.frames[3].released,['jump']);
  const restored = FixedReplay.restore(dump);
  assert.equal(restored.firstDivergence(step),null);
  const mismatch = restored.firstDivergence((state, frame, dt) => step(state, frame, dt * 2));
  assert.equal(mismatch?.tick,4);
  assert.equal(mismatch?.actual.distance,2);
  dump.checkpoints[1].state.jumps=99;
  let steps=0;
  assert.deepEqual(restored.seek(8,(s,f,dt)=>{steps++;step(s,f,dt);}),initial);
  assert.equal(steps,4);
  assert.deepEqual(restored.seek(2,step),{distance:0.5,jumps:1});
  assert.deepEqual(restored.seek(0,step),{distance:0,jumps:0});
  assert.throws(()=>restored.seek(9,step),RangeError);
  assert.throws(()=>new FixedReplay(0.01,{score:Infinity}),TypeError);
  assert.throws(()=>FixedReplay.restore({...dump,checkpoints:[...dump.checkpoints,dump.checkpoints[0]]}),RangeError);
});

test('restore rejects missing checkpoint state before seeking and preserves explicit null', () => {
  const tape = new FixedReplay(1/60, null);
  tape.record(captureInputFrame(new InputManager(), []));
  tape.checkpoint(null);
  const data = JSON.parse(JSON.stringify(tape.snapshot()));
  assert.equal(FixedReplay.restore(data).seek(1,()=>{}),null);
  delete data.checkpoints[1].state;
  assert.throws(()=>FixedReplay.restore(data), TypeError);
});

test('subtitles handle overlap, exact half-open boundaries and backwards time',()=>{
  const track = new SubtitleTrack([{start:1,end:3,text:'Two'},{start:0,end:2,speaker:'A',text:'One'}]);
  assert.equal(track.at(-1),'');
  assert.equal(track.at(1),'A: One\nTwo');
  assert.equal(track.at(2),'Two');
  assert.equal(track.at(3),'');
  assert.equal(track.at(0),'A: One');
  assert.throws(()=>new SubtitleTrack([{start:1,end:1,text:'Bad'}]),RangeError);
});
