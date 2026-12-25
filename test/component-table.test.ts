import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ComponentTable} from '../src/ComponentTable';
import {AbilityExecution} from '../src/AbilityExecution';
import {GameplayTags} from '../src/GameplayTags';

test('019-D1 fixed steps select tagged rows, apply abilities and defer lifecycle edits',()=>{
  const tags=new GameplayTags([{id:'actor'},{id:'hero',parents:['actor']},{id:'wall'}]);
  const ability=new AbilityExecution(10,[{id:'dash',cost:1,cooldown:2,duration:1,maxStacks:1}]);
  ability.advance(1);
  assert.ok(ability.activate('request','dash'));
  const table=new ComponentTable({x:new Float32Array(4),score:new Int32Array(4)},{tags});
  for(const id of ['c','b','a'])table.set(id,{x:1},[id==='b'?'wall':'hero']);
  const lifecycle:string[]=[],seen:string[]=[];
  const stop=table.register({id:'movement',order:1,filter:{all:['x']},condition:'actor',includeIds:true,
    mount(){lifecycle.push('start');return ()=>{lifecycle.push('stop');};},
    run({columns,ids,edits,dt}){
      assert.throws(()=>table.remove('b'),/unavailable/);
      for(let i=0;i<columns.x.length;i++){
        columns.x[i]+=ability.state('dash').expires.length*dt;
        if(ids![i]==='a')edits.push({remove:'c'},{id:'d',values:{x:4},tags:['actor']});
      }
    }});
  table.register({id:'score',order:2,includeIds:true,run({columns,ids}){
    seen.push(...ids!);
    for(let j=0;j<columns.x.length;j++)columns.score[j]=columns.x[j]*2;
  }});
  table.update(.5);
  assert.deepEqual(seen,['c','b','a']);
  assert.equal(table.get('c'),undefined);
  assert.equal(table.get('a')?.score,3);
  assert.equal(table.get('b')?.score,2);
  assert.equal(table.get('d')?.score,0);
  table.update(.5);
  assert.equal(table.get('d')?.score,9);
  stop();stop();table.dispose();table.dispose();
  assert.deepEqual(lifecycle,['start','stop']);
  assert.equal(table.size+table.stats.bytes+table.stats.workers,0);
  assert.throws(()=>table.update(1),/unavailable/);
});
test('019-D1 rejects invalid edits atomically and serial fallback preserves partition order',async()=>{
  const table=new ComponentTable({x:new Uint32Array(5)},{partitions:3,worker:()=>{throw Error('blocked');}});
  for(let i=0;i<5;i++)table.set(String(i),{x:i});
  const bad=table.register({id:'bad',order:1,run({first,columns,edits}){
    columns.x.fill(9);
    if(first===3)edits.push({id:'new',values:{x:8}});
  }});
  await assert.rejects(table.updateAsync(.01),/full/);
  assert.equal(table.get('0')!.x,0);
  assert.equal(table.size,5);
  bad();
  const firsts:number[]=[];
  table.register({id:'calc',order:0,run({first,columns}){
    firsts.push(first);
    for(let i=0;i<columns.x.length;i++)columns.x[i]+=2;
  }});
  await table.updateAsync(.01);
  assert.deepEqual(firsts,[0,1,3]);
  assert.equal(table.get('4')!.x,6);
  assert.equal(table.stats.transferBytes,0);
  const controller=new AbortController();
  controller.abort();
  await assert.rejects(table.updateAsync(.01,controller.signal),{name:'AbortError'});
  assert.equal(table.get('4')!.x,6);
  const run=table.updateAsync(.01);
  await assert.rejects(table.updateAsync(.01),/unavailable/);
  await run;
  assert.equal(table.get('4')!.x,8);
  table.dispose();
});
test('019-D1 rejects invalid dimensions and releases all mounted systems after teardown errors',()=>{
  assert.throws(()=>new ComponentTable({x:new Uint8Array(1),z:new Float32Array(2)}),/equal/);
  const table=new ComponentTable({x:new Uint8Array(1)});
  table.set('test',{x:1});
  assert.throws(()=>table.set('bad',{x:1}),/full/);
  assert.throws(()=>table.update(-1),/Invalid step/);
  let closed=0;
  for(const id of ['first','second'])table.register({id,order:1,run(){},
    mount:()=>()=>{closed++;if(id==='second')throw Error(id);}});
  assert.throws(()=>table.dispose(),/second/);
  assert.equal(closed,2);
});
