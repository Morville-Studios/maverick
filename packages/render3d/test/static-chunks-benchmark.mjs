// Run after the root build. The benchmark only schedules candidate geometry.
// No browser, GPU, asset streaming, or real-time frame-rate claim.
import assert from 'node:assert/strict'
import {StaticChunks3D,occludedBounds3D} from '../dist/static-chunks.js'
import {canSeeCharacter3D} from '../dist/character.js'
const repo=new URL(process.argv[2]??'../../../',import.meta.url)
const {SpatialHash}=await import(new URL('dist/esm/index.js',repo))
const {OFFICE_COLLIDERS}=await import(new URL('examples/office3d/simulation.mjs',repo))
const {square}=await import(new URL('examples/spatial/town/square.js',repo))
const town=[]
const {root,prop,people}=square()
root.updateMatrixWorld(true)
root.traverse(node=>{
  if(!node.isMesh||node===prop||people.some(p=>p.shadow===node))return
  node.geometry.computeBoundingBox()
  const {min,max}=node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld)
  town.push({min:min.toArray(),max:max.toArray()})
})

const streamed=Array.from({length:512},(_,i)=>{
  const shift=([x,y,z])=>[x+(i%16)*16,y+Math.floor(i/256)*12,z+(Math.floor(i/16)%16)*12]
  return OFFICE_COLLIDERS.slice(0,-1).map(b=>({min:shift(b.min),max:shift(b.max)}))
}).flat()
const intersects=(a,b)=>a.min[0]<=b.max[0]&&a.max[0]>=b.min[0]&&a.min[2]<=b.max[2]&&
  a.max[2]>=b.min[2]&&a.min[1]<=b.max[1]&&a.max[1]>=b.min[1]
function measure(name,items,path){
  const start=performance.now(),chunks=new StaticChunks3D(items,8),built=performance.now()
  const hash=new SpatialHash(8)
  for(const item of items){
    const {min:[XPos,,YPos],max:[X2Pos,,Y2Pos]}=item
    hash.insert({item,Config:{collisions:{Active:true,Boxes:[{XPos,YPos,X2Pos,Y2Pos}]}}})
  }
  const hashTime=performance.now()-built
  const queries={
    scan:b=>items.filter(a=>intersects(a,b)),
    hash:b=>hash.queryRect({x:b.min[0],y:b.min[2],width:b.max[0]-b.min[0],height:b.max[2]-b.min[2]})
      .map(e=>e.item).filter(a=>intersects(a,b)),
    cells:b=>chunks.query(b)
  }
  const frames=Array.from({length:3600},(_,i)=>{
    const [x,z]=path(i/3600)
    return {min:[x-4,-1,z-4],max:[x+4,6,z+4]}
  })
  let requests=0,maxResident=0,cache=new Set()
  for(const [i,b] of frames.entries()){
    const expected=queries.scan(b)
    const {visible,prefetch}=chunks.schedule(b,frames[(i+1)%frames.length])
    assert.equal(expected.length,visible.length)
    assert.ok(visible.every((item,k)=>expected[k]===item))
    const hashed=new Set(queries.hash(b))
    assert.equal(hashed.size,expected.length)
    assert.ok(expected.every(item=>hashed.has(item)))
    if(i)assert.ok(visible.every(item=>cache.has(item)))
    const next=new Set([...visible,...prefetch])
    for(const item of next)if(!cache.has(item))requests++
    cache=next
    maxResident=Math.max(maxResident,cache.size)
  }
  // Place one temporary opaque door across this route. No actual mesh's outer
  // box can be assumed solid. Check rejected corners using independent rays.
  const camera={kind:'perspective',position:[0,1,4],target:[0,1,-4],fov:1}
  const door={min:[-2,-2,-.2],max:[2,4,0],solidOpaque:true}
  function blocked(b,check=false){
    const x=b.min[0]+4,z=b.max[2]
    camera.position=[x,1,z]
    camera.target=[x,1,z-8]
    door.min=[x-2,-2,z-4.2]
    door.max=[x+2,4,z-4]
    const walls=[door]
    return chunks.query(b).filter(item=>{
      if(!occludedBounds3D(camera,item,walls))return true
      if(check)for(const i of [0,1])for(const j of [0,1])for(const k of [0,1]){
        const corners=[item.min,item.max]
        const p={x:corners[i][0],y:corners[j][1],z:corners[k][2]}
        assert.equal(canSeeCharacter3D({x,y:1,z,heading:Math.PI},p,100,2*Math.PI,walls),false)
      }
      return false
    })
  }
  const hidden=frames.reduce((n,b)=>n+chunks.query(b).length-blocked(b,true).length,0)
  const timings={}
  function trial(key,fn){
    let total=0
    const begin=performance.now()
    for(let i=0;i<frames.length;i++)total+=fn(frames[i],i).length
    const ms=(performance.now()-begin)/frames.length
    assert.ok(total)
    timings[key]??=[]
    timings[key].push(+ms.toFixed(6))
  }
  for(let n=0;n<3;n++){
    const entries=Object.entries({...queries,door:b=>blocked(b),schedule:(b,i)=>chunks.schedule(b,frames[(i+1)%frames.length]).visible})
    if(n%2)entries.reverse()
    for(const [key,fn] of entries)trial(key,fn)
  }
  console.log({name,items:items.length,stats:chunks.stats,buildMs:built-start,hashTime,requests,maxResident,hidden,timings})
}
measure('Office',OFFICE_COLLIDERS.slice(0,-1),t=>[4*Math.sin(t*24),3*Math.cos(t*24)])
measure('Town',town,t=>[9*Math.sin(t*24),9*Math.cos(t*24)])
measure('Stream',streamed,t=>[t*240,88+70*Math.sin(t*12)])
const camera={kind:'perspective',position:[0,0,0],target:[0,0,-8],fov:1}
const blockers=[{min:[-3,-3,-5],max:[3,3,-4],solidOpaque:true}]
const targets=streamed.slice(0,200).map(({min,max})=>({min:[min[0],min[1],min[2]-20],max:[max[0],max[1],max[2]-20]}))
for(const walls of [[],blockers]){
  let hidden=0
  const start=performance.now()
  for(let t=0;t<3600;t++){
    camera.position[0]=Math.sin(t/300)
    for(const bounds of targets)if(occludedBounds3D(camera,bounds,walls))hidden++
  }
  console.log({walls:walls.length,hiddenPerFrame:hidden/3600,ms:(performance.now()-start)/3600})
}
