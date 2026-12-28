import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshStandardMaterial,Mesh,DataTexture} from 'three'
import {portraitBinding} from '../dist/portrait-binding.js'

test('portrait handles retire independently of other actors and host texture data',()=>{
  const map=new DataTexture(new Uint8Array([127,128,128,255]),1,1)
  const original=new MeshStandardMaterial()
  original.name='hair'
  const first=new Mesh(undefined,original),other=new Mesh(undefined,original)
  const a=portraitBinding([first]),b=portraitBinding([other])
  const data={version:1,materials:{hair:{role:'hair',coverage:map,flow:map}}}
  const releases=[]
  map.addEventListener('dispose',()=>releases.push('source'))
  a.apply(data)
  b.apply(data)
  const left=first.material.alphaMap,right=other.material.alphaMap
  assert.notEqual(left,right)
  assert.equal(left.source,map.source)
  assert.equal(right.source,map.source)
  left.addEventListener('dispose',()=>releases.push('left'))
  right.addEventListener('dispose',()=>releases.push('right'))
  const previous=left.version
  map.needsUpdate=true
  a.reset()
  a.apply(data)
  assert.equal(first.material.alphaMap,left)
  assert.ok(left.version>previous)
  a.dispose()
  assert.deepEqual(releases,['left'])
  assert.equal(other.material.alphaMap,right)
  assert.equal(first.material,original)
  b.dispose()
  map.dispose()
  assert.deepEqual(releases,['left','right','source'])
  original.dispose()
  first.geometry.dispose()
  other.geometry.dispose()
})
