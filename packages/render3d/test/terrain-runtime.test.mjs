import test from 'node:test'
import assert from 'node:assert/strict'
import {raycast3D} from '../dist/runtime-physics.js'
import {BoxGeometry,MeshBasicMaterial,Mesh,Vector3} from 'three'
import {TerrainBlend3D,TerrainCover3D,scatterRegion3D,ConnectedWater3D,SplinePath3D,PieceGrid3D,TerrainGrid3D} from '../dist/production.js'
import {createHash} from 'node:crypto'

test('G040 four material maps, 50k instanced grass and trees with seeded phases',()=>{
  const map=new TerrainBlend3D(2,2,[0,1,2,3].map(i=>[0,1,2,3].map(j=>Number(j===i))))
  for(let i=0;i<100;i++){
    const u=i%10/9,v=Math.floor(i/10)/9
    const reference=[(1-u)*(1-v),u*(1-v),v*(1-u),u*v]
    map.sample(u,v).forEach((w,i)=>assert.ok(Math.abs(w-reference[i])<.01))
    assert.ok(Math.abs(map.blend(u,v,[0,1,2,3])-u-2*v)<.01)
  }
  const geometry=new BoxGeometry(),material=new MeshBasicMaterial()
  for(const [seed,count] of [[1,45000],[2,5000]]){
    const generate=()=>scatterRegion3D({col:0,row:0,size:100,count,seed})
    const items=generate()
    assert.deepEqual(items,generate())
    const cover=new TerrainCover3D(items,[{distance:25,geometry,material},{distance:200,geometry,material}])
    const near=items.filter(({position:[x,,z]})=>Math.hypot(x,z)<=25).length
    assert.deepEqual(cover.update([0,0,0],1),[near,count-near])
    cover.update([0,0,0],3)
    assert.deepEqual(cover.update([0,0,0],1),[near,count-near])
    cover.dispose()
  }
  geometry.dispose();material.dispose()
})

test('G041 region placement hashes independent of load order and remote edits',()=>{
  const zones=Array.from({length:10},(_,i)=>({x:i*7,z:i*6,radius:5}))
  const ids=Array.from({length:64},(_,i)=>i)
  const signatures=new Map(),positions=new Set()
  for(const order of [ids,ids.slice().reverse(),ids.map(i=>i*17%64)])for(const i of order){
    const col=i%8,row=Math.floor(i/8)
    const create=exclude=>scatterRegion3D({seed:678,col,row,size:10,count:120,density:()=>.8,exclude})
    const list=create(zones)
    const hash=createHash('sha256').update(JSON.stringify(list)).digest('hex')
    if(col>=1||row>=1)assert.deepEqual(create([...zones,{x:3,z:3,radius:2}]),list)
    if(signatures.has(i))assert.equal(hash,signatures.get(i))
    else {
      signatures.set(i,hash)
      for(const {position:[x,,z]} of list){
        assert.ok(zones.every(r=>Math.hypot(x-r.x,z-r.z)>r.radius))
        assert.ok(!positions.has(x+','+z))
        positions.add(x+','+z)
      }
    }
  }
})

test('G042 continuous river/lake/ocean joins with 20 underwater crossings',()=>{
  const regions=['lake','river','ocean'].map((id,i)=>({id,x:10*i,z:0,width:10,depth:10,flow:[Math.cos(i),Math.sin(i)]}))
  const water=new ConnectedWater3D(regions,1)
  for(let i=0;i<100;i++){
    const z=(i/99-.5)*10,x=i%2?5:15
    const left=water.sample(x-.00001,z,i),right=water.sample(x+.00001,z,i)
    assert.ok(Math.abs(left.height-right.height)<=.01)
    assert.ok(Math.abs(Math.atan2(...right.flow.slice().reverse())-(i%2?1:2))<=Math.PI/36)
    assert.equal(water.sample(-5.01,z,i),undefined)
  }
  for(let i=0;i<20;i++){
    const y=i%2?2:0
    assert.equal(water.crossing('hero',0,y,0,i),i%2?'leave':'enter')
    assert.equal(water.crossing('hero',10,y,0,i),undefined)
  }
  water.dispose()
})

test('G043 line, arc and closed loop across 1000 samples each',()=>{
  for(const angle of [0,Math.PI/2,Math.PI*2]){
    const sample=t=>angle?[10*Math.cos(t*angle),0,10*Math.sin(t*angle)]:[10*t,0,0]
    const curve=new SplinePath3D(sample,angle===2*Math.PI)
    const length=10*(angle||1)
    assert.ok(Math.abs(curve.length-length)<.01)
    for(let i=0;i<1000;i++){
      const t=i/1000,p=curve.at(t*length),v=new Vector3(...sample(t))
      assert.ok(v.distanceTo(new Vector3(...p.position))<.01)
      assert.ok(curve.nearest(sample(t)).error<.01)
      const tangent=angle?[-Math.sin(t*angle),0,Math.cos(t*angle)]:[1,0,0]
      assert.ok(new Vector3(...p.tangent).angleTo(new Vector3(...tangent))<Math.PI/180)
      const next=curve.at((t+.001)*length)
      const speed=new Vector3(...p.position).distanceTo(new Vector3(...next.position))
      assert.ok(Math.abs(speed*1000/length-1)<.01)
    }
    if(curve.closed)assert.ok(new Vector3(...curve.at(-.0001).right).dot(new Vector3(...curve.at(.0001).right))>.999)
  }
})

test('G044 shared placement and rotation across visual, collider and walkability',()=>{
  let live=0
  const geometry=new BoxGeometry(.9,.1,.4), material=new MeshBasicMaterial()
  const grid=new PieceGrid3D(piece=>{
    live++
    const visual=new Mesh(geometry,material)
    visual.name=piece.id
    visual.position.set(piece.col+.5,piece.y-.05,piece.row+.5)
    visual.rotation.y=piece.quarterTurns*Math.PI/2
    const collider={id:piece.id,position:visual.position.toArray(),rotation:visual.quaternion.toArray(),
      geometry:{kind:'box',halfExtents:[.45,.05,.2]}}
    return {value:{visual,collider},release(){live--}}
  })
  function check(){
    const terrain=new TerrainGrid3D({cells:grid.save(),cellSize:1,height:1.8,radius:.1,maxStep:.1,maxSlopeRadians:.5})
    for(const {cell,visual,collider} of grid.entries()){
      const waypoint=terrain.point(cell.id)
      assert.equal(waypoint.id,cell.id)
      assert.equal(waypoint.x,cell.col+.5)
      assert.equal(waypoint.z,cell.row+.5)
      assert.equal(cell.id,visual.name)
      assert.equal(cell.id,collider.id)
      assert.equal(visual.rotation.y,cell.quarterTurns*Math.PI/2)
      const {x,z}=waypoint
      const probe=(dx,dz)=>raycast3D([collider],[x+dx,1,z+dz],[x+dx,-1,z+dz])?.id
      assert.equal(probe(.35,0),cell.quarterTurns%2?undefined:cell.id)
      assert.equal(probe(0,.35),cell.quarterTurns%2?cell.id:undefined)
    }
  }
  for(let i=0;i<1100;i++){
    const id=i%1000
    grid.set({id:'cell'+id,asset:'tile'+i,level:'floor',row:Math.floor(id/50),col:id%50,y:0,quarterTurns:(i+Math.floor(i/1000))%4})
    check()
  }
  const saved=JSON.parse(JSON.stringify(grid.save()))
  grid.restore(saved)
  assert.deepEqual(grid.save(),saved)
  check()
  const terrain=new TerrainGrid3D({cells:grid.save(),cellSize:1,height:1.8,radius:.1,maxStep:.1,maxSlopeRadians:.5})
  for(const entry of saved)assert.equal(terrain.point(entry.id).id,entry.id)
  grid.dispose()
  geometry.dispose();material.dispose()
  assert.equal(live,0)
})
