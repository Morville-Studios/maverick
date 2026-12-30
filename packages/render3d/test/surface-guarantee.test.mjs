import assert from 'node:assert/strict'
import test from 'node:test'
import {bindSurfacePatch3D as bind,sweepAnimatedSurfaces3D as sweep,transformSpace3D} from '../dist/production.js'

const identity={asset:'rig',revision:'009',patch:'tip',topology:'tri1',space:'world',distance:'m',time:'s'}
const guarantee={...identity,start:0,end:1,maxSpeed:8}
const tri=x=>[x,0,0,x,.01,0,x,0,.01]
const patch=(sample,maxSpeed=8,meta=identity)=>bind({...guarantee,...meta,maxSpeed},seconds=>
  ({...meta,seconds,positions:sample(seconds)}))
const wall=patch(t=>tri(.05*t),.05,{...identity,asset:'wall'})
const coord=t=>1-8*t*(1-t)
function crosses(left,right,roots){
  const result=sweep(left,right,0,1)
  assert.equal(result.status,'possible')
  assert.equal(result.intervals.length,roots.length)
  for(const [i,t] of roots.entries()){
    const {start,end}=result.intervals[i]
    assert.ok(start<=t&&end>=t)
  }
  assert.deepEqual(sweep(left,right,1,0),result)
  return result
}

test('8 m/s double crossing, separated control and no samples across cuts',()=>{
  const skin=patch(t=>tri(coord(t)))
  assert.deepEqual(skin.sample(0).positions,skin.sample(1).positions)
  const roots=[-1,1].map(sign=>(8.05+sign*Math.sqrt(8.05**2-32))/16)
  assert.equal(crosses(skin,wall,roots).samples,93)
  assert.equal(sweep(skin,patch(t=>tri(-1.25+.05*t),.05),0,1).status,'separated')
  const cut=sweep(patch(()=>assert.fail('sampled across cut')),wall,1,0,{cuts:[.4]})
  assert.deepEqual(cut,{status:'cut',samples:0,intervals:[]})
})

test('world bound includes mirrored nonuniform scale, nonlinear rotation and deformation',()=>{
  const sheet=patch(()=>[0,-5,-5,0,5,-5,0,0,5],0)
  const rotating=patch(t=>{
    const space=transformSpace3D({scale:[-2,.5,1.5],rotation:[0,4*Math.PI*t*(1-t),0]})
    return [[1,0,0],[1,.01,0],[1+.01*t,0,0]].flatMap(v=>space.point(v))
  },26) // radius <= 2.02 m, angular speed <= 4π, radial deformation <= .02 m/s
  crosses(rotating,sheet,[-1,1].map(sign=>(1+sign*Math.sqrt(.5))/2))
  const stretching=patch(t=>{
    const points=tri(coord(t))
    points[4]*=1+t*t
    return points
  },9)
  crosses(stretching,sheet,[-1,1].map(sign=>(1+sign*Math.sqrt(.5))/2))
})

test('reject unknown guarantees, stale patch identity, units, topology and out-of-range seeks',()=>{
  assert.throws(()=>bind({...guarantee,speedSource:'estimated'},()=>assert.fail()),/Invalid surface guarantee/)
  assert.throws(()=>bind(undefined,()=>{}),/Missing/)
  for(const invalid of [{asset:''},{revision:' '},{topology:null},{patch:0},{start:2},{end:NaN},
    {space:'local'},{distance:'mm'},{time:'frames'},{maxSpeed:Infinity},{maxSpeed:-1},{maxSpeed:undefined}])
    assert.throws(()=>bind({...guarantee,...invalid},()=>{}),/Invalid/)
  for(const stale of [{asset:'arm'},{revision:'010'},{topology:'tri2'},{patch:'thumb'},{seconds:-1},
    {distance:'cm'},{time:'frames'},{space:'local'}]){
    const invalid=bind(guarantee,seconds=>({...identity,positions:tri(0),seconds,...stale}))
    assert.throws(()=>sweep(invalid,wall,0,1),/match/)
  }
  const changing=bind(guarantee,seconds=>({...identity,positions:tri(0),seconds,indices:seconds?[0,2,1]:[0,1,2]}))
  assert.throws(()=>sweep(changing,wall,0,1),/topology/)
  assert.throws(()=>sweep(patch(()=>tri(0)),wall,1.2,0),/interval/)
  assert.throws(()=>sweep(patch(t=>tri(coord(t)),.01),wall,0,1),/speed/)
})
