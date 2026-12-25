// Paired CPU measurements in one process. Identical deterministic gameplay work on both paths.
import {writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {RuntimeTrace,RuntimeDiagnostics,ReplicationServer}=createRequire(import.meta.url)(resolve(process.argv[2]??'dist/cjs/index.js'))
const p95=values=>values.sort((a,b)=>a-b)[Math.ceil(values.length*.95)-1]
const samples=[[],[]]
const runs=[0,1].map(enabled=>{
  const d=new RuntimeDiagnostics()
  const trace=new RuntimeTrace(d,undefined,36000)
  const server=new ReplicationServer('simulation',1/60,{advance(){},interpolate:a=>a})
  for(let i=0;i<32;i++)server.spawn(String(i),{x:i,y:0,speed:i/32})
  function step(entities,dt){entities.forEach(state=>{state.x+=dt*state.speed;state.y=Math.cos(state.x)})}
  return {server,measure(tick){
    const start=performance.now()
    if(enabled){
      d.beginTick(tick)
      d.time('update','server',()=>server.step(step))
      trace.record(tick,performance.now()-start)
    }else server.step(step)
    samples[enabled].push(performance.now()-start)
  }}
})
for(let i=-2000;i<36000;i++){
  if(!i)samples.forEach(list=>list.length=0)
  runs[i&1].measure(i+2000)
  runs[1-(i&1)].measure(i+2000)
}
assert.deepEqual(runs[0].server.snapshot(),runs[1].server.snapshot())
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(samples))
const [off,on]=samples.map(p95),overhead=on/off-1
console.log({off,on,overhead})
assert.ok(overhead<=.05,'Trace overhead exceeds 5%')
