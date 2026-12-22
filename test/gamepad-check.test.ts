import test from 'node:test';
import assert from 'node:assert/strict';
import { GamepadCheck, gamepadStick, InputManager } from '../src';

test('stick speed increases continuously outside the dead zone and caps diagonals', () => {
  assert.equal(gamepadStick(.1, .1).magnitude, 0);
  assert.ok(Math.abs(gamepadStick(.575, 0).x - .5) < 1e-9);
  assert.equal(gamepadStick(1, -1).magnitude, 1);
  assert.equal(gamepadStick(0, -1).y, -1);
});

test('controller diagnostics distinguish holds, release and interruption', () => {
  const check = new GamepadCheck();
  const sample = (value:number, t:number) => check.sample({
    buttons:[value,value].map(v=>({pressed:v>.5,value:v,touched:true})), axes:[value]
  }, t);
  sample(.8, 10); sample(1, 150); sample(0, 310);
  assert.equal(check.buttons[0].longestMs,300);
  assert.equal(check.maxSimultaneous,2);
  assert.equal(check.axes[0].centered,false);
  sample(-1,400); sample(0,500);
  assert.equal(check.axes[0].centered,true);
  sample(.7,600); check.suspend(); sample(0,800);
  assert.equal(check.buttons[0].releases,1);
  assert.equal(check.buttons[0].peak,1);
});

test('unplugging releases polled actions even without a final sample', () => {
  const old = Object.getOwnPropertyDescriptor(globalThis,'navigator');
  const pads = [{index:0,buttons:[{pressed:true}],axes:[1]}];
  try {
    Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>pads}});
    const input = new InputManager();
    input.bindAction('jump',[{gamepadButton:0}]);
    input.pollGamepads(); input.update();
    assert.ok(input.isActionPressed('jump'));
    assert.equal(input.Gamepads[0],pads[0]);
    pads.length=0;
    input.pollGamepads(); input.update();
    assert.ok(input.isActionJustReleased('jump'));
    assert.equal(input.Gamepads.length,0);
    assert.equal(input.getGamepadAxis(0),0);
  } finally {
    if(old) Object.defineProperty(globalThis,'navigator',old);
    else Reflect.deleteProperty(globalThis,'navigator');
  }
});
