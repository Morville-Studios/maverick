import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,MeshStandardMaterial,Scene} from 'three'
import {feather} from '../dist/studio.js'
import {studioPreview,previewDisplays} from '../dist/studio-preview.js'

test('Studio prepares its display shader without drawing and reuses the buffer on first render',()=>{
  const scene=new Scene(),mesh=new Mesh(undefined,new MeshStandardMaterial())
  const tips=feather(mesh,mesh.material)
  let allocated=0,disposed=0,compiled=0,draws=0
  const allocate=()=>({id:++allocated}),release=()=>disposed++
  const gl={
    drawingBufferWidth:432,drawingBufferHeight:432,SAMPLES:1,FRAMEBUFFER_COMPLETE:2,
    getExtension:()=>({RGBA16_EXT:3}),getParameter:k=>k===1?4:null,
    getInternalformatParameter:()=>[4],checkFramebufferStatus:()=>2,
    createFramebuffer:allocate,createRenderbuffer:allocate,createTexture:allocate,
    deleteFramebuffer:release,deleteRenderbuffer:release,deleteTexture:release
  }
  for(const key of ['bindFramebuffer','bindRenderbuffer','renderbufferStorageMultisample',
    'framebufferRenderbuffer','bindTexture','texStorage2D','texParameteri','framebufferTexture2D','blitFramebuffer'])
    gl[key]=()=>{}
  let transfer
  const renderer={domElement:{},getContext:()=>gl,xr:{isPresenting:false},autoClear:true,info:{autoReset:true},
    getRenderTarget:()=>null,getScissorTest:()=>false,setRenderTarget(){},
    compile(quad){transfer=quad;compiled++},
    render(quad){assert.equal(quad,transfer);draws++}}
  const preview=studioPreview(renderer)
  try{
    preview.prepare(scene)
    scene.add(mesh)
    renderer.xr.isPresenting=true
    preview.prepare(scene)
    assert.equal(allocated,0)
    assert.equal(compiled,0)
    renderer.xr.isPresenting=false
    preview.prepare(scene)
    assert.equal(compiled,1)
    assert.equal(draws,0)
    assert.equal(allocated,5)
    preview.render(scene,()=>draws++)
    assert.equal(draws,2)
    assert.equal(allocated,5)
    assert.equal(previewDisplays.get(renderer.domElement).draws,1)
  }finally{
    preview.dispose()
    tips.dispose()
    mesh.material.dispose()
    mesh.geometry.dispose()
  }
  assert.equal(disposed,allocated)
  assert.equal(previewDisplays.has(renderer.domElement),false)
})
