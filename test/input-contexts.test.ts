import test from 'node:test';
import assert from 'node:assert/strict';
import {InputManager} from '../src/InputManager';
import {LocalGamepads} from '../src/LocalGamepads';

const pad = (index: number, pressed: boolean, id = 'standard') =>
  ({index, id, connected:true, buttons:[{pressed}]});

test('G114 assigns four players deterministically across sparse and out-of-order devices', () => {
  const roster = new LocalGamepads(4, 0);
  const pads = [pad(9,true), null, pad(4,true), pad(7,true), undefined, pad(2,true), pad(10,true)];
  assert.deepEqual(roster.update(pads).joined,
    [2,4,7,9].map((gamepadIndex,player) => ({player,gamepadIndex})));
  assert.equal(roster.padFor(1),4);
  assert.equal(roster.playerFor(9),3);
  assert.equal(roster.playerFor(10),undefined);
  assert.throws(() => roster.assign(1,2));
  assert.throws(() => roster.assign(4,10));
  assert.throws(() => roster.assign(1,3));
  assert.throws(() => roster.update([pad(1,true),pad(1,false)]));
  assert.equal(roster.padFor(1),4);
  assert.equal(roster.leave(1), true);
  assert.equal(roster.leave(1), false);
  assert.deepEqual(roster.update(pads), {joined:[],left:[]});
  roster.update([...pads.slice(0,-1),pad(10,false)]);
  assert.deepEqual(roster.update(pads).joined,[{player:1,gamepadIndex:10}]);
  roster.assign(1,4);
  assert.equal(roster.playerFor(10),undefined);
  assert.deepEqual(roster.update([]).left.map(p=>p.gamepadIndex).sort(),[2,4,7,9]);
  roster.clear();
  assert.throws(() => roster.assign(0,4));
  assert.throws(() => new LocalGamepads(0));
  assert.throws(() => new LocalGamepads(2,-1));
});

test('G114 recycled indices, disabled joins and disconnects require a fresh press', () => {
  const roster = new LocalGamepads(2,0);
  assert.deepEqual(roster.update([pad(3,true)],false).joined,[]);
  assert.deepEqual(roster.update([pad(3,true)]).joined,[]);
  for (let i=0; i<50; i++) {
    roster.update([pad(3,false)]);
    const seat = {player:0,gamepadIndex:3};
    assert.deepEqual(roster.update([pad(3,true)]).joined,[seat]);
    assert.deepEqual(roster.update([pad(3,true,'replacement')]),{left:[seat],joined:[]});
    assert.deepEqual(roster.update([]),{left:[],joined:[]});
    assert.deepEqual(roster.update([pad(3,true)]).joined,[]);
  }
});

test('G115 contexts consume competing controls, preserve unrelated holds and remove in any order', () => {
  const input = new InputManager();
  input.bindAction('walk',['w']);
  input.bindAction('fire',['f','g']);
  input.bindComposite('charge',{all:['fire'],holdTicks:2});
  input.setKeyState('w',true);
  input.setKeyState('f',true);
  input.update();
  const removeCar = input.pushContext({drive:['f']},2);
  input.update();
  assert.equal(input.isActionJustReleased('fire'),true);
  assert.equal(input.isActionPressed('drive'),false);
  assert.equal(input.isActionPressed('charge'),false);
  assert.equal(input.isActionPressed('walk'),true);
  assert.equal(input.isActionJustPressed('walk'),false);
  input.setKeyState('f',false);
  const bindings = {confirm:['f']};
  const removeMenu = input.pushContext(bindings,10);
  bindings.confirm[0] = 'x';
  const removeLow = input.pushContext({low:['f']},1);
  input.setKeyState('f',true);
  input.update();
  assert.ok(input.isActionJustPressed('confirm'));
  assert.equal(input.isActionPressed('drive'),false);
  assert.equal(input.isActionPressed('low'),false);
  assert.deepEqual(Object.keys(input.getProfile().actions),['walk','fire']);
  removeCar();
  removeCar();
  input.update();
  assert.equal(input.isActionPressed('confirm'),true);
  removeMenu();
  input.update();
  assert.equal(input.isActionPressed('low'),false);
  input.setKeyState('f',false);
  input.setKeyState('f',true);
  input.update();
  assert.equal(input.isActionJustPressed('low'),true);
  removeLow();
  input.update();
  assert.equal(input.isActionPressed('fire'),false);
  assert.equal(input.hasAction('low'),false);
  input.setKeyState('g',true);
  input.update();
  input.update();
  assert.ok(input.isActionJustPressed('charge'));
});

test('G115 overrides, ties, remapping and suppression keep the original profile usable', () => {
  const input = new InputManager();
  input.bindAction('jump',['a']);
  const remove = input.pushContext({jump:['b']});
  input.setKeyState('a',true);
  input.update();
  remove();
  input.update();
  assert.equal(input.isActionPressed('jump'),false);
  const one = input.pushContext({pick:['b']},5);
  const two = input.pushContext({drop:['b']},5);
  assert.throws(()=>input.pushContext({invalid:[{gamepadButton:-1}]}));
  assert.throws(()=>input.pushContext({invalid:['b']},NaN));
  input.applyProfile({actions:{fire:['b']}});
  input.setKeyState('b',true);
  input.update();
  assert.ok(input.isActionJustPressed('drop'));
  assert.equal(input.isActionPressed('pick'),false);
  assert.equal(input.isActionPressed('fire'),false);
  input.setSuppressed(true);
  two();
  input.setSuppressed(false);
  input.setKeyState('b',true);
  input.update();
  assert.equal(input.isActionPressed('pick'),false);
  input.clearAll();
  one();
  input.setKeyState('b',true);
  input.update();
  assert.ok(input.isActionJustPressed('fire'));
});

test('G115 touch ownership uses overlapping logical regions and keeps devices separate', () => {
  const input = new InputManager();
  input.bindAction('map',[{touchRect:{x:0,y:0,width:100,height:100}}]);
  input.bindAction('fire',[{mouseButton:1},{gamepadButton:1}]);
  input.bindAction('p2',[{gamepadButton:1,gamepadIndex:2}]);
  const remove = input.pushContext({
    accept:[{touchRect:{x:10,y:10,width:20,height:20}}],
    confirm:[{mouseButton:1},{gamepadButton:1,gamepadIndex:0}]
  });
  input.setGamepadButtonState(1,true,0);
  input.setGamepadButtonState(1,true,2);
  input.setMouseButtonState(1,true);
  input.setTouchPoint(1,15,15,true);
  input.update();
  assert.ok(input.isActionPressed('p2') && input.isActionPressed('accept') && input.isActionPressed('confirm'));
  assert.equal(input.isActionPressed('map') || input.isActionPressed('fire'),false);
  input.setTouchPoint(2,90,15,true);
  input.update();
  assert.ok(input.isActionPressed('map'));
  input.setTouchPoint(2,90,15,false);
  remove();
  input.update();
  assert.equal(input.isActionPressed('map') || input.isActionPressed('fire'),false);
  assert.ok(input.isActionPressed('p2'));
  input.setMouseButtonState(1,false);
  input.setMouseButtonState(1,true);
  input.update();
  assert.ok(input.isActionJustPressed('fire'));
});
