import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ComponentRegistry, GameElement, type Game, GameLog, GameLogLevels, RuntimeDiagnostics, Scene,
} from '../src';

test('component composition validates every entry before attach and rolls back failed mounts',()=>{
  const components = new ComponentRegistry<string[]>();
  const log: string[] = [], costs = new RuntimeDiagnostics(), baseline = costs.snapshot();
  components.register('label',{
    accepts: (v): v is string => typeof v==='string',
    attach(owner,text,id) {
      if (text==='fail') throw Error('test failure');
      owner.push(id+' '+text);
      return () => { owner.push('release '+id); };
    }
  });
  const a={id:'first',type:'label',data:'hello'};
  const b={id:'second',type:'label',data:'world',requires:['first']};
  assert.deepEqual(components.validate([b,a,{...a,type:'missing'}]).map(i=>i.path),
    ['components[0].requires','components[2].id','components[2].type']);
  assert.throws(()=>components.mount(log,[a,{...b,data:123}]),/components\[1\].data/);
  assert.deepEqual(log,[]);
  assert.throws(()=>components.mount(log,[a,{...b,data:'fail'}],costs),/test failure/);
  assert.deepEqual(log,['first hello','release first']);
  assert.equal(costs.retained(baseline).live.length,0);
  assert.equal(costs.snapshot().costs[0].failures,1);
  log.length=0;
  const release = components.mount(log,[a,b],costs);
  assert.deepEqual(costs.retained(baseline).live.map(v=>v.name),['first','second']);
  release(); release();
  assert.deepEqual(log,['first hello','second world','release second','release first']);
  assert.equal(costs.retained(baseline).live.length,0);
});

test('scene instrumentation accounts for draw and update without changing the game loop',()=>{
  const logger = new GameLog('diagnostics',GameLogLevels.warn);
  const scene = new Scene(logger,{id:'town'});
  let clock = 0;
  class Marker extends GameElement {
    onUpdate() {clock+=2;}
    onDraw() {clock+=1;}
  }
  const marker = new Marker(logger,{name:'marker'});
  scene.Elements.add(marker);
  scene.onUpdate({} as Game,1/60);
  const costs = new RuntimeDiagnostics(5,()=>clock);
  scene.Elements.diagnostics=costs;
  scene.onUpdate({} as Game,1/60);
  scene.onDraw({} as Game,1/60);
  scene.Elements.redrawSorted({} as Game,1/60);
  assert.equal(clock,6);
  assert.deepEqual(costs.snapshot().costs.map(c=>[c.kind,c.name,c.calls,c.totalMs]),
    [['update','marker',1,2],['draw','marker',2,2]]);
});

test('retained texture tickets and bytes are visible across timing resets and sampled passes',async()=>{
  let now = 0, textureBytesRGBA8 = 128;
  const costs = new RuntimeDiagnostics(2,()=>now);
  const frame = {passes:2,textures:3,triangles:25,draws:4,geometries:2,submitMs:1,gpuMs:null};
  const profiler = { memory:()=>({geometryBytes:32,textureBytesRGBA8}), report:()=>({samples:[frame]}) };
  const baseline = costs.snapshot(profiler);
  for (let i=0;i<4;i++) {
    const done = costs.acquire('texture','wall',64);
    await costs.timeAsync('texture','wall',async()=>{now+=3;});
    costs.time('pass','shadow',()=>{now+=4;});
    done(); done();
  }
  assert.equal(costs.retained(baseline,profiler).bytes,0);
  costs.acquire('texture','wall',64);
  textureBytesRGBA8+=64;
  await assert.rejects(costs.timeAsync('texture','wall',async()=>{throw Error('load');}),/load/);
  costs.time('pass','extra',()=>{});
  const sample = costs.snapshot(profiler);
  assert.equal(sample.frame?.passes,2);
  assert.equal(sample.frame?.gpuMs,null);
  assert.deepEqual(sample.costs.map(c=>[c.kind,c.calls,c.failures,c.totalMs]),[['pass',4,0,16],['texture',5,1,12]]);
  assert.equal(sample.untrackedCalls,1);
  costs.resetCosts();
  assert.equal(costs.snapshot().costs.length,0);
  const leaks = costs.retained(baseline,profiler);
  assert.equal(leaks.bytes,64);
  assert.deepEqual(leaks.delta,{geometryBytes:0,textureBytesRGBA8:64});
});
