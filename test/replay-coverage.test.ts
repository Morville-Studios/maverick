import test from 'node:test';
import assert from 'node:assert/strict';
import { FixedReplay, type FixedInputFrame } from '../src';

const idle: FixedInputFrame = {held:[], pressed:[], released:[], axes:[], touches:[]};
type State = { player: {x:number}, events:string[] };
function record(every: number, end = 600) {
  const recording = new FixedReplay<State>(1/60, {player:{x:0}, events:[]});
  for (let tick=1; tick<=600; tick++) {
    recording.record(idle);
    if (tick<=end && tick%every===0) recording.checkpoint({player:{x:tick},events:[]});
  }
  return recording;
}
function advance(state:State) { state.player.x++; }
function regression(state:State, _:FixedInputFrame, __:number, index:number) {
  advance(state);
  if(index===136) advance(state);
}

test('dense replay names the exact divergent tick and retains the frozen reference',()=>{
  const tape=record(1), original=tape.snapshot();
  const fail=tape.verify(regression);
  assert.equal(fail.status,'mismatch');
  assert.equal(fail.compared,137);
  assert.equal(fail.lastMatchedTick,136);
  assert.deepEqual(fail.mismatch,{from:137,to:137,
    differences:[{path:'/player/x',expected:137,actual:138}],truncated:false});
  assert.equal(fail.finalCompared,false);
  assert.deepEqual(fail.unchecked,[{from:138,to:600}]);
  const fixed=tape.verify(advance);
  assert.equal(fixed.status,'matched');
  assert.equal(fixed.compared,600);
  assert.equal(fixed.finalCompared,true);
  assert.deepEqual(fixed.unchecked,[]);
  assert.deepEqual(tape.snapshot(),original);
  assert.equal(tape.firstDivergence(regression)?.tick,137);
});

test('sparse references never certify an intermediate tick, even for a transient regression',()=>{
  const tape=record(100);
  const result=tape.verify(regression);
  assert.equal(result.mismatch?.from,101);
  assert.equal(result.mismatch?.to,200);
  assert.equal(result.compared,2);
  assert.deepEqual(result.unchecked,[{from:1,to:99},{from:101,to:199},{from:201,to:600}]);
  const hidden=tape.verify((s,f,dt,i)=>{
    regression(s,f,dt,i);
    if(i===137) s.player.x--;
  });
  assert.equal(hidden.status,'incomplete');
  assert.equal(hidden.compared,6);
  assert.equal(hidden.finalCompared,true);
  assert.equal(hidden.unchecked.length,6);
  assert.deepEqual(record(1,540).verify(advance).unchecked,[{from:541,to:600}]);
  const none=record(100,0).verify(()=>assert.fail('no reference'));
  assert.equal(none.compared,0);
  assert.equal(none.status,'incomplete');
  assert.equal(none.finalCompared,false);
  assert.deepEqual(none.unchecked,[{from:1,to:600}]);
  assert.equal(new FixedReplay(1/60,{}).verify(()=>{}).status,'incomplete');
});

test('verification is bounded, cancellable, never mutates inputs and rejects malformed data',()=>{
  const tape=record(1);
  assert.throws(()=>tape.verify(advance,{maxTicks:599}),RangeError);
  assert.throws(()=>tape.verify(advance,{maxTicks:NaN}),RangeError);
  const abort=new AbortController();
  const stopped=tape.verify((s,_,__,i)=>{
    advance(s);
    if(i===9)abort.abort();
  },{signal:abort.signal});
  assert.equal(stopped.status,'cancelled');
  assert.equal(stopped.compared,10);
  assert.deepEqual(stopped.unchecked,[{from:11,to:600}]);
  const mismatch=tape.verify(s=>{
    s.events=Array(100).fill('x'.repeat(5000));
  });
  assert.equal(mismatch.mismatch?.truncated,true);
  assert.ok(JSON.stringify(mismatch).length<8192);
  assert.throws(()=>FixedReplay.restore({...tape.snapshot(),frames:[{...idle,axes:[2]}]}));
});
