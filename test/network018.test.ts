import test from 'node:test';
import assert from 'node:assert/strict';
import {ReplicationClient,ReplicationServer,dispatchRemoteAction} from '../src';

const rules={advance(s:{x:number}){s.x++},interpolate:(a:{x:number})=>a};
const input={held:[],pressed:[],released:[],axes:[],touches:[]};
test('G071 offline event expiry, full state barrier and command replay',()=>{
  const server=new ReplicationServer<{x:number},number>('match',1/60,rules);
  const make=(id:string)=>new ReplicationClient<{x:number},number>('match',id,rules);
  const slow=make('a'),active=make('b');
  for(const c of [slow,active]){
    server.spawn(c.id,{x:0});
    server.join(c.id);
    c.receive(server.packet(c.id));
    server.receive(c.id,c.packet());
  }
  for(let n=0;n<128;n++)slow.input(input);
  assert.throws(()=>slow.input(input));
  server.receive('a',{...slow.packet(),inputs:slow.packet().inputs.slice(0,8)});
  for(let n=1;n<=4100;n++){
    active.input(input);
    server.receive('b',active.packet());
    server.step((_,dt,emit)=>emit(n));
    assert.deepEqual(active.receive(server.packet('b')).events,[n]);
  }
  const fresh=make('a'),saved=slow.checkpoint(),full=server.packet('a',true);
  assert.throws(()=>fresh.resume(saved,{...full,session:'wrong'}));
  const restored=fresh.resume(saved,full);
  assert.equal(restored.status,'applied');
  assert.equal(restored.expiredThrough,4100);
  assert.equal(server.packet('a').base,0);
  server.receive('a',fresh.packet());
  for(let t=0;t<120;t++){
    server.step();
    fresh.receive(server.packet('a'));
    server.receive('a',fresh.packet());
  }
  assert.deepEqual([...fresh.sample(1,false)],server.snapshot());
  assert.equal(fresh.sample().get('a')!.x,128);
  assert.equal(server.backlog('a'),0);
});
test('G071 invalid reconnect packets leave checkpoint state untouched and allow retry',()=>{
  const s=new ReplicationServer<{x:number},string>('room',1/60,rules);
  const make=()=>new ReplicationClient<{x:number},string>('room','a',rules);
  s.spawn('a',{x:0});s.join('a');
  const a=make(),fresh=make(),before=fresh.checkpoint();
  a.receive(s.packet('a'));
  a.input(input);
  s.receive('a',a.packet());
  s.step((_,__,emit)=>emit('first'));
  a.receive(s.packet('a'));
  a.input(input);
  const saved=a.checkpoint();
  s.step((_,__,emit)=>emit('second'));
  const full=s.packet('a',true);
  for(const invalid of [{...full,recipient:'b'},{...full,stepSeconds:0},{...full,expiredThrough:0}]){
    assert.throws(()=>fresh.resume(saved,invalid));
    assert.deepEqual(fresh.checkpoint(),before);
  }
  assert.deepEqual(fresh.resume(saved,full).events,['second']);
  assert.equal(fresh.sample().get('a')?.x,2);
  assert.deepEqual(fresh.checkpoint().pending,[input]);
});

test('G070 per-recipient permissions and priority within a fixed change budget',()=>{
  const s=new ReplicationServer<{x:number},string>('room',1/60,rules);
  for(let i=0;i<1000;i++)s.spawn(String(i),{x:0});
  const clients=Array.from({length:32},(_,i)=>{
    s.join(String(i));
    return new ReplicationClient<{x:number},string>('room',String(i),rules);
  });
  for(let t=0;t<600;t++){
    s.step((states,dt,emit)=>{states.forEach(value=>value.x++);emit(String(t%32));});
    for(const c of clients){
      const start=(Number(c.id)*31+t)%1000;
      const visible=Array.from({length:12},(_,j)=>String((start+j)%1000));
      const packet=s.packet(c.id,false,{maxChanges:t===0?12:3,
        rank:(_,key)=>(Number(key)+1000-start)%1000<12?Number(key)===Number(visible[11])?100:0:false,
        event:(id,event)=>id===event});
      assert.ok(packet.changes.length<=(t===0?12:3)&&packet.changes.every(([id])=>visible.includes(id)));
      assert.ok(Buffer.byteLength(JSON.stringify(packet))<512);
      assert.ok(c.receive(packet).events.every(e=>e===c.id));
      const actual=c.sample();
      assert.deepEqual(new Set(actual.keys()),new Set(visible));
      assert.equal(actual.get(visible[11])?.x,t+1);
      s.receive(c.id,c.packet());
    }
  }
});
test('G069 only deliver validated actions to authorized targets',()=>{
  const deliveries:unknown[]=[];
  const targets=new Map([['a',{send:()=>assert.fail()}],['b',{send:(v:unknown)=>deliveries.push(v)}]]);
  const rules=new Map([['tap',{validate:Number.isSafeInteger,route:(id:string)=>id==='a'?['b']:false as const}]]);
  for(let i=0;i<100;i++){
    const request={name:'tap',payload:i};
    assert.ok(dispatchRemoteAction('a',request,rules,targets));
    assert.equal(dispatchRemoteAction('b',request,rules,targets),false);
    assert.equal(dispatchRemoteAction('a',{...request,payload:[i]},rules,targets),false);
    assert.equal(deliveries.length,i+1);
    assert.deepEqual(deliveries[i],{...request,sender:'a'});
  }
});
