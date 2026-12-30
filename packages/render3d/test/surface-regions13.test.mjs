import assert from 'node:assert/strict'
import test from 'node:test'
import {closestSurfacePair3D as closest,sweepAnimatedSurfaces3D as sweep} from '../dist/production.js'

const plane=z=>[-1,-1,z,1,-1,z,0,1,z]
const patch=z=>({positions:plane(z)})
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b)
const hand={id:'hand',mesh:'body',triangles:[0]}
const torso={id:'torso',mesh:'body',triangles:[1,2,3],excludeTriangles:[3]}
const mask={regions:[hand,torso],vertexIds:[0,1,2,0,4,5,6,7,8,9,10,11]}
const body=z=>({positions:[...plane(z),...plane(z),...plane(0),...plane(z)]})

test('same-skin witnesses skip seam duplicates, connected faces and adjacent-joint masks',()=>{
  const mesh=body(.025)
  const result=closest(mesh,mesh,mask)
  assert.deepEqual(result.a,{region:'hand',mesh:'body',triangle:0,point:[-1,-1,.025]})
  assert.deepEqual(result.b,{region:'torso',mesh:'body',triangle:2,point:[-1,-1,0]})
  near(result.gap,.025)
  const connected={...mesh,indices:[0,1,2,0,4,5,6,7,8,9,10,11]}
  near(closest(connected,connected,{regions:[hand,torso]}).gap,.025)
  assert.throws(()=>closest(mesh,mesh,{regions:[hand,hand]}),/independent/)
  assert.throws(()=>closest(mesh,mesh,{regions:[hand,{...torso,triangles:[77]}]}),/triangle/)
  assert.throws(()=>closest(mesh,mesh,{...mask,vertexIds:[0]}),/vertex/)
})

test('separate garment layers retain coincident indices and signed thickness clearances',()=>{
  const dress={id:'dress',mesh:'layer',triangles:[0]}
  const elbow={...hand,id:'elbow'}
  const hit=closest(patch(.002),patch(0),{regions:[elbow,dress],clearance:.003})
  near(hit.distance,.002);near(hit.gap,-.001)
  assert.equal(hit.b.region,'dress')
  const reversed={...patch(0),indices:[2,1,0]}
  near(closest(reversed,patch(.002)).gap,.002)
  near(closest(patch(-.002),reversed).gap,.002)
  assert.throws(()=>closest(patch(0),patch(1),{clearance:-1}),/clearance/)
  assert.throws(()=>closest({positions:new Float32Array(9)},patch(1)),/Degenerate/)
})

test('closed surfaces retain inside signs regardless of consistent winding',()=>{
  const tetra={positions:[0,0,0,1,0,0,0,1,0,0,0,1],indices:[0,2,1,0,1,3,0,3,2,1,2,3],closed:true}
  const inside={positions:[.05,.1,.1,.1,.1,.1,.05,.2,.1]}
  for(const mesh of [tetra,{...tetra,indices:[...tetra.indices].reverse()}]){
    near(closest(inside,mesh).gap,-.05)
    near(closest(mesh,inside).gap,-.05)
  }
})

test('segment witnesses detect edge interiors, crossings, coplanar overlap and a prop pierce',()=>{
  const A={positions:[-1,0,0,1,0,0,0,-1,0]}
  const B={positions:[0,-1,1,0,1,1,0,0,2]}
  const pair=closest(A,B)
  near(pair.distance,1)
  assert.deepEqual(pair.a.point,[0,0,0])
  assert.deepEqual(pair.b.point,[0,0,1])
  const crossing={positions:[0,-2,0,0,2,0,3,0,0]}
  near(closest(A,crossing).gap,0)
  const boom={positions:[0,0,-1,0,0,1,2,0,1]}
  const hit=closest(patch(0),boom,{regions:[hand,{id:'boom',mesh:'prop'}]})
  near(hit.gap,0)
  assert.equal(hit.b.mesh,'prop')
  assert.deepEqual(hit.a.point,hit.b.point)
})

test('same-skin continuous masks survive reverse seeks, reject absent bounds and skip cuts',()=>{
  const moving={maxSpeed:1,sample:t=>body(.5-t)}
  const pair=sweep(moving,moving,0,1,mask)
  assert.equal(pair.status,'possible')
  assert(pair.intervals.some(({start,end})=>start<=.5&&end>=.5))
  assert.deepEqual(sweep(moving,moving,1,0,mask),pair)
  const miss={maxSpeed:1,sample:t=>body(.001+Math.abs(.5-t))}
  assert.equal(sweep(miss,miss,0,1,mask).status,'separated')
  assert.equal(sweep(miss,miss,0,1,{...mask,clearance:.001}).status,'possible')
  assert.equal(sweep(moving,moving,0,1,{...mask,cuts:[.5]}).samples,0)
  assert.throws(()=>sweep({...moving,maxSpeed:undefined},moving,0,1,mask),/speed/)
  assert.throws(()=>sweep(moving,moving,0,1,{regions:[hand,hand]}),/independent/)
})
