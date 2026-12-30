import assert from 'node:assert/strict'
import test from 'node:test'
import {Scene,Mesh,MeshPhysicalMaterial,MeshStandardMaterial,Texture} from 'three'
import {createCelPass} from '../dist/cinematic/views.js'

test('cached toon materials follow emission, screen replacement and removal',()=>{
  const scene=new Scene(),pass=createCelPass()
  const source=new MeshStandardMaterial(),mesh=new Mesh(undefined,source)
  const first=new Texture(),second=new Texture()
  second.channel=1
  scene.add(mesh)
  let cached
  try{
    for(const map of [null,first,second,null,first]){
      source.emissiveMap=map
      source.emissive.setHex(map?0xffffff:0x1040ff)
      source.emissiveIntensity=map?1.5:.25
      pass.draw(scene,null,()=>{
        cached??=mesh.material
        assert.equal(mesh.material,cached)
        assert.equal(cached.emissiveMap,map)
        assert.ok(cached.emissive.equals(source.emissive))
        assert.equal(cached.emissiveIntensity,source.emissiveIntensity)
      })
      assert.equal(mesh.material,source)
    }
  }finally{
    pass.dispose()
    mesh.geometry.dispose()
    source.dispose()
    first.dispose()
    second.dispose()
  }
})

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
