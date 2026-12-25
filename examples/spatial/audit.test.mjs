import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {check} from './audit.mjs'
test('disallow lazy and unreferenced optional content',()=>{
  check('circus',[],'WebGLRenderer')
  assert.throws(()=>check('circus',[],'WebGLRenderer',['examples/circus/src/generated/registerProject.js']),/Node test fixture/)
  assert.throws(()=>check('circus',[],'WebGLRenderer navigator.xr'))
  assert.throws(()=>check('circus',[],'missing renderer'))
  assert.throws(()=>check('kungfu',['unused.wav'],''))
  assert.throws(()=>check('office',['rowan.glb','amara.glb'],'WebGLRenderer'))
  assert.throws(()=>check('office',['rowan.glb','amara.glb','celia.glb'],'WebGLRenderer',['engine/dist/render3d/xr/index.js']))
  assert.throws(()=>check('town',['rowan.glb','amara.glb','celia.glb'],'WebGLRenderer'))
})
test('hosted and standalone Celia match the v21 cinematic export',()=>{
  for(const file of ['../../docs/tutorial/models/celia.glb','../mission/public/celia.glb']){
    const bytes=readFileSync(new URL(file,import.meta.url))
    assert.equal(createHash('sha256').update(bytes).digest('hex'),
      '1b5025406521112875666417610d4d9ee315b28a08c56a509e2f1340ad587522',file)
  }
})
