import assert from 'node:assert/strict'
import test from 'node:test'
import {Object3D,Vector3} from 'three'
import {transformSpace3D} from '../dist/production.js'

test('support transforms preserve signed scale, orientation and translation semantics',()=>{
  const close=(a,b)=>assert.ok(a.every((v,i)=>Math.abs(v-b[i])<1e-12),a+' vs '+b)
  for(const scale of [[1,1,1],[.4,2.1,3],[-1.2,3,.5],[-2,-.4,-.1]]){
    const position=[1,2,-3],rotation=[.35,-1.14,.77],p=[.21,.16,-.23]
    const frame=transformSpace3D({position,rotation,scale})
    const ref=new Object3D()
    ref.position.fromArray(position)
    ref.rotation.set(...rotation)
    ref.scale.fromArray(scale)
    const world=ref.localToWorld(new Vector3(...p)).toArray()
    close(frame.orientation,ref.quaternion.toArray())
    close(frame.point(p),world)
    close(frame.inversePoint(world),p)
    close(frame.vector(p),world.map((n,i)=>n-position[i]))
    close(frame.inverseVector(frame.vector(p)),p)
    close(frame.vector(p),transformSpace3D({rotation,scale}).vector(p))
    scale.fill(0)
    close(frame.point(p),world)
  }
  for(const scale of [[1,0,1],[1,-1e-8,1],[1,Infinity,1],[NaN,1,1],[1,2]])
    assert.throws(()=>transformSpace3D({scale}),RangeError)
})
