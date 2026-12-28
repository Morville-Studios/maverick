import assert from 'node:assert/strict';
import test from 'node:test';
import {BrowserJobPool,BrowserJobSchedule,runBrowserJobs,type JobMessage} from '../src/BrowserJobs';
import {Worker as Thread} from 'node:worker_threads';
import {FixedCadence} from '../src/FixedCadence';
import {RuntimeDiagnostics} from '../src/RuntimeDiagnostics';
import {RuntimeTrace} from '../src/RuntimeTrace';
import {sampleSpriteSkin2D,type SpriteSkin2D} from '../src/SpriteSkin2D';
import {frequency,ids,jobs,play,reference,ticks} from './scheduling12-reference';

const flush=()=>new Promise<void>(done=>setImmediate(done));

test('RT12-02 admits all ready critical work first, drains after pressure, closes every buffer once',async()=>{
  const before=await reference();
  assert.deepEqual(before.order,jobs.map(j=>j.input));
  let sequence=0;
  const diagnostics=new RuntimeDiagnostics(4096,()=>sequence);
  const trace=new RuntimeTrace(diagnostics);
  const terminal:string[]=[],order:number[]=[],charges=new Map<number,number>();
  const buffers=new Map(ids.map(id=>[id,new Uint8Array(128)]));
  const schedule=new BrowserJobSchedule({trace,now:()=>sequence,terminal(id,state){
    assert.ok(buffers.delete(id));
    terminal.push(id+'/'+state);
  }});
  const tasks=jobs.map(j=>({...j,priority:j.input%10===9?'critical' as const:'optional' as const,
    units:j.input%2?1:2}));
  const result=runBrowserJobs<number,number>(tasks,({input})=>{
    sequence++;
    order.push(input);
    if(tasks[input].priority==='optional')
      charges.set(schedule.tick,(charges.get(schedule.tick)??0)+tasks[input].units);
    return input;
  },{schedule});
  const cancelled=tasks.filter(t=>t.input%20===0);
  for(const job of cancelled){
    assert.ok(schedule.cancel(job.id));
    assert.equal(schedule.cancel(job.id),false);
  }
  const critical=tasks.filter(t=>t.priority==='critical');
  const optional=tasks.filter(t=>t.priority==='optional'&&!cancelled.includes(t));
  for(let tick=1;tick<=ticks;tick++){
    diagnostics.beginTick(tick);
    schedule.advance(tick,tick<=100?0:4);
    await flush();
    if(tick<=100)assert.equal(order.length,critical.length);
    assert.ok((charges.get(tick)??0)<=4);
    trace.record(tick,1000/frequency);
  }
  assert.equal((await result).size,950);
  const finished=[...critical,...optional];
  assert.deepEqual(order,finished.map(t=>t.input));
  assert.deepEqual(terminal,[...cancelled.map(t=>t.id+'/cancelled'),...finished.map(t=>t.id+'/completed')]);
  assert.equal(buffers.size,0);
  const {spans,dropped}=trace.timeline();
  assert.equal(dropped,0);
  assert.deepEqual(spans.map(s=>s.id),finished.map(t=>t.id));
  const report=trace.report({device:'virtual',workload:'dispatch',frameMs:1000/frequency,minFrames:ticks});
  assert.deepEqual(report.frames.map(row=>row.tick),Array.from({length:ticks},(_,i)=>i+1));
  assert.deepEqual(report.failures,[]);
});

test('RT12-02 critical dependants preempt queued optional jobs, including during cancellation',async()=>{
  const done:string[]=[];
  const schedule=new BrowserJobSchedule({terminal:(id,state)=>done.push(id+'/'+state)});
  const work=runBrowserJobs<number,number>([
    {id:'a',input:1,priority:'optional'},
    {id:'b',input:2,priority:'optional'},
    {id:'child',input:3,dependsOn:['a']},
    {id:'c',input:4,priority:'optional'},
    {id:'dependent',input:5,dependsOn:['c']},
  ],m=>m.input+(m.dependencies[0]??0),{schedule});
  schedule.cancel('c');
  schedule.advance(1,2);
  assert.equal((await work).get('child'),4);
  assert.deepEqual(done,['c/cancelled','dependent/cancelled','a/completed','child/completed','b/completed']);
  assert.throws(()=>schedule.advance(1,0));
  assert.equal(schedule.cancel('c'),false);
});

test('RT12-02 release inputs on failure, running cancellation, abort and disposal of the queue',async()=>{
  const states:string[]=[];
  const schedule=new BrowserJobSchedule({terminal:(id,state)=>states.push(id+'/'+state)});
  const graph=[{id:'running',input:0},{id:'waiting',input:1,priority:'optional' as const}];
  await assert.rejects(runBrowserJobs(graph,()=>{throw Error('bad');},{schedule}),/bad/);
  assert.deepEqual(states,['running/failed','waiting/cancelled']);
  states.length=0;
  const result=runBrowserJobs(graph,()=>0,{schedule});
  assert.ok(schedule.cancel('running'));
  schedule.advance(1,1);
  assert.deepEqual(Array.from((await result).keys()),['waiting']);
  assert.deepEqual(states,['running/cancelled','waiting/completed']);
  states.length=0;
  const controller=new AbortController();
  const paused=runBrowserJobs(graph,()=>0,{signal:controller.signal,schedule});
  await flush();
  controller.abort();
  await assert.rejects(paused,{name:'AbortError'});
  assert.deepEqual(states,['running/completed','waiting/cancelled']);
  const throwing=new BrowserJobSchedule({terminal:(id)=>{states.push(id);throw Error('bad observer');}});
  await assert.rejects(runBrowserJobs(graph,()=>0,{schedule:throwing}),/bad observer/);
  assert.deepEqual(states.slice(-2),['running','waiting']);
});

test('RT12-02 worker lane uses the same graph, transferable inputs and dispatch allowance',async()=>{
  const starts:string[]=[];
  const prior=Object.getOwnPropertyDescriptor(globalThis,'Worker');
  Object.defineProperty(globalThis,'Worker',{value:Thread,configurable:true});
  const pool=new BrowserJobPool(()=>{
    const thread=new Thread(`
      const {parentPort}=require('node:worker_threads');
      parentPort.on('message',m=>parentPort.postMessage(m.input.byteLength));
    `,{eval:true});
    const worker={
      postMessage(m:JobMessage<ArrayBuffer,number>,list:ArrayBuffer[]){
        starts.push(m.id);
        thread.postMessage(m,list);
      },
      terminate:()=>thread.terminate()
    } as unknown as Worker;
    thread.on('message',data=>worker.onmessage?.(new MessageEvent('message',{data})));
    thread.on('error',error=>worker.onerror?.({error} as ErrorEvent));
    return worker;
  },2);
  try{
    const trace=new RuntimeTrace(new RuntimeDiagnostics());
    const schedule=new BrowserJobSchedule({trace,now:()=>starts.length});
    const tasks=['defer','first','second'].map((id,i)=>({id,input:new ArrayBuffer(64),
      priority:i?'critical' as const:'optional' as const}));
    const done=pool.run<ArrayBuffer,number>(tasks,()=>assert.fail(),undefined,input=>[input],schedule);
    assert.deepEqual(starts,['first','second']);
    assert.deepEqual(tasks.map(t=>t.input.byteLength),[64,0,0]);
    schedule.advance(1,1);
    assert.equal((await done).get('defer'),64);
    assert.deepEqual(starts,['first','second','defer']);
    assert.ok(trace.timeline().spans.every(s=>s.lane==='worker'));
    assert.equal(schedule.remaining,0);
  }finally{
    pool.dispose();
    if(prior)Object.defineProperty(globalThis,'Worker',prior);
    else Reflect.deleteProperty(globalThis,'Worker');
  }
});

test('RT12-03 full, half and quarter cadences use consecutive authoritative ticks',()=>{
  const planner=new FixedCadence(1/frequency);
  const counts=[0,0,0],elapsed=[0,0,0];
  for(let tick=1;tick<=ticks;tick++){
    const updates=planner.plan(tick,[{id:'a'},{id:'b',rate:'half'},{id:'c',rate:'quarter'}]);
    updates.forEach((u,i)=>{
      assert.equal(u.seconds,tick*(1/frequency));
      if(u.due){counts[i]++;elapsed[i]+=u.elapsedSeconds;}
    });
  }
  assert.deepEqual(counts,[600,300,150]);
  elapsed.forEach(t=>assert.ok(Math.abs(t-10)<1e-10));
  assert.throws(()=>planner.plan(602,[]));
  assert.throws(()=>planner.plan(601,[{id:'a'},{id:'a'}]));
  assert.equal(planner.plan(601,[{id:'a'}])[0].elapsedSeconds,1/frequency);
  planner.reset(300);
  assert.equal(planner.plan(301,[{id:'a',rate:'half'}])[0].due,false);
});

test('WORLD12-01 transitions 1000 NPCs in both directions with identical authoritative outcomes',()=>{
  const baked:SpriteSkin2D={joints:[{parent:-1,keys:[
    {time:0,x:0,y:0},{time:5,x:4,y:7,angle:.5},{time:10,x:-3,y:1,angle:-.3}
  ]}],vertices:[{uv:{x:0,y:0},weights:[{joint:0,weight:1,offset:{x:2,y:3}}]}],triangles:[]};
  const planner=new FixedCadence(1/frequency),elapsed=ids.map(()=>0);
  const before=play();
  const after=play((tick,relevance)=>{
    const updates=planner.plan(tick,ids.map((id,i)=>({id,relevance,protected:i===0})));
    const due:string[]=[];
    assert.equal(updates[0].relevance,'near');
    assert.equal(updates[0].rate,'full');
    assert.deepEqual(sampleSpriteSkin2D(baked,updates[1].seconds),sampleSpriteSkin2D(baked,before.baked[tick-1]));
    for(const [i,update] of updates.entries()){
      assert.equal(update.id,ids[i]);
      assert.equal(update.seconds,before.baked[tick-1]);
      if(i)assert.equal(update.relevance,relevance);
      if(update.due){
        elapsed[i]+=update.elapsedSeconds;
        due.push(update.id);
      }
    }
    return due;
  });
  assert.equal(after.state.changes,9);
  assert.deepEqual(after.positions,before.positions);
  assert.deepEqual(after.events,before.events);
  assert.deepEqual(after.baked,before.baked);
  assert.equal(after.calls[0],600);
  assert.equal(before.updates,600000);
  assert.equal(after.updates,233367);
  elapsed.forEach(t=>assert.ok(Math.abs(t-10)<1e-10));
});
