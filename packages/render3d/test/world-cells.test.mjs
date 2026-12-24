import test from 'node:test'
import assert from 'node:assert/strict'
import {WorldCells3D,worldPoint3D,localPoint3D,generateTerrain3D,TerrainSurface3D} from '../dist/production.js'
import {PhysicsWorld3D} from '../dist/runtime-physics.js'

const far=2**45
const cells=Array.from({length:64},(_,i)=>({id:String(i),cell:[far+i,-far],bytes:1024,
  links:[i-1,i+1].filter(k=>k>=0&&k<64).map(String)}))
const terrain=(y=0)=>generateTerrain3D({columns:4,rows:4,cellSize:1,elevation:()=>y})
const point=(i,x=2,z=2)=>({cell:cells[i].cell,position:[x,0,z]})
function fixture(options={}){
  let loads=0,releases=0
  const world=new WorldCells3D({
    worldId:'test',cellSize:4,cells,budgetBytes:3072,
    traversal:{height:1.8,radius:.1,maxSlopeRadians:.5},
    load:async()=>{loads++;return {value:terrain(),release(){releases++}}},...options
  })
  return {world,counts:()=>({loads,releases})}
}

test('sub-millimetre motion at large signed coordinates, wrapping, and unsafe input',()=>{
  const p=worldPoint3D([far,-far],[4.0005,12,-.125],4)
  assert.deepEqual(p.cell,[far+1,-far-1])
  assert.deepEqual(localPoint3D([far,-far],p,4),[4.0005,12,-.125])
  assert.ok(Math.abs(p.position[0]-.0005)<1e-14)
  assert.deepEqual(worldPoint3D([1,-1],[-4,0,4],4),{cell:[0,0],position:[0,0,0]})
  assert.throws(()=>worldPoint3D([Number.MAX_SAFE_INTEGER,0],[4,0,0],4),/index/)
  assert.throws(()=>localPoint3D([0,0],point(1,4),4),/point/)
  assert.throws(()=>fixture({cells:[cells[1],cells[1]]}),/cell/)
})

test('multi-cell route and local terrain remain continuous through repeated eviction, reversal and fast travel',async()=>{
  const {world,counts}=fixture()
  assert.deepEqual(world.routeCells('0','63'),cells.map(c=>c.id))
  assert.deepEqual(world.routeCells('63','0'),cells.map(c=>c.id).reverse())
  let prior
  for(const i of [...Array.from({length:62},(_,i)=>i+1),61,60,59,2,1]){
    const region=await world.update(String(i))
    const surface=new TerrainSurface3D(region)
    assert.equal(surface.navigation,region.navigation)
    assert.equal(region.terrain.vertices.length,65)
    assert.equal(region.navigation.surfaceAt(4.0005,2).y,0)
    surface.dispose()
    const path=world.findPath(point(i-1),point(i+1))
    assert.deepEqual(path[0],point(i-1))
    assert.deepEqual(path.at(-1),point(i+1))
    assert.ok(path.some(p=>p.cell[0]===far+i))
    if(Math.abs(63-i-i)>1)assert.deepEqual(world.findPath(point(i),point(63-i)),[])
    if(prior&&Math.abs(prior-i)===1){
      assert.deepEqual(region.shift,[(prior-i)*4,0,0])
      const a=point(prior,.0005),b=point(i,.0005)
      assert.deepEqual(world.findPath(a,b).at(-1),b)
    }else assert.equal(region.shift,undefined)
    prior=i
    assert.equal(world.stats.bytes,3072)
    const {loads,releases}=counts()
    assert.equal(loads-releases,3)
  }
  assert.equal(world.stats.peakReservedBytes,6144)
  world.dispose()
  const {loads,releases}=counts()
  assert.equal(loads,releases)
  assert.ok(loads>64)
})

test('a step, sealed wall or damaged cell cannot create a crossing',async()=>{
  const {world}=fixture({load:async({id})=>{
    const value=terrain(id==='1'?1:0)
    if(id==='3')value.obstacles=[{min:[0,-1,0],max:[1,2,4]}]
    if(id==='5')value.triangles[0][1]=900
    return {value,release(){}}
  }})
  const current=await world.update('2')
  assert.deepEqual(world.findPath({cell:cells[1].cell,position:[2,1,2]},point(2)),[])
  assert.deepEqual(world.findPath(point(2),point(3)),[])
  await assert.rejects(world.update('5'),/face/)
  assert.equal(world.current,current)
  await assert.rejects(world.update('5',2),/budget/)
  assert.equal(world.current,current)
  world.dispose()
})

test('interrupted fast travel retains navigation and releases late leases',async()=>{
  let released=0,resume
  const {world}=fixture({load:async({id})=>{
    if(id==='60'&&!resume)await new Promise(r=>{resume=r})
    return {value:terrain(),release(){released++}}
  }})
  const current=await world.update('1')
  const controller=new AbortController()
  const request=world.update('60',1,controller.signal)
  controller.abort()
  await assert.rejects(request,{name:'AbortError'})
  assert.equal(world.current,current)
  assert.ok(world.findPath(point(0),point(2)).length>0)
  resume()
  await new Promise(r=>setImmediate(r))
  assert.equal(released,3)
  await world.update('60')
  world.dispose()
})

test('physics and NPC progress survive a seam, unload, reload and JSON save',async()=>{
  const {world}=fixture()
  const body={id:'npc',geometry:{kind:'sphere',radius:.1},mass:1}
  const physics=state=>new PhysicsWorld3D({gravity:[0,0,0],bodies:[{...body,...state}]})
  const live=physics({position:[3.9995,1,2],velocity:[.12,0,0]})
  const start=await world.update('1')
  live.step()
  const before=live.state('npc')
  const next=await world.update('2')
  live.translate(next.shift)
  const {position,...motion}=live.state('npc')
  assert.deepEqual(worldPoint3D(start.origin,before.position,4),worldPoint3D(next.origin,position,4))
  assert.deepEqual(motion.velocity,before.velocity)
  assert.ok(Math.abs(position[0]-.0005)<1e-14)
  world.setEntity({id:'npc',point:worldPoint3D(next.origin,position,4),state:{motion,quest:7}})
  const save=JSON.parse(JSON.stringify(world.snapshot()))
  await world.update('62')
  assert.deepEqual(world.entities(),[])
  assert.throws(()=>world.restore({...save,worldId:'other'}))
  assert.throws(()=>world.restore({...save,entities:[...save.entities,...save.entities]}))
  assert.deepEqual(world.snapshot(),save)
  world.dispose()
  const restored=fixture().world
  restored.restore(save)
  await restored.update('2')
  const [npc]=restored.entities()
  assert.equal(npc.state.quest,7)
  npc.state.quest=3
  assert.equal(restored.entities()[0].state.quest,7)
  const replay=physics({...npc.state.motion,position:npc.position})
  for(let i=0;i<60;i++){live.step();replay.step()}
  assert.deepEqual(replay.state('npc'),live.state('npc'))
  restored.dispose()
})
