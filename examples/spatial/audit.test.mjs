import test from 'node:test'
import assert from 'node:assert/strict'
import {check} from './audit.mjs'
test('disallow lazy and unreferenced optional content',()=>{
  check('circus',[],'WebGLRenderer')
  assert.throws(()=>check('circus',[],'WebGLRenderer',['examples/circus/src/generated/registerProject.js']),/Node test fixture/)
  assert.throws(()=>check('circus',[],'WebGLRenderer navigator.xr'))
  assert.throws(()=>check('circus',[],'missing renderer'))
  assert.throws(()=>check('kungfu',['unused.wav'],''))
  assert.throws(()=>check('office',['rowan.glb','amara.glb'],'WebGLRenderer',['engine/dist/render3d/xr/index.js']))
  assert.throws(()=>check('town',['rowan.glb','amara.glb'],'WebGLRenderer'))
})
