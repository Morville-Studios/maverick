import test from 'node:test'
import assert from 'node:assert/strict'
import {frameGroup3D,CameraPriority3D} from '../dist/production.js'
import {PerspectiveCamera,Vector3} from 'three'

test('G109 600 frames at three ratios and 2 to 8 weighted subjects',()=>{
  const projection=new PerspectiveCamera()
  for(const aspect of [.5625,1,16/9]) for(let i=0;i<600;i++){
    const targets=Array.from({length:2+i%7},(_,j)=>({center:[Math.sin(i*.04+j)*6,j-3,Math.cos(j+i*.05)],weight:1+j,radius:.2+j*.07}))
    const lens={direction:[1,-.3,-1],aspect,fov:Math.PI/3}
    const {camera,fits}=frameGroup3D(targets,lens)
    assert.ok(fits)
    assert.equal(frameGroup3D(targets,{...lens,maxDistance:.1}).fits,false)
    projection.position.set(...camera.position)
    projection.lookAt(...camera.target)
    projection.aspect=aspect
    projection.fov=60
    projection.updateProjectionMatrix()
    projection.updateMatrixWorld()
    const centroid=new Vector3()
    let mass=0
    for(const {center,radius,weight} of targets){
      const point=new Vector3(...center)
      centroid.addScaledVector(point,weight)
      mass+=weight
      for(const axis of ['x','y','z'])for(const sign of [-1,1]){
        const sample=point.clone()
        sample[axis]+=sign*radius
        sample.project(projection)
        assert.ok(Math.max(Math.abs(sample.x),Math.abs(sample.y))<=.900001)
      }
    }
    assert.ok(centroid.divideScalar(mass).distanceTo(new Vector3(...camera.target))<1e-8)
  }
})

test('G110 projection switches cut on the first tick, including interrupted returns',()=>{
  const d=new CameraPriority3D()
  const a={id:'a',priority:0,seconds:1,camera:{kind:'perspective',position:[0,0,1],target:[0,0,0],fov:1}}
  const b={id:'b',priority:1,seconds:1,camera:{kind:'orthographic',position:[5,0,1],target:[5,0,0],height:2}}
  d.step(1/60,[a])
  for(const [frames,expected] of [[[a,b],b],[[a],a],[[{...a,camera:b.camera}],{...a,camera:b.camera}]]){
    const result=d.step(1/60,frames)
    assert.deepEqual(result,{id:expected.id,camera:expected.camera,fraction:1})
  }
})

test('G110 100 competing views, interrupted blends and smooth returns',()=>{
  const director=new CameraPriority3D()
  const view=(id,x,priority)=>({id,priority,seconds:1,ease:'smooth',camera:{kind:'perspective',
    position:[x,0,0],target:[x+Math.sin(x/10),0,-Math.cos(x/10)],fov:1}})
  const a=view('a',0,1),b=view('b',10,3),c=view('c',-4,4)
  let x=0
  function blend(views,winner,frames){
    const start=x
    for(let i=0;i<=frames;i++){
      const {id,camera}=director.step(.125,views)
      assert.equal(id,winner.id)
      const t=i/8
      x=start+(winner.camera.position[0]-start)*(3*t**2-2*t**3)
      assert.ok(Math.abs(camera.position[0]-x)<1e-6)
      assert.ok(Math.abs(Math.atan2(camera.target[0]-x,-camera.target[2])-x/10)<1e-6)
    }
  }
  blend([a],a,1)
  for(let i=0;i<100;i++){
    blend([b,a],b,4)
    blend([b,c,a],c,6)
    blend([a,b],b,8)
    blend([a],a,8)
  }
})
