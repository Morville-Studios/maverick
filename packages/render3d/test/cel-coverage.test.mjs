import assert from 'node:assert/strict'
import test from 'node:test'
import {Scene,Mesh,MeshPhysicalMaterial,MeshStandardMaterial} from 'three'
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

test('authored cel preserves physical transmission over a toon base and restores both layers',()=>{
  const scene=new Scene(),pass=createCelPass(true),legacy=createCelPass()
  const base=new MeshStandardMaterial()
  const glass=new MeshPhysicalMaterial({transparent:true,opacity:.765,transmission:1,ior:1.376})
  const iris=new Mesh(undefined,base),lens=new Mesh(iris.geometry,glass)
  scene.add(iris,lens)
  try{
    legacy.draw(scene,null,()=>assert.ok(lens.material.isMeshToonMaterial))
    for(const transmission of [1,0,.5]){
      glass.transmission=transmission
      pass.draw(scene,null,()=>{
        assert.ok(iris.material.isMeshToonMaterial)
        if(transmission)assert.equal(lens.material,glass)
        else assert.ok(lens.material.isMeshToonMaterial)
      })
      assert.equal(iris.material,base)
      assert.equal(lens.material,glass)
    }
  }finally{pass.dispose();legacy.dispose();iris.geometry.dispose();base.dispose();glass.dispose()}
})
