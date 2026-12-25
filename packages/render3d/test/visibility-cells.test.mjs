import test from 'node:test'
import assert from 'node:assert/strict'
import {VisibilityCells3D,visibleObjects3D} from '../dist/production.js'

const cell={min:[-.4,-.4,4.8],max:[.4,.4,5.2]}
const wall={vertices:[[-1,-1,2],[1,-1,2],[1,1,2],[-1,1,2]]}
const object={id:'box',center:[0,0,0],radius:.2}
function view(position=[0,0,5]){
  return {width:640,height:360,camera:{kind:'perspective',fov:1,position,target:[0,0,0]}}
}

test('precomputed visibility is conservative throughout a camera cell',()=>{
  const objects=Array.from({length:41},(_,i)=>({...object,id:String(i),center:[(i-20)/10,0,0]}))
  const bake=new VisibilityCells3D([cell],objects,[wall],1)
  for(let i=0;i<120;i++){
    const camera=view([.4*Math.sin(i),.4*Math.cos(2*i),5+.2*Math.sin(3*i)])
    const visible=bake.visible(camera,objects,1)
    assert.ok(visible.length<objects.length)
    for(const item of visibleObjects3D(camera,objects,[wall]))assert.ok(visible.includes(item))
  }
})

test('invalidations, exits, near clipping and orthographic cameras fail open',()=>{
  const bake=new VisibilityCells3D([cell],[object],[wall],5)
  assert.deepEqual(bake.visible(view(),[object],5),[])
  assert.equal(bake.visible(view(),[object],6).length,1)
  assert.equal(bake.visible(view([1,0,5]),[object],5).length,1)
  const v=view()
  v.camera.near=3.1
  assert.equal(bake.visible(v,[object],5).length,1)
  v.camera={...view().camera,kind:'orthographic',height:3}
  assert.equal(bake.visible(v,[object],5).length,1)
  for(const change of [{center:[2,0,0]},{radius:2},{id:'new'}])
    assert.equal(bake.visible(view(),[{...object,...change}],5).length,1)
  assert.throws(()=>new VisibilityCells3D([cell],[object,object],[wall],5))
  assert.throws(()=>new VisibilityCells3D([{min:cell.max,max:cell.min}],[object],[wall],5))
})
