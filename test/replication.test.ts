import test from 'node:test';
import assert from 'node:assert/strict';
import {ReplicationClient,ReplicationServer,type ReplicationRules} from '../src';

type State={x:number};
const rules:ReplicationRules<State,number>={
  advance(s,f,dt,emit){s.x+=f.axes[0]*60*dt;if(f.pressed.length)emit?.(s.x);},
  interpolate:(a,b,t)=>({x:a.x+(b.x-a.x)*t})
};
const input={held:[],pressed:['move'],released:[],axes:[1],touches:[]};
test('independent clients converge through jitter, packet loss, duplicates, reorder and reconnect',()=>{
  const authority=new ReplicationServer('match',1/60,rules);
  const tasks=new Map<number,(()=>void)[]>();
  const received=[[] as number[],[] as number[]];
  const clients=['a','b'].map(id=>new ReplicationClient('match',id,rules));
  let serial=0;
  function send<T>(time:number,value:T,receive:(p:T)=>void){
    const wire=JSON.stringify(value),n=++serial;
    if(n%7===0)return;
    for(const delay of n%5===0?[2,11]:[1+n*3%8]){
      const list=tasks.get(time+delay)??[];
      list.push(()=>receive(JSON.parse(wire)));
      tasks.set(time+delay,list);
    }
  }
  for(let t=0;t<260;t++){
    tasks.get(t)?.forEach(f=>f());
    for(const [i,c] of clients.entries()){
      if(t<i*40)continue;
      if(t===i*40){
        authority.join(c.id);
        authority.spawn(c.id,{x:0});
        c.receive(authority.packet(c.id,true));
      }
      if(t<160)c.input(input);
      if(i===0&&t>=75&&t<96)continue;
      send(t,c.packet(),p=>authority.receive(c.id,p));
      send(t,authority.packet(c.id,t===96),p=>received[i].push(...c.receive(p).events));
    }
    authority.step();
  }
  for(const c of clients)assert.deepEqual([...c.sample()],authority.snapshot());
  assert.deepEqual(authority.snapshot(),[['a',{x:160}],['b',{x:120}]]);
  assert.equal(received[0].length,280);
  assert.ok(received[1].length>200);
  assert.deepEqual(received[1],received[0].slice(-received[1].length));
});
test('authority corrects prediction, interpolates a remote, rejects invalid inputs and removes entities',()=>{
  const s=new ReplicationServer('match',1/60,rules),c=new ReplicationClient('match','a',rules);
  s.join('a'); s.spawn('a',{x:0}); s.spawn('npc',{x:0});
  const first=s.packet('a');
  c.receive(first); c.input(input);
  assert.equal(c.sample().get('a')?.x,1);
  assert.throws(()=>s.receive('a',{...c.packet(),ack:50}));
  assert.throws(()=>s.receive('a',{...c.packet(),session:'old'}));
  assert.throws(()=>s.receive('a',{...c.packet(),sender:'b'}));
  assert.throws(()=>c.receive({...first,recipient:'b'}));
  s.receive('a',c.packet());
  assert.throws(()=>s.step(()=>{throw Error('rollback');}));
  s.step(states=>{states.get('a')!.x=0;states.get('npc')!.x=4;});
  const delta=s.packet('a');
  assert.deepEqual(delta.changes,[['npc',{x:4}]]);
  assert.equal(s.backlog('a'),1);
  assert.deepEqual(c.receive(delta).events,[1]);
  assert.equal(c.receive(first).status,'stale');
  assert.deepEqual([...c.sample(.5)],[['a',{x:0}],['npc',{x:2}]]);
  s.receive('a',c.packet()); s.despawn('npc');
  c.receive(s.packet('a'));
  assert.equal(c.sample().size,1);
  const fresh=new ReplicationClient('match','a',rules);
  assert.equal(fresh.receive(s.packet('a')).status,'resync');
  fresh.receive(s.packet('a',true));
  assert.deepEqual([...fresh.sample()],s.snapshot());
});
