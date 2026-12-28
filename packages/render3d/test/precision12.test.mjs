import test from 'node:test'
import assert from 'node:assert/strict'
import {WorldCells3D,localPoint3D,worldPoint3D,generateTerrain3D,transformSpace3D,raycast3D} from '../dist/production.js'

test('WORLD12-05 local poses, hit points and identities survive origin shifts and save reload',async()=>{
  const far=2**45
  const cells=Array.from({length:4096},(_,i)=>({id:String(i),cell:[far+i%64,-far+Math.floor(i/64)],bytes:1024,links:[]}))
  const flat=generateTerrain3D({columns:2,rows:2,cellSize:2,elevation:()=>0})
  const create=()=>new WorldCells3D({cells,worldId:'precision',cellSize:4,budgetBytes:9*1024,
    traversal:{height:1.8,radius:.1,maxSlopeRadians:.5},load:async()=>({value:flat,release(){}})})
  const world=create(),reloaded=create()
  for(let i=0;i<1000;i++)world.setEntity({id:'actor-'+i,point:{cell:cells[i*4].cell,position:[.0005,0,2]},
    state:{seed:i,waypoint:i%9,clock:i/60}})
  const save=world.snapshot()
  reloaded.restore(JSON.parse(JSON.stringify(save)))
  assert.deepEqual(reloaded.snapshot(),save)
  const near=(a,b)=>assert(Math.hypot(...a.map((x,i)=>x-b[i]))<=.001)
  const sample=(cell,origin,id)=>{
    const actor=worldPoint3D(cell,[2.0005,1,1],4)
    const position=localPoint3D(origin,actor,4)
    const transform=transformSpace3D({position})
    const attachment=transform.point([0,.25,0])
    const camera=transform.point([0,.25,-2])
    const hit=raycast3D([{id,position:attachment,rotation:[0,0,0,1],geometry:{kind:'sphere',radius:.25}}],
      camera,attachment)
    assert.equal(hit?.id,id)
    const inCell=p=>localPoint3D(cell,worldPoint3D(origin,p,4),4)
    near(inCell(camera),[2.0005,1.25,-1])
    near(inCell(attachment),[2.0005,1.25,1])
    near(inCell(hit.point),[2.0005,1.25,.75])
    return hit.id
  }
  try{
    for(const {id,cell} of cells){
      const next=Number(id)%64===63?Number(id)-1:Number(id)+1
      const first=sample(cell,cell,id)
      assert.equal(sample(cell,cells[next].cell,id),first)
    }
    for(const i of [65,66,1024,2030,3999,4030,4095,0]){
      const [a,b]=await Promise.all([world.update(String(i)),reloaded.update(String(i))])
      assert.deepEqual(a.ids,b.ids)
      assert.deepEqual(world.entities(),reloaded.entities())
      for(const sim of [world,reloaded])assert(sim.stats.resident<=9)
      for(const entity of reloaded.entities())near(entity.position,localPoint3D(b.origin,entity.point,4))
    }
  }finally{world.dispose();reloaded.dispose()}
})
