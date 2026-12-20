import { performance } from 'node:perf_hooks'
import { NavigationGrid3D } from '../dist/navigation.js'
import { NavigationAgent3D } from '../dist/navigation.js'
import { CharacterController3D } from '../dist/character.js'

const samples=30, results=[]
for (const scenario of ['reachable','unreachable','changing-obstacle','crowd-12','agent-update-12']) {
  const wall={min:[31.5,0,0],max:[32.5,2,scenario==='unreachable'?64:50]}
  const grid=new NavigationGrid3D({minX:0,minZ:0,maxX:64,maxZ:64,cellSize:1,radius:.25,height:1.8,obstacles:[wall]})
  const times=[]
  for(let i=0;i<samples+5;i++) {
    const dynamic=scenario==='changing-obstacle'?[{min:[40,0,i%2?48:52],max:[41,2,i%2?50:54]}]:[]
    const agents=scenario==='agent-update-12'?Array.from({length:12},(_,agent)=>{
      const controller=new CharacterController3D({position:[2,0,2+agent]})
      const navigator=new NavigationAgent3D(grid,controller)
      navigator.setGoal({x:61,z:2+agent}); return navigator
    }):[]
    const start=performance.now(), paths=[]
    if(agents.length) {
      for(const agent of agents) if(!['planning','moving'].includes(agent.step(1/60))) throw Error('Agent could not start planning')
      paths.push([{}])
    } else for(let agent=0;agent<(scenario==='crowd-12'?12:1);agent++) paths.push(grid.findPath({x:2,z:2+agent},{x:61,z:2+agent},dynamic))
    const path=paths[0], elapsed=performance.now()-start
    if(paths.some(item=>!item.length) && scenario!=='unreachable') throw Error('Agent failed to find path in '+scenario)
    if ((scenario==='unreachable') === Boolean(path.length)) throw Error('Unexpected path result for '+scenario)
    if(i>=5) times.push(elapsed)
  }
  times.sort((a,b)=>a-b)
  results.push({scenario,p50Ms:times[Math.floor(times.length*.5)],p95Ms:times[Math.floor(times.length*.95)]})
}
{
  const wall={min:[31.5,0,0],max:[32.5,2,50]}
  const grid=new NavigationGrid3D({minX:0,minZ:0,maxX:64,maxZ:64,cellSize:1,radius:.25,height:1.8,obstacles:[wall]})
  const times=[]; let ticks=0
  for(let sample=0;sample<samples+5;sample++) {
    let searches=Array.from({length:12},(_,i)=>grid.findPathIncremental({x:2,z:2+i},{x:61,z:2+i},[],128))
    let count=0
    while(searches.length) {
      const start=performance.now(), pending=[]
      for(const search of searches){const result=search.next();if(!result.done)pending.push(search);else if(!result.value.length)throw Error('Incremental path missing')}
      const elapsed=performance.now()-start
      if(sample>=5)times.push(elapsed)
      searches=pending; count++
    }
    ticks+=count
  }
  times.sort((a,b)=>a-b)
  results.push({scenario:'incremental-12-budget-128',p50Ms:times[Math.floor(times.length*.5)],p95Ms:times[Math.floor(times.length*.95)],meanTicks:ticks/(samples+5)})
}
console.log(JSON.stringify({node:process.version,platform:process.platform,samples,grid:'64x64',results},null,2))
