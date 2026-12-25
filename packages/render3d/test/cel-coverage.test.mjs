import assert from 'node:assert/strict'
import test from 'node:test'
import {Scene,Mesh,MeshStandardMaterial} from 'three'
import {createCelPass} from '../dist/cinematic/views.js'

test('cel shading retains painted vertices and changing surface coverage',()=>{
  const scene=new Scene(),pass=createCelPass(true)
  const original=new MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.32,depthWrite:false})
  const mesh=new Mesh(undefined,original)
  scene.add(mesh)
  const legacy=createCelPass()
  legacy.draw(scene,null,()=>{
    assert.equal(mesh.material.vertexColors,false)
    assert.equal(mesh.material.opacity,1)
  })
  legacy.dispose()
  try{
    for(const visible of [false,true]){
      if(visible)Object.assign(original,{vertexColors:false,transparent:false,opacity:1,depthWrite:true})
      pass.draw(scene,null,()=>{
        assert.ok(mesh.material.isMeshToonMaterial)
        for(const key of ['vertexColors','transparent','opacity','depthWrite'])
          assert.equal(mesh.material[key],original[key],key)
      })
      assert.equal(mesh.material,original)
    }
  }finally{pass.dispose();mesh.geometry.dispose();original.dispose()}
})
