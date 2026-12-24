import { test } from 'node:test'
import assert from 'node:assert/strict'
import {NavigationMesh3D} from '../dist/navigation-mesh.js'
import {generateTerrain3D} from '../dist/terrain-generation.js'
import {TerrainGrid3D,CrowdPlanner3D} from '../dist/terrain.js'

const settings={radius:.2,height:1.8,maxSlopeRadians:Math.PI/6}
const field={columns:3,rows:2,cellSize:1,elevation:(x,z)=>x/4-z/8}
const p=(x,z)=>({x,y:field.elevation(x,z),z})
const start=p(.5,.5),end=p(2.5,.5)
const mesh=(data=generateTerrain3D(field))=>new NavigationMesh3D({...settings,...data})

test('procedural terrain agrees with grid, mesh, analytic heights and slope',()=>{
  const data=generateTerrain3D(field),nav=mesh(data)
  const grid=new TerrainGrid3D({...settings,...data,maxStep:.25,cellSize:1})
  for(const cell of data.cells){
    const {x,y,z}=grid.point(cell.id)
    assert.equal(nav.surfaceAt(x,z).y,y)
    assert.equal(y,field.elevation(x,z))
  }
  assert.equal(nav.surfaceAt(1.6,1.25).y,field.elevation(1.6,1.25))
  assert.equal(nav.surfaceAt(-.1,0),undefined)
  assert.equal(nav.surfaceAt(1,1,-10),undefined)
  assert.equal(mesh({...data,maxSlopeRadians:.01}).findPath(start,end).length,0)
  assert.deepEqual(generateTerrain3D({...field,elevation:undefined}),generateTerrain3D({...field,elevation:undefined}))
})

test('portal count, dynamic obstacle detour and unreachable controls',()=>{
  const nav=mesh()
  const path=nav.findPath(start,end)
  assert.deepEqual(path[0],start)
  assert.deepEqual(path.at(-1),end)
  assert.equal(path.filter(p=>p.x===1||p.x===2).length,2)
  const wall={min:[1.35,-1,0],max:[1.65,2,1]}
  const detour=nav.findPath(start,end,[wall])
  assert.ok(detour.length>path.length)
  assert.ok(detour.some(p=>p.z>1))
  assert.deepEqual(nav.findPath(start,end,[{min:wall.min,max:[1.65,2,2]}]),[])
  assert.deepEqual(nav.findPath(start,end),path)
  const blocked=mesh(generateTerrain3D({...field,hole:x=>x===1}))
  assert.deepEqual(blocked.findPath(start,end),[])
  assert.equal(blocked.surfaceAt(1.5,.5),undefined)
  assert.deepEqual(nav.findPath({...start,y:-1},end),[])
})

test('incremental mesh search captures obstacles and reuses crowd scheduling',()=>{
  const nav=mesh(),scheduler=new CrowdPlanner3D()
  const wall={min:[1.35,-1,0],max:[1.65,2,1]}
  const expected=nav.findPath(start,end,[wall])
  scheduler.request('agent',nav.findPathIncremental(start,end,[wall],1))
  assert.equal(scheduler.advance(1).size,0)
  wall.max[2]=2
  let result
  for(let n=0;n<100&&scheduler.pending;n++)result=scheduler.advance(1)
  assert.deepEqual(result.get('agent'),expected)
  assert.deepEqual(nav.findPath(start,end,[wall]),[])
})

test('mesh separates stacked floors, rejects invalid topology and narrow portals',()=>{
  const vertices=[[0,0,0],[1,0,0],[0,0,1],[1,0,1]]
  const triangles=[[0,1,2],[1,2,3]]
  const levels=mesh({vertices:[...vertices,...vertices.map(([x,,z])=>[x,3,z])],triangles:[...triangles,[4,5,6],[5,6,7]]})
  assert.equal(levels.surfaceAt(.2,.1).y,3)
  assert.equal(levels.surfaceAt(.2,.1,2).y,0)
  const a={x:.2,y:0,z:.1},b={x:.8,y:0,z:.9}
  assert.deepEqual(levels.findPath(a,{...b,y:3}),[])
  assert.deepEqual(mesh({vertices,triangles,radius:.8}).findPath(a,b),[])
  assert.throws(()=>mesh({vertices,triangles:[...triangles,[0,1,2]]}),/Non-manifold/)
  assert.throws(()=>mesh({vertices,triangles:[[0,1,1]]}),/Degenerate/)
  assert.throws(()=>generateTerrain3D({...field,rows:0}),RangeError)
})
