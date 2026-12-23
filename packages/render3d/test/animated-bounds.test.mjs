import test from 'node:test'
import assert from 'node:assert/strict'
import {Frustum, Group, BufferGeometry, BufferAttribute, Mesh, Matrix4, SkinnedMesh, Sphere, Vector3} from 'three'
import {AnimatedBounds} from '../dist/animated-bounds.js'

test('per-view rejection preserves the uncullable fallback through pose changes',()=>{
  const root=new Group(), mesh=new SkinnedMesh()
  mesh.frustumCulled=false
  mesh.boundingSphere=new Sphere(new Vector3(),1)
  const original=mesh.boundingSphere
  root.add(mesh)
  root.position.set(2,1,-10)
  root.rotation.set(.3,1,.5)
  mesh.scale.set(7,3,.1)
  const bound={revision:42,radius:1,center:[10,0,0]}
  const bounds=new AnimatedBounds(root)
  const frustum=new Frustum().setFromProjectionMatrix(new Matrix4())
  bounds.update(bound,42)
  assert.equal(mesh.frustumCulled,true)
  assert.equal(frustum.intersectsObject(mesh),false)
  bounds.update({...bound,center:[2,0,0]},42)
  assert.equal(frustum.intersectsObject(mesh),true)
  for(const invalid of [undefined,{...bound,revision:43},{...bound,radius:0},{...bound,center:[0,Infinity,0]}]){
    bounds.update(bound,42)
    bounds.update(invalid,42)
    assert.equal(mesh.boundingSphere,original)
    assert.equal(mesh.frustumCulled,false)
  }
  mesh.scale.setScalar(0)
  bounds.update(bound,42)
  assert.equal(mesh.frustumCulled,false)
})

test('measure bounds updates and native rejection on 200 animated proxies',()=>{
  const stage=new Frustum().setFromProjectionMatrix(new Matrix4())
  const batch=Array.from({length:200},(_,i)=>{
    const mesh=new SkinnedMesh()
    mesh.frustumCulled=false
    return {mesh,update:new AnimatedBounds(mesh),sphere:{center:[i/10,0,0],revision:1,radius:.95}}
  })
  let rejected=0
  const times=[]
  for(let frame=0;frame<350;frame++){
    const start=performance.now()
    rejected=0
    for(const row of batch){
      row.update.update(row.sphere,1)
      if(!stage.intersectsObject(row.mesh))rejected++
    }
    if(frame>=50)times.push(performance.now()-start)
  }
  assert.equal(rejected,180)
  times.sort((a,b)=>a-b)
  console.log({rejected,median:times[149],p95:times[284]})
})

test('clip envelope and dynamic mesh agree with a visible-point oracle through 300 pose changes',()=>{
  const stage=new Frustum().setFromProjectionMatrix(new Matrix4())
  const mesh=new SkinnedMesh()
  mesh.frustumCulled=false
  const bounds=new AnimatedBounds(mesh)
  const points=new Float32Array(3*5000)
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(points,3))
  const dynamic=new Mesh(geometry)
  const clip=[], scan=[]
  let drawn=0, tight=0, oracle=0
  for(let tick=0;tick<300;tick++){
    const x=Math.sin(tick*.05)*4
    const spread=.5+.5*Math.sin(tick*.7)
    let visible=false
    for(let i=0;i<5000;i++){
      points[i*3]=x+spread*(i/2500-1)
      if(Math.abs(points[i*3])<=1)visible=true
    }
    const start=performance.now()
    bounds.update({center:[x,0,0],radius:1,revision:tick},tick)
    const a=stage.intersectsObject(mesh)
    const next=performance.now()
    geometry.computeBoundingSphere()
    const b=stage.intersectsObject(dynamic)
    scan.push(performance.now()-next)
    clip.push(next-start)
    if(a)drawn++
    if(b)tight++
    if(visible)oracle++
    assert.ok(!visible||a&&b)
  }
  const median=times=>times.sort((a,b)=>a-b)[149]
  console.log({oracle,clipDraws:drawn,dynamicDraws:tight,unculledDraws:300,clipMedian:median(clip),scanMedian:median(scan)})
  assert.ok(oracle>0&&oracle<=tight&&tight<=drawn&&drawn<300)
  geometry.dispose()
})
