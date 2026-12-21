import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TerrainGrid3D, TerrainWalker3D, CrowdPlanner3D } from '../dist/terrain.js'
import { NavigationGrid3D } from '../dist/navigation.js'

const cell = (id,col,row=0,y=0,level='ground') => ({id,level,col,row,y})
const options = { radius:.2, height:1.8, cellSize:1, maxStep:.2, maxSlopeRadians:Math.PI/6 }
const ids = points => points.map(p => p.id)
const wall = {min:[.95,.1,.2],max:[1.05,1,.8]}

test('missing cells stay disconnected, coincident levels require a link, input data is captured', () => {
  const cells = [
    cell('a',0),cell('b',1),cell('c',2,0,.5),cell('d',3,0,1),
    cell('e',4,0,1.5,'bridge'),cell('f',5,0,2,'bridge'),cell('g',5),cell('island',7)
  ]
  const plain = new TerrainGrid3D({...options,cells})
  assert.deepEqual(plain.findPath('a','f'),[])
  assert.deepEqual(plain.findPath('f','g'),[])
  assert.deepEqual(plain.findPath('g','island'),[])
  const linked = new TerrainGrid3D({...options,cells,links:[{from:'d',to:'e',oneWay:true}]})
  cells[1].y = 200
  assert.deepEqual(ids(linked.findPath('a','f')),['a','b','c','d','e','f'])
  assert.deepEqual(linked.findPath('f','a'),[])
  assert.deepEqual(linked.point('b'),{id:'b',x:1.5,y:0,z:.5})
})

test('stair and ramp limits, overhead surfaces and thin walls constrain edges', () => {
  const steps = new TerrainGrid3D({...options,maxSlopeRadians:0,cells:[cell('a',0),cell('b',1,0,.2),cell('c',2,0,.45)]})
  assert.ok(steps.canStep('a','b'))
  assert.ok(!steps.canStep('b','c'))
  const ramp = new TerrainGrid3D({...options,cells:[cell('a',0),cell('b',1,0,.5),cell('c',2,0,1.1)]})
  assert.ok(ramp.canStep('a','b'))
  assert.ok(!ramp.canStep('b','c'))
  const low = new TerrainGrid3D({...options,cells:[cell('a',0),cell('b',1,0,.5),cell('ceiling',0,0,2,'upper')]})
  assert.equal(low.canStep('a','b'),false)
  assert.equal(low.canStep('b','a'),false)
  const cells = [cell('a',0),cell('b',1)]
  const blocked = new TerrainGrid3D({...options,cells,obstacles:[wall]})
  assert.ok(!blocked.canStep('a','b'))
  const tunnel = new TerrainGrid3D({...options,cells:[...cells,cell('ceiling',1,0,1.7,'upper')]})
  assert.deepEqual(tunnel.findPath('b','b'),[])
  const contact = new TerrainGrid3D({...options,cells,obstacles:[{min:[0,1.8,0],max:[2,2,1]}]})
  assert.ok(contact.canStep('a','b'))
})

test('incremental planning snapshots moving boxes, follows a detour, and budgets path reconstruction', () => {
  const cells = [cell('a',0),cell('b',1),cell('c',0,1),cell('d',1,1)]
  const grid = new TerrainGrid3D({...options,cells})
  const moving = structuredClone(wall)
  const search = grid.findPathIncremental('a','b',[moving],1)
  let result = search.next(), yields = 0
  moving.min[1] = 4
  moving.max[1] = 5
  while (!result.done) { yields++; result=search.next() }
  assert.equal(yields,7)
  assert.deepEqual(ids(result.value),['a','c','d','b'])
  assert.deepEqual(ids(grid.findPath('a','b',[moving])),['a','b'])
})

test('walker respects slope distance, continuous collision, resume and multi-cell steps', () => {
  const grid = new TerrainGrid3D({...options,cells:[cell('a',0),cell('b',1,0,.5),cell('c',2,0,.5)]})
  const path = grid.findPath('a','c')
  const walker = new TerrainWalker3D(grid,path,10)
  assert.equal(walker.step(.25,[wall]),'blocked')
  assert.deepEqual(walker.position,{x:.5,y:0,z:.5})
  assert.equal(walker.step(Math.hypot(1,.5)/20),'moving')
  assert.ok(Math.abs(walker.position.y-.25)<1e-9)
  assert.equal(walker.step(.25),'arrived')
  assert.deepEqual(walker.position,{x:2.5,y:.5,z:.5})
  assert.throws(()=>new TerrainWalker3D(grid,[path[0],path[2]],1),/step/)
  assert.throws(()=>walker.step(1),/timestep/)
})

test('crowd scheduler rotates work, replaces and cancels requests and handles flat routes', () => {
  const grid = new TerrainGrid3D({...options,cells:[cell('a',0),cell('b',1)]})
  const crowd = new CrowdPlanner3D()
  for (const id of ['one','two','three']) crowd.request(id,grid.findPathIncremental('a','b',[],1))
  assert.equal(crowd.advance(2).size,0)
  assert.equal(crowd.cancel('one'),true)
  crowd.request('two',grid.findPathIncremental('b','a'))
  assert.equal(crowd.advance(1).size,0)
  assert.deepEqual(ids(crowd.advance(1).get('two')),['b','a'])
  for (let i=0;i<2;i++) assert.equal(crowd.advance(100).size,0)
  assert.deepEqual(ids(crowd.advance(100).get('three')),['a','b'])
  const flat = new NavigationGrid3D({...options,minX:0,minZ:0,maxX:2,maxZ:1,obstacles:[]})
  crowd.request('flat',flat.findPathIncremental({x:.5,z:.5},{x:1.5,z:.5}))
  assert.equal(crowd.advance(1).get('flat').at(-1).x,1.5)
  assert.equal(crowd.pending,0)
  assert.throws(()=>crowd.advance(0),/budget/)
})

test('invalid shapes and links fail before traversal', () => {
  const cells = [cell('a',0),cell('b',1)]
  for (const patch of [
    {radius:.51}, {maxStep:-1}, {maxSlopeRadians:Math.PI/2},
    {cells:[...cells,cell('same-place',0)]}, {cells:[...cells,cell('a',2)]},
    {cells:[...cells,cell('overlap',0,0,0,'upper')]},
    {links:[{from:'a',to:'unknown'}]}, {links:[{from:'a',to:'b'}]},
    {obstacles:[{min:[0,0,0],max:[1,1,0]}]}
  ]) assert.throws(()=>new TerrainGrid3D({...options,cells,...patch}),RangeError)
  const grid = new TerrainGrid3D({...options,cells})
  assert.throws(()=>grid.findPath('a','outside'),/Unknown/)
  assert.throws(()=>grid.findPathIncremental('a','b',[],0).next(),/budget/)
})

