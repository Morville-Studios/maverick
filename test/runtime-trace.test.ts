import assert from 'node:assert/strict';
import test from 'node:test';
import {RuntimeDiagnostics,RuntimeTrace} from '../src';

const profile={device:'fixture',workload:'sustained',minFrames:3600,frameMs:16.67,
  submitMs:8,gpuMs:12,maxResidentBytes:2048,maxRetainedBytes:0};

test('minute trace links late queries, stalled frames and streamed resources and detects retained textures',()=>{
  const costs=new RuntimeDiagnostics();
  const sample=(tick:number)=>({sequence:tick,revision:tick,draws:20,triangles:1000,passes:2,
    textures:5,geometries:2,submitMs:3,gpuMs:null as number|null});
  let current=sample(0);
  const meter={latest:()=>current,report:()=>({samples:[current]}),memory:()=>({geometryBytes:100,textureBytesRGBA8:4096})};
  const trace=new RuntimeTrace(costs,meter);
  const drop=costs.acquire('texture','forgotten',128);
  for(let i=1;i<=3600;i++){
    current.gpuMs=i%2?0:9;
    current=sample(i);
    const free=costs.acquire('cell','road',1024);
    free();free();
    trace.record(i,i===100?90:16,{resident:1,bytes:1024,loading:0,queued:0});
  }
  assert.throws(()=>trace.record(3600,16),/new measured/);
  const result=JSON.parse(JSON.stringify(trace.report(profile)));
  assert.deepEqual(result.stalls,[100]);
  assert.deepEqual(result.failures,['retained exceeded']);
  assert.equal(result.gpuSamples,3599);
  assert.equal(result.frames[0].allocatedBytes,1152);
  assert.equal(result.frames[0].releasedBytes,1024);
  assert.equal(result.frames[1].render.gpuMs,0);
  assert.equal(result.frames.at(-1).render.gpuMs,null);
  drop();
  current.gpuMs=10;
  assert.deepEqual(trace.report(profile).failures,[]);
  assert.equal(result.frames.at(-1).render.gpuMs,null);
});

test('CPU-only traces wrap in time order and missing data never passes GPU limits',()=>{
  const trace=new RuntimeTrace(new RuntimeDiagnostics(),undefined,3);
  for(let i=0;i<11;i++)trace.record(i,20);
  const result=trace.report(profile);
  assert.deepEqual(result.frames.map(f=>f.tick),[8,9,10]);
  assert.equal(result.dropped,8);
  assert.equal(result.p95Ms.gpu,null);
  assert.deepEqual(result.failures,['insufficient frames','frame exceeded','submit unavailable','gpu unavailable','stream unavailable']);
});
