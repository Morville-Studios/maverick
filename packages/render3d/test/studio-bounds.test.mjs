import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,BufferAttribute,Mesh,MeshStandardMaterial} from 'three'
import {sparsePreview} from '../dist/studio-preview.js'

test('preview bounds cover every displaced vertex and do not allocate another GPU attribute',()=>{
  const g=new BufferGeometry()
  const position=new BufferAttribute(Float32Array.of(-3,1,4, 0,1,0, 1,-6,2, 5,7,-4),3)
  g.setAttribute('position',position)
  g.morphTargetsRelative=true
  g.morphAttributes.position=Array.from({length:4},()=>new BufferAttribute(new Float32Array(12),3))
  g.morphAttributes.position[0].setY(0,-.4)
  g.morphAttributes.position[3].setZ(2,.9)
  const m=new MeshStandardMaterial()
  try{
    sparsePreview(new Mesh(g,m))
    assert.deepEqual(Object.keys(g.attributes),['position'])
    const shader={uniforms:{},vertexShader:'#include <morphtarget_vertex>'}
    m.onBeforeCompile(shader)
    assert.deepEqual(shader.uniforms.mavDeltaMin.value.toArray(),[-3,-6,2])
    assert.deepEqual(shader.uniforms.mavDeltaMax.value.toArray(),[1,1,4])
    assert.match(shader.vertexShader,/greaterThanEqual/)
    assert.match(shader.vertexShader,/lessThanEqual/)
    assert.match(shader.vertexShader,/#include <morphtarget_vertex>/)
    g.morphAttributes.normal=g.morphAttributes.position
    const full=new MeshStandardMaterial(),original=full.onBeforeCompile
    sparsePreview(new Mesh(g,full))
    assert.equal(full.onBeforeCompile,original)
    full.dispose()
  }finally{m.dispose();g.dispose()}
})
