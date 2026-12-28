import test from 'node:test';
import assert from 'node:assert/strict';
import {BrowserJobPool,runBrowserJobs} from '../src/BrowserJobs';

test('PERF-03 abort during acquisition or transfer selection never sends or detaches input',async()=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'Worker');
  Object.defineProperty(globalThis,'Worker',{configurable:true,value:class {}});
  try{
    for(const timing of ['acquire','select']){
      const stop=new AbortController();
      const payload=new ArrayBuffer(16);
      let sent=0,closed=0;
      const pool=new BrowserJobPool(()=>{
        if(timing==='acquire')stop.abort();
        const channel={
          postMessage(_message:unknown,transfer:Transferable[]){
            sent++;
            structuredClone(payload,{transfer});
            queueMicrotask(()=>channel.onmessage?.(new MessageEvent('message',{data:0})));
          },
          terminate(){closed++;}
        } as unknown as Worker;
        return channel;
      },1);
      try{
        await assert.rejects(pool.run([{id:'test',input:payload}],()=>0,stop.signal,input=>{
          if(timing==='select')stop.abort();
          return [input];
        }),{name:'AbortError'});
        assert.equal(sent,0);
        assert.equal(closed,1);
        assert.equal(pool.size,0);
        assert.equal(payload.byteLength,16);
      }finally{pool.dispose();}
    }
  }finally{
    if(previous)Object.defineProperty(globalThis,'Worker',previous);
    else Reflect.deleteProperty(globalThis,'Worker');
  }
});

test('PERF-03 queued fallback observes abort before executing game work',async()=>{
  const stop=new AbortController();
  let ran=false;
  const result=runBrowserJobs([{id:'test',input:0}],()=>{ran=true;return 1;},{signal:stop.signal});
  stop.abort();
  await assert.rejects(result,{name:'AbortError'});
  assert.equal(ran,false);
});
