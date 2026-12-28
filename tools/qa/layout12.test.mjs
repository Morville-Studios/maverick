// PERF-02. Storage experiment only. No replacement of public engine types.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerformanceObserver} from 'node:perf_hooks'

const layouts={
  transform:['x','y','z','rx','ry','rz','sx','sy','sz'],
  contact:['x','y','z','nx','ny','nz','gap','penetration'],
  pose:['x','y','z','qx','qy','qz','qw','sx','sy','sz'],
  particle:['x','y','z','vx','vy','vz','age']
}

// A view captures a ticket. Recycling never reuses the public object, even
// if the new owner has the same index. The free list owns storage only.
function table(keys,capacity,layout){
  let alive=true,records=0
  const pool=layout==='objects'?null:new Float64Array(capacity*keys.length)
  const free=Array.from({length:capacity},(_,i)=>capacity-i-1)
  const active=new Array(capacity)
  const offset=(i,k)=>layout==='columns'?k*capacity+i:i*keys.length+k
  function acquire(data){
    if(!alive||!free.length)throw RangeError('unavailable')
    const i=free.pop(),ticket={}
    active[i]=ticket
    const record=pool?null:{}
    if(record)records++
    function check(){if(!alive||ticket!==active[i])throw Error('expired')}
    const view={}
    keys.forEach((key,k)=>{
      const index=offset(i,k)
      Object.defineProperty(view,key,{enumerable:true,
        get(){check();return record?record[key]:pool[index]},
        set(v){check();if(record)record[key]=v;else pool[index]=v}
      })
      view[key]=data?.[key]??0
    })
    return {view,release(){
      check()
      active[i]=undefined
      free.push(i)
    }}
  }
  return {acquire,storage:()=>({records,buffers:pool?1:0,bytes:pool?.byteLength??null}),
    dispose(){alive=false;active.fill(undefined);free.length=0}}
}

test('hybrid storage has one writable state, stale-safe slot reuse and identical snapshots',async t=>{
  const gc=[]
  const observer=new PerformanceObserver(list=>gc.push(...list.getEntries().map(e=>e.duration)))
  observer.observe({entryTypes:['gc']})
  try{
    for(const [kind,keys] of Object.entries(layouts)){
      let expected
      for(const layout of ['objects','rows','columns']){
        const store=table(keys,128,layout)
        const entries=Array.from({length:128},(_,i)=>store.acquire({x:i}))
        assert.throws(()=>store.acquire(),/unavailable/)
        for(let frame=0;frame<20;frame++){
          for(const [i,{view}] of entries.entries()){
            for(const [j,key] of keys.entries())view[key]+=(j+1)*(i+1)/1024
          }
          const old=entries[frame]
          const saved=JSON.parse(JSON.stringify(old.view))
          old.release()
          const fresh=store.acquire()
          assert(keys.every(k=>fresh.view[k]===0))
          Object.assign(fresh.view,saved)
          assert.throws(()=>old.view.x,/expired/)
          assert.throws(()=>{old.view.x=99},/expired/)
          assert.throws(()=>old.release(),/expired/)
          entries[frame]=fresh
        }
        const snapshot=JSON.stringify(entries.map(e=>e.view))
        expected??=snapshot
        assert.equal(snapshot,expected)
        assert.deepEqual(store.storage(),layout==='objects'?{records:148,buffers:0,bytes:null}:
          {records:0,buffers:1,bytes:128*keys.length*8})
        t.diagnostic(JSON.stringify({kind,layout,views:148,...store.storage()}))
        store.dispose()
        assert.throws(()=>entries[0].view.x,/expired/)
        assert.throws(()=>store.acquire(),/unavailable/)
      }
    }
    await new Promise(resolve=>setTimeout(resolve,25))
    t.diagnostic(JSON.stringify({processGcEvents:gc.length,durationMs:gc.reduce((a,b)=>a+b,0)}))
  }finally{observer.disconnect()}
})
