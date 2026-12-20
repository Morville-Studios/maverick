import test from 'node:test'
import assert from 'node:assert/strict'
import {check} from './audit.mjs'
test('disallow lazy and unreferenced optional content',()=>{
  for(const marker of ['navigator.xr','WebGLRenderer','GLTFLoader'])assert.throws(()=>check('circus',[],marker))
  assert.throws(()=>check('kungfu',['unused.wav'],''))
  assert.throws(()=>check('office',['rowan.glb','amara.glb'],'WebGLRenderer',['three/src/renderers/webxr/m.js']))
  assert.throws(()=>check('town',['rowan.glb','amara.glb'],'WebGLRenderer'))
})
