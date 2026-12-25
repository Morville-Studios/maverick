// Run after tsc -p tsconfig.test.json. --fast replays the same schedule without wall-clock pacing.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
const {ReplicationClient,ReplicationServer}=createRequire(import.meta.url)(resolve(process.env.MAVERICK_PACKAGE??'.tmp-test/src/Replication.js'));
import {setTimeout as sleep} from 'node:timers/promises';

const rules={advance(s,input){s.x+=input.axes[0]},interpolate:(_,b)=>b};
const server=new ReplicationServer('endurance',1/60,rules);
const clients=Array.from({length:32},(_,i)=>{
  const id=String(i);
  server.spawn(id,{x:0});
  server.join(id);
  return {id,client:new ReplicationClient('endurance',id,rules),bytes:0,event:0,until:0,epoch:0,inputs:0};
});
for(const p of clients)p.client.receive(server.packet(p.id,true));
const queue=new Map(),steps=[],fast=process.argv.includes('--fast');
let seed=63825,drops=0,duplicates=0,reorders=0,disconnects=0,maxBacklog=0,maxPending=0;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function send(p,tick,value,receive){
  const json=JSON.stringify(value),epoch=p.epoch;
  p.bytes+=Buffer.byteLength(json);
  if(random()<.05){drops++;return}
  const reorder=random()<.05;
  if(reorder)reorders++;
  const arrival=tick+3+Math.round((random()-.5)*1.8)+(reorder?6:0);
  function schedule(time){
    if(!queue.has(time))queue.set(time,[]);
    queue.get(time).push(()=>{if(p.epoch===epoch)receive(JSON.parse(json))});
  }
  schedule(arrival);
  if(random()<.02){duplicates++;schedule(arrival+1)}
}
function apply(p,result){
  assert.notEqual(result.status,'resync');
  for(const event of result.events)assert.equal(event,++p.event);
}
const start=performance.now(),ticks=108000;
for(let t=1;t<=ticks+120;t++){
  if(!fast&&t%3===0)await sleep(Math.max(0,start+t*1000/60-performance.now()));
  if(t<=ticks&&t%720===1){
    const p=clients[disconnects++%32];
    p.epoch++;
    p.until=t+60;
  }
  for(const f of queue.get(t)??[])f();
  queue.delete(t);
  for(const p of clients){
    if(t===p.until){
      const saved=p.client.checkpoint();
      p.client=new ReplicationClient('endurance',p.id,rules);
      apply(p,p.client.resume(saved,server.packet(p.id,true)));
    }
    if(t<=ticks&&t%10===Number(p.id)%10){
      p.client.input({axes:[1],held:[],pressed:[],released:[],touches:[]});
      p.inputs++;
    }
    if(t<p.until||t%3!==0)continue;
    const packet=p.client.packet();
    maxPending=Math.max(maxPending,packet.inputs.length);
    if(t<=ticks)send(p,t,packet,v=>server.receive(p.id,v));
    else server.receive(p.id,packet);
  }
  const before=performance.now();
  server.step((_,dt,emit)=>{if(t<=ticks&&t%60===0)emit(t/60)});
  steps.push(performance.now()-before);
  for(const p of clients){
    maxBacklog=Math.max(maxBacklog,server.backlog(p.id));
    if(t<p.until||t%3!==0)continue;
    const state=server.packet(p.id);
    if(t<=ticks)send(p,t,state,v=>apply(p,p.client.receive(v)));
    else apply(p,p.client.receive(state));
  }
  if(t%3600===0)console.log({minute:t/3600,elapsed:(performance.now()-start)/1000,maxBacklog,maxPending});
}
const expected=new Map(server.snapshot());
for(const p of clients){
  assert.deepEqual(p.client.sample(1,false),expected);
  assert.equal(expected.get(p.id).x,p.inputs);
  assert.equal(p.event,1800);
  assert.equal(p.client.packet().inputs.length,0);
  assert.equal(server.backlog(p.id),0);
}
const p95=steps.sort((a,b)=>a-b)[Math.floor(steps.length*.95)];
assert.ok(p95<=1000/60&&maxBacklog<=4096&&maxPending<=128);
assert.equal(queue.size,0);
assert.equal(disconnects,150);
console.log(JSON.stringify({fast,seconds:(performance.now()-start)/1000,p95,maxBacklog,maxPending,drops,
  duplicates,reorders,disconnects,bytesPerPeer:clients.map(p=>p.bytes)}));
