import test from 'node:test'
import assert from 'node:assert/strict'
import {OrthographicCamera,PerspectiveCamera,Vector3} from 'three'
import {cameraSegment3D} from '../dist/runtime-physics.js'
import {projection} from '../dist/detail.js'

test('physics picking and crowd positions match the rendered view at both poles',()=>{
  for(const y of [-10,10])for(const x of [0,1e-9])for(const perspective of [true,false]){
    const camera={kind:perspective?'perspective':'orthographic',height:2,fov:Math.PI/2,
      position:[x,y,0],target:[0,0,0],near:.1,far:20}
    const reference=perspective?new PerspectiveCamera(90,2,.1,20):new OrthographicCamera(-2,2,1,-1,.1,20)
    reference.position.set(...camera.position)
    reference.lookAt(...camera.target)
    reference.updateMatrixWorld()
    const {from,to}=cameraSegment3D(camera,[.5,.25],2)
    for(const [z,point] of [[-1,from],[1,to]]){
      const expected=new Vector3(.5,.25,z).unproject(reference)
      assert.ok(expected.distanceTo(new Vector3(...point))<1e-7)
    }
    const center=new Vector3(.5,.25,0).unproject(reference)
    const pixel=projection({camera,width:400,height:200})(center.toArray(),.01)
    assert.ok(Math.abs(pixel.x-300)<1e-6 && Math.abs(pixel.y-75)<1e-6)
  }
})
