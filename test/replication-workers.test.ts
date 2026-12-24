import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker, MessageChannel, type MessagePort, isMainThread, workerData } from 'node:worker_threads';
import { once } from 'node:events';
import { ReplicationClient, ReplicationServer, type ReplicationRules,
  type InputPacket, type StatePacket } from '../src/Replication';

type State={id:string;x:number;actions:number};
type Packet=StatePacket<State,string>;
type Request={time:number;inputs:[string,InputPacket][];states:Packet[]};
type Report={
  packets?:[string,Packet][]; input?:InputPacket; states?:[string,State][];
  events:string[]; tick:number; predicted?:boolean; corrected?:boolean;
};

const session='workers', names=['red','blue'];
const rules:ReplicationRules<State,string>={
  advance(s,f,dt,emit){
    s.x+=f.axes[0]*60*dt;
    emit?.(s.id+'-'+(++s.actions));
  },
  interpolate:(a,b,t)=>({...b,x:a.x+(b.x-a.x)*t})
};
const start=(id:string)=>id==='red'?0:30;
const offline=(id:string,time:number)=>id==='red'&&time>=50&&time<74;
const last=200;

// Each endpoint has its own heap. The parent routes serialized datagrams and
// advances virtual time only once all three endpoints have answered.
function authority(){
  const world=new ReplicationServer(session,1/60,rules);
  world.spawn('beacon',{id:'beacon',x:0,actions:0});
  return ({time,inputs}:Request):Report=>{
    const active=names.filter(id=>time>=start(id));
    for(const id of active)if(time===start(id)){
      world.join(id);
      world.spawn(id,{id,x:0,actions:0});
    }
    for(const [id,input] of inputs)world.receive(id,input);
    if(time===80)world.despawn('beacon');
    if(time<last)world.step(states=>{
      // Only the authority knows the stop line. Prediction must be corrected.
      for(const state of states.values())state.x=Math.min(64,state.x);
    });
    const packets:[string,Packet][]=active.filter(id=>!offline(id,time))
      .map(id=>[id,world.packet(id,time===start(id)||time===74)]);
    return {packets,states:world.snapshot(),events:[],tick:world.tick};
  };
}

function player(id:string){
  const client=new ReplicationClient<State,string>(session,id,rules);
  let ready=false,commands=0;
  return ({time,states}:Request):Report=>{
    const events:string[]=[];
    for(const packet of states){
      const reply=client.receive(packet);
      if(reply.status==='resync')throw Error('Unexpected loss of delta base');
      if(reply.status==='applied')ready=true;
      events.push(...reply.events);
    }
    if(ready&&commands<90){
      client.input({held:[],pressed:['move'],released:[],axes:[1],touches:[]});
      commands++;
    }
    const sampled=client.sample();
    const x=sampled.get(id)?.x??0;
    return {events,states:[...sampled],tick:client.tick,input:ready?client.packet():undefined,
      predicted:x>64,corrected:x===64&&client.packet().inputs.length===0};
  };
}

if(!isMainThread){
  const {port,id}=workerData as {port:MessagePort;id:string};
  const step=id==='server'?authority():player(id);
  port.on('message',(wire:string)=>port.postMessage(JSON.stringify(step(JSON.parse(wire)))));
}else test('independent authority and client workers converge over impaired MessageChannels',
  {timeout:30000},async t=>{
    const endpoints=['server',...names].map(id=>{
      const {port1,port2}=new MessageChannel();
      const worker=new Worker(__filename,{workerData:{id,port:port2},transferList:[port2]});
      t.after(async()=>{port1.close();await worker.terminate();});
      worker.on('error',error=>port1.emit('error',error));
      return async(request:Request):Promise<Report>=>{
        const response=once(port1,'message');
        port1.postMessage(JSON.stringify(request));
        return JSON.parse((await response)[0]);
      };
    });
    type Delivery={target:number;input?:[string,InputPacket];state?:Packet};
    const schedule=new Map<number,Delivery[]>(),events=[[] as string[],[] as string[]];
    let serial=0,drops=0,duplicates=0,stale=0;
    const seen=[0,0],predicted=[false,false],corrected=[false,false];
    function schedulePacket(time:number,packet:Delivery){
      const n=++serial;
      if(n%7===0){drops++;return;}
      const delays=[1+((n*5)%9)];
      if(n%4===0){delays.push(12);duplicates++;}
      for(const delay of delays){
        const at=time+delay,list=schedule.get(at)??[];
        list.push(packet);
        schedule.set(at,list);
      }
    }
    let reports:Report[]=[];
    for(let time=0;time<=230;time++){
      const requests:Request[]=endpoints.map(()=>({time,inputs:[],states:[]}));
      for(const {target,input,state} of schedule.get(time)??[]){
        if(input&&!offline(input[0],time))requests[0].inputs.push(input);
        if(state&&!offline(names[target-1],time)){
          if(state.sequence<seen[target-1])stale++;
          seen[target-1]=Math.max(seen[target-1],state.sequence);
          requests[target].states.push(state);
        }
      }
      reports=await Promise.all(endpoints.map((send,i)=>send(requests[i])));
      for(const [id,state] of reports[0].packets!)schedulePacket(time,{target:1+names.indexOf(id),state});
      for(const [i,id] of names.entries()){
        const report=reports[i+1];
        events[i].push(...report.events);
        predicted[i] ||= Boolean(report.predicted);
        corrected[i] ||= Boolean(report.corrected);
        if(report.input&&!offline(id,time))schedulePacket(time,{target:0,input:[id,report.input]});
      }
    }
    assert.ok(drops>0&&duplicates>0&&stale>0);
    assert.deepEqual(reports[0].states,names.map(id=>[id,{id,x:64,actions:90}]));
    for(const [i,peer] of reports.slice(1).entries()){
      assert.equal(peer.tick,last);
      assert.deepEqual(peer.states,reports[0].states);
      assert.ok(predicted[i]&&corrected[i]);
      assert.equal(peer.input!.inputs.length,0);
      assert.equal(new Set(events[i]).size,events[i].length);
    }
    t.diagnostic(JSON.stringify({drops,duplicates,stale,events:events.map(list=>list.length)}));
    assert.equal(events[0].length,180);
    assert.ok(events[1].length>90&&events[1].length<180);
    assert.deepEqual(events[1],events[0].slice(-events[1].length));
  });
