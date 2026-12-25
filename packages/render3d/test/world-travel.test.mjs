import test from 'node:test'
import assert from 'node:assert/strict'
import {WorldCells3D,worldPoint3D,localPoint3D,generateTerrain3D,WorldSources3D} from '../dist/production.js'
import {PhysicsWorld3D} from '../dist/runtime-physics.js'

test('G038 P28 serpentine, return, teleports, aborts and NPC saves at 2^45',async()=>{
  const far=2**45
  const cells=Array.from({length:4096},(_,i)=>{
    const row=Math.floor(i/64),col=row%2?63-i%64:i%64
    return {id:String(i),cell:[far+col,-far+row],bytes:128,links:[i-1,i+1].filter(j=>j>=0&&j<4096).map(String)}
  })
  const terrain=generateTerrain3D({columns:1,rows:1,cellSize:2,elevation:()=>0})
  let live=0
  const create=()=>new WorldCells3D({worldId:'serpentine',cells,cellSize:2,budgetBytes:1152,
    traversal:{radius:.1,height:1.8,maxSlopeRadians:.5},
    load:async()=>{live++;return {value:terrain,release(){live--}}}})
  let world=create()
  const point=i=>({cell:cells[i].cell,position:[1.0005,0,.9995]})
  for(let i=0;i<1000;i++)world.setEntity({id:'npc'+i,point:point(4*i),state:{progress:i}})
  const original=world.snapshot()
  assert.deepEqual(world.routeCells('0','4095'),cells.map(c=>c.id))
  let maxResident=0,maxError=0
  async function visit(i){
    const region=await world.update(String(i))
    maxResident=Math.max(maxResident,world.stats.resident)
    assert.ok(live<=9)
    const adjacent=i===4095?i-1:i+1
    const route=world.findPath(point(i),point(adjacent))
    assert.ok(route.length>=2)
    const p=localPoint3D(region.origin,route.at(-1),2)
    const back=worldPoint3D(region.origin,p,2)
    assert.deepEqual(back.cell,cells[adjacent].cell)
    maxError=Math.max(maxError,Math.abs(back.position[0]-1.0005),Math.abs(back.position[2]-.9995))
    const bodies=world.entities().map(({id,position})=>({id,position,geometry:{kind:'sphere',radius:.1},mass:1}))
    const expected=region.ids.map(Number).filter(j=>j%4===0&&j<4000).map(j=>'npc'+j/4).sort()
    const physics=bodies.length?new PhysicsWorld3D({bodies}):undefined
    assert.deepEqual(physics?.colliders().map(c=>c.id).sort()??[],expected)
  }
  for(let i=0;i<4096;i++)await visit(i)
  for(let i=4095;i>=0;i--)await visit(i)
  for(let i=1;i<=100;i++){
    const last=world.current
    const request=world.update(String((i*811)%4096))
    world.cancel()
    await assert.rejects(request,{name:'AbortError'})
    assert.equal(world.current,last)
    await visit((i*397)%4096)
    if(i%5===0){
      const save=JSON.parse(JSON.stringify(world.snapshot()))
      world.dispose()
      world=create()
      world.restore(save)
      assert.deepEqual(world.snapshot(),original)
    }
  }
  world.dispose()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(live,0)
  assert.equal(maxResident,9)
  assert.ok(maxError<=.001)
  console.log({maxResident,maxError,live})
})

test('G039 three independent sources share leases and retain unloaded proxies',async()=>{
  const chunks=[]
  for(const layer of ['main','cave'])for(let col=0;col<120;col++)for(let row=0;row<3;row++)
    chunks.push({col,row,layer,id:[layer,col,row].join('/'),min:[col,0,row],max:[col+1,1,row+1],bytes:1})
  const held=new Set()
  const world=new WorldSources3D({chunks,budgetBytes:27,load:async({id})=>{
    assert.ok(!held.has(id))
    held.add(id)
    return {value:id,release(){assert.ok(held.delete(id))}}
  }})
  for(let i=1;i<=100;i++){
    const sources=[i,i+8,i%5?i+16:i].map((col,k)=>({col,row:1,layers:[k===1&&i%2?'cave':'main']}))
    const pending=world.update(sources)
    const visible=c=>Math.abs(c.col-i)<=2
    for(const entry of world.visible(sources[0],visible,c=>c.id))assert.equal(entry.proxy??entry.value,entry.cell.id)
    const ready=await pending
    assert.equal(ready.size,i%5?27:18)
    assert.equal(world.stats.resident,ready.size)
    for(const source of sources){
      const view=world.visible(source,c=>Math.abs(c.col-source.col)<=2,c=>c.id)
      assert.equal(view.filter(e=>e.value).length,9)
      assert.ok(view.filter(e=>e.proxy).length>=3)
    }
  }
  world.dispose()
  assert.equal(held.size,0)
})
