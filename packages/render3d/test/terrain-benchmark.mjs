import { performance } from 'node:perf_hooks'
import { cpus } from 'node:os'
import assert from 'node:assert/strict'
import { TerrainGrid3D, CrowdPlanner3D } from '../dist/terrain.js'

// CPU planning only. A ramp between districts, a wall with two openings and
// deterministic start/finish pairs exercise both expansion and reconstruction.
const width=32, cells=[], links=[]
for(let row=0;row<width;row++) {
  for(let col=0;col<width;col++) {
    if (col===8 && row>2 && row<29) continue
    const level=col<16?'farm':'market'
    const y=Math.max(0,Math.min(4,col-14))*.35
    cells.push({id:col+','+row,level,col,row,y})
    if (col===16 && row%4===0) links.push({from:'15,'+row,to:'16,'+row})
  }
}
const grid=new TerrainGrid3D({cells,links,cellSize:1,height:1.8,radius:.25,maxStep:.2,maxSlopeRadians:.45})
const results=[]
const samples=8, warmup=2, nodesPerStep=32
for (const agents of [1,12,25,50,100,200]) {
  for(const quanta of [...new Set([agents,Math.min(agents,12)])]) {
    const times=[]
    let ticks=0
    for(let iteration=-warmup;iteration<samples;iteration++) {
      const planner=new CrowdPlanner3D()
      for(let i=0;i<agents;i++) {
        const from='0,'+((i*11+5)%width), to='31,'+((i*7+17)%width)
        planner.request(String(i),grid.findPathIncremental(from,to,[],nodesPerStep))
      }
      let completed=0
      while(planner.pending) {
        const start=performance.now()
        const planned=planner.advance(quanta)
        const ms=performance.now()-start
        if(iteration>=0){ times.push(ms); ticks++ }
        for(const [id,route] of planned) {
          assert.equal(route.at(-1)?.id,'31,'+((Number(id)*7+17)%width))
          completed++
        }
      }
      assert.equal(completed,agents)
    }
    times.sort((a,b)=>a-b)
    const percentile=q=>Number(times[Math.ceil(times.length*q)-1].toFixed(3))
    results.push({agents,quanta,p50Ms:percentile(.5),p95Ms:percentile(.95),meanTicks:ticks/samples})
  }
}
console.log(JSON.stringify({node:process.version,cpu:cpus()[0]?.model,platform:process.platform,width,
  cells:cells.length,samples,warmup,nodesPerStep,results},null,2))
