import {test} from 'node:test'
import assert from 'node:assert/strict'
import {nearestAnimatedContact3D as nearest,sweepAnimatedContact3D as sweep} from '../dist/animated-contact.js'

const q=[0,0,0,1],origin=[0,0,0]
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const mesh={id:'prop',attachment:'lamp',maxSpeed:4,sample:t=>{
  const x=4*t-2
  return {positions:new Float32Array([x,-1,-1,x,1,-1,x,1,1,x,-1,1]),indices:[0,1,2,0,2,3]}
}}
const proxy=(geometry,rotation=q)=>({id:'hand',actor:'actor',maxSpeed:4,
  sample:t=>({geometry,rotation,position:[4*t-2,0,0]})})

test('019-B5 indexed moving mesh, nearest point, edge and reverse seek',()=>{
  const ordered=[0,.25,.75,1].map(t=>nearest([mesh],origin,t,.1))
  for(const i of [3,0,2,1,2]){
    const t=[0,.25,.75,1][i],hit=nearest([mesh],origin,t,.1)
    assert.deepEqual(hit,ordered[i])
    near(hit.point[0],4*t-2);near(hit.normal[0],t>.5?-1:1)
    near(hit.gap,Math.abs(4*t-2)-.1)
  }
  const edge=nearest([mesh],[.3,1.4,0],.5)
  near(edge.gap,.5);near(edge.point[1],1);near(edge.normal[1],.8)
  near(nearest([mesh],[.01,0,0],.5,.08).penetration,.07)
  near(sweep([mesh],origin,origin,0,1,.2).seconds,.45)
  assert.equal(sweep([mesh],origin,origin,0,1,.2,{excludeAttachments:['lamp']}),undefined)
})
test('019-B5 closed mesh interior versus sheets, valid winding and invalid mesh',()=>{
  const part={positions:[0,0,0,1,0,0,0,1,0,0,0,1],indices:[0,2,1,0,1,3,0,3,2,1,2,3]}
  const point=[.05,.1,.1]
  const hit=nearest([{id:'prop',sample:()=>({...part,closed:true})}],point,0)
  near(hit.point[0],0);near(hit.penetration,.05);near(hit.normal[0],-1)
  near(nearest([{id:'prop',sample:()=>part}],point,0).gap,.05)
  assert.throws(()=>nearest([{id:'bad',sample:()=>({...part,indices:[-1,1,2]})}],point,0))
})
test('019-B5 joint proxies, penetration and continuous moving intersections',()=>{
  for(const geometry of [{kind:'box',halfExtents:[.25,.2,.2]},{kind:'sphere',radius:.25},
    {kind:'capsule',radius:.25,height:1,axis:[0,1,0]}]){
    const target=proxy(geometry)
    const hit=nearest([target],[.15,0,0],.5,.05)
    near(hit.point[0],.25);near(hit.normal[0],1);near(hit.penetration,.15)
    near(sweep([target],[1,0,0],[-1,0,0],0,1,.05).seconds,.45)
    assert.equal(sweep([target],origin,origin,0,1,0,{excludeActors:['actor']}),undefined)
    assert.equal(nearest([target],origin,0,0,{exclude:['hand']}),undefined)
    assert.equal(nearest([target,mesh],origin,0,0,{excludeActors:['actor']}).id,'prop')
  }
  const rotated=proxy({kind:'box',halfExtents:[.25,.2,.2]},[0,0,Math.SQRT1_2,Math.SQRT1_2])
  near(nearest([rotated],[.3,0,0],.5).gap,.1)
  assert.throws(()=>sweep([{...rotated,maxSpeed:-1}],origin,origin,0,1))
})
