import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runBrowserJobs} from '../src/BrowserJobs';
import {GameplayTags} from '../src/GameplayTags';
import {EntityQueries} from '../src/EntityQueries';
import {ComponentRegistry} from '../src/ComponentRegistry';
import {AbilityExecution} from '../src/AbilityExecution';
import {resolvePrefabVariants} from '../src/PrefabVariants';

test('G064 inherited tags and logical exclusions survive reload',()=>{
  const tags=new GameplayTags([{id:'boss',parents:['enemy','human']},{id:'enemy',parents:['actor']},
    {id:'human',parents:['actor']},{id:'actor'},{id:'immune'}]);
  const reload=new GameplayTags(JSON.parse(JSON.stringify(tags)));
  for(let i=0;i<200;i++){
    const values=['boss','enemy','human','actor','immune'].filter((_,j)=>i&(1<<j));
    const expected=Boolean((i&15) && !(i&16) && ((i&1)||(i&2)||(i&4)));
    for(const graph of [tags,reload]) {
      assert.equal(graph.matches(values,{all:['actor',{not:'immune'},{any:['enemy','human']}]}),expected);
      assert.equal(graph.matches(values,'enemy'),!!(i&3));
      assert.equal(graph.matches(values,'human'),!!(i&5));
    }
  }
  assert.throws(()=>new GameplayTags([{id:'x',parents:['y']},{id:'y',parents:['x']}]),/cycle/);
});

test('G065 predictions roll back independently of later confirmations',()=>{
  const abilities=new AbilityExecution(900,[{id:'a',cost:3,duration:7,cooldown:2,maxStacks:2}]);
  for(let i=0;i<100;i++){
    const t=i*10,id=String(i);
    abilities.advance(t);
    assert.deepEqual(abilities.state('a'),{readyAt:t,expires:[]});
    assert.ok(abilities.activate(id,'a'));
    assert.equal(abilities.activate(id+'c','a'),false);
    abilities.advance(t+2);
    assert.ok(abilities.activate(id+'b','a'));
    assert.deepEqual(abilities.confirm(id+'b'),{id:id+'b',ability:'a',tick:t+2});
    assert.equal(abilities.confirm(id+'b'),undefined);
    assert.equal(abilities.reject(id+'b'),false);
    abilities.advance(t+4);
    assert.equal(abilities.activate(id+'c','a'),false);
    assert.deepEqual(abilities.state('a').expires,[t+7,t+9]);
    assert.ok(abilities.reject(id));
    assert.equal(abilities.resource,900-3*(i+1));
    assert.deepEqual(abilities.state('a').expires,[t+9]);
    assert.ok(abilities.activate(id+'c','a'));
    assert.ok(abilities.cancel(id+'c'));
    assert.equal(abilities.resource,900-3*(i+1));
    abilities.advance(t+9);
    assert.deepEqual(abilities.state('a').expires,[]);
    abilities.forgetBefore(t+9);
  }
});

test('G066 indexed edits and deterministic systems',()=>{
  function replay(reverse:boolean){
    const index=new EntityQueries(), reference=new Map<string,string[]>(), log:string[]=[];
    function set(i:number,types:string[]) { index.set(String(i),types); reference.set(String(i),types); }
    for(let i=0;i<10000;i++) set(reverse?9999-i:i,[(reverse?9999-i:i)%10+'']);
    for(let i=0;i<1000;i++){
      const id=(i*17)%10000;
      if(i%3) set(id,[String((i+1)%10),'changed']);
      else {index.remove(String(id));reference.delete(String(id));}
      const tag=String(i%10);
      const expected:string[]=[];
      reference.forEach((types,id)=>{ if(types.includes(tag)&&!types.includes('changed'))expected.push(id); });
      assert.deepEqual(index.query({all:[tag],none:['changed']}),expected.sort());
    }
    for(const key of reverse?['c','b','a']:['a','b','c'])
      index.register(key,key==='c'?0:1,{any:['changed']},ids=>log.push(key,ids[0]));
    index.update();
    assert.deepEqual(log.filter((_,i)=>i%2===0),['c','a','b']);
    return {log,data:index.snapshot()};
  }
  assert.deepEqual(replay(false),replay(true));
  const registry=new ComponentRegistry<string>(), index=new EntityQueries();
  registry.register('actor',{accepts:(data):data is string=>typeof data==='string',attach:()=>()=>{}});
  const dispose=index.mount(registry,'a','actor',[{id:'a',type:'actor',data:'active'}]);
  assert.deepEqual(index.query({all:['actor']}),['actor']);
  dispose(); assert.deepEqual(index.query(),[]);
});

test('G067 serial fallback handles dependency order, cancellation and cycles',async()=>{
  const jobs=Array.from({length:1000},(_,i)=>({id:String(i),input:i,dependsOn:i?[String(i-1)]:[]})).reverse();
  const result=await runBrowserJobs<number,number>(jobs,m=>m.input+(m.dependencies[0]??0),{worker:()=>{throw Error('unavailable');}});
  assert.equal(result.get('999'),499500);
  const controller=new AbortController();
  await assert.rejects(runBrowserJobs(jobs,()=>controller.abort(),{signal:controller.signal}),{name:'AbortError'});
  jobs[999].dependsOn=['999'];
  await assert.rejects(runBrowserJobs(jobs,()=>assert.fail()),/cycle/);
});

test('G111 three-level variants propagate twenty revisions without mutating instances',()=>{
  const instances=Array.from({length:100},(_,i)=>({id:'actor'+i,base:'guard',overrides:{pos:{x:i},state:{busy:false}}}));
  const save=JSON.stringify(instances);
  for(let revision=0;revision<20;revision++){
    const data=resolvePrefabVariants([
      {id:'guard',base:'npc',overrides:{size:{scale:2}}},
      {id:'npc',base:'actor',overrides:{state:{busy:true}}},
      {id:'actor',overrides:{type:'person',pos:{x:0,y:revision},size:{width:revision+1,height:2,scale:1},zIndex:0,state:{revision}}}
    ],JSON.parse(save));
    data.forEach((d,i)=>assert.deepEqual(d,{name:'actor'+i,type:'person',pos:{x:i,y:revision},
      size:{width:revision+1,height:2,scale:2},zIndex:0,state:{revision,busy:false}}));
  }
  const scene:unknown[]=[];
  assert.throws(()=>scene.push(...resolvePrefabVariants([{id:'guard',base:'guard',overrides:{}}],instances)),/cycle/);
  assert.equal(scene.length,0);
  assert.equal(JSON.stringify(instances),save);
});

test('G066 stale registration handles cannot remove a replacement',()=>{
  const index=new EntityQueries();
  const old=index.register('move',1,{},()=>{});
  assert.ok(old());
  let calls=0;
  const current=index.register('move',2,{},()=>{calls++;});
  assert.equal(old(),false);
  index.update();
  assert.equal(calls,1);
  assert.ok(current());
});
