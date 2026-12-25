import assert from 'node:assert/strict'
import test from 'node:test'
import {OrthographicCamera,PerspectiveCamera,Vector3} from 'three'
import {screenProjection3D} from '../dist/production.js'

test('G116 projection matches Three and picking rays recover the world point',()=>{
  const rect={left:61,top:74,width:840,height:360}
  for(const position of [[0,0,5],[3,2,-5],[0,6,0]])for(const fov of [0,.57,1.2]){
    const camera={kind:fov?'perspective':'orthographic',position,target:[0,0,0],height:4,fov}
    const view=screenProjection3D({...rect,camera})
    const aspect=rect.width/rect.height
    const ref=fov?new PerspectiveCamera(fov*180/Math.PI,aspect):new OrthographicCamera(-2*aspect,2*aspect,2,-2)
    ref.position.fromArray(position)
    ref.lookAt(0,0,0)
    ref.updateMatrixWorld()
    for(const point of [[.7,.2,-.2],[-.9,.3,.5],[0,0,0]]){
      const expected=new Vector3(...point).project(ref)
      const hit=view.project(point)
      assert.ok(hit.inside)
      assert.ok(Math.abs(hit.x-(rect.left+(1+expected.x)*rect.width/2))<1e-6)
      assert.ok(Math.abs(hit.y-(rect.top+(1-expected.y)*rect.height/2))<1e-6)
      const {origin,direction}=view.ray(hit.x,hit.y)
      const diff=new Vector3(...point).sub(new Vector3(...origin))
      assert.ok(diff.cross(new Vector3(...direction)).length()<1e-6)
    }
    assert.equal(view.project(position.map(x=>2*x)),null)
    assert.throws(()=>view.ray(NaN,2),RangeError)
  }
})
