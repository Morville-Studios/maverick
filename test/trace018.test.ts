import test from 'node:test';
import assert from 'node:assert/strict';
import {RuntimeDiagnostics,RuntimeTrace} from '../src';
import {Worker} from 'node:worker_threads';
import {once} from 'node:events';

test('G104 identify all 20 injected owners and frames, clean run has none',()=>{
  for(const faults of [false,true]){
    let clock=0;
    const diagnostics=new RuntimeDiagnostics(512,()=>clock);
    const trace=new RuntimeTrace(diagnostics,undefined,36000);
    const stop=trace.observeStalls(50);
    const payloads:Uint8Array[]=[];
    const releases:(()=>void)[]=[];
    for(let tick=0;tick<36000;tick++){
      diagnostics.beginTick(tick);
      const fault=faults&&tick%3600===0;
      const dt=fault?50:1;
      diagnostics.time('script','work'+tick,()=>clock+=dt);
      if(fault){
        const data=new Uint8Array(1024+tick);
        payloads.push(data);
        releases.push(diagnostics.acquire(['script','texture','geometry','stream'][(tick/3600)%4],'item'+tick,data.byteLength));
      }
      trace.record(tick,dt);
    }
    stop();
    const snapshot=trace.report({device:'fixture',workload:'script',minFrames:36000,frameMs:16.67,maxRetainedBytes:0});
    const report:typeof snapshot=JSON.parse(JSON.stringify(snapshot));
    const ids=Array.from({length:faults?10:0},(_,i)=>i*3600);
    assert.deepEqual(report.stalls,ids);
    assert.deepEqual(report.timeline.spans.map(s=>[s.tick,s.owner,s.end-s.start]),ids.map(t=>[t,'work'+t,50]));
    assert.deepEqual(report.retained.live.map(v=>[v.tick,v.name]),ids.map(t=>[t,'item'+t]));
    assert.equal(report.retained.bytes,payloads.reduce((n,p)=>n+p.byteLength,0));
    assert.equal(report.coverage.untrackedBytes,null);
    assert.deepEqual(report.failures,faults?['retained exceeded']:[]);
    releases.forEach(release=>release());
    assert.equal(diagnostics.allocations().count,0);
  }
});
test('G106 correlate 1000 jobs and async loads with submissions across 600 frames',async()=>{
  const trace=new RuntimeTrace(new RuntimeDiagnostics());
  const worker=new Worker(`
    const {parentPort}=require('node:worker_threads');
    parentPort.postMessage(Array.from({length:1000},(_,i)=>{
      const start=performance.now();
      return {start,end:performance.now(),origin:performance.timeOrigin};
    }));
  `,{eval:true});
  try{
    const [samples]=await once(worker,'message');
    for(let i=0;i<1000;i++){
      const tick=i%600;
      const {start,end,origin}=samples[i];
      trace.span({id:'job'+i,lane:'worker',owner:'simulation',tick,start,end},origin-performance.timeOrigin);
      const t=performance.now();
      await Promise.resolve();
      trace.span({parent:'job'+i,id:'load'+i,lane:'load',owner:'assets',tick,start:t,end:performance.now()});
      trace.span({parent:'load'+i,id:'draw'+i,lane:'render',owner:'scene',tick,start:performance.now(),end:performance.now()});
    }
    const {spans,dropped}=trace.timeline();
    assert.equal(dropped,0);
    assert.equal(spans.length,3000);
    for(let i=0;i<1000;i++){
      const [job,load,draw]=spans.slice(3*i,3*i+3);
      assert.equal(job.id,load.parent);
      assert.equal(load.id,draw.parent);
      assert.equal(job.tick,draw.tick);
      assert.ok(Math.abs(job.start+performance.timeOrigin-samples[i].origin-samples[i].start)<1);
      assert.ok(job.end<=load.start&&load.end<=draw.start);
      assert.equal(draw.gpuMs,null);
    }
  }finally{await worker.terminate();}
});
