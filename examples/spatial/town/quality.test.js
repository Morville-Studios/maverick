import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4} from 'three'
import {eyes} from './celia.js'

test('wait for both physical viewports on XR startup and re-entry',()=>{
  const rig={matrixWorld:new Matrix4()}
  const view={transform:{matrix:rig.matrixWorld.elements},projectionMatrix:rig.matrixWorld.elements}
  const headset={views:[view,view],eyes:[]}
  const left={width:960,height:1080},right={width:1024,height:1080}
  const ready=[left,right]
  for(const sizes of [[],[left],[{...left,height:0},right],[left,{...right,width:0}],
    ready,[],[{...left,width:0},right],[left,{...right,height:0}],ready]){
    headset.eyes=sizes
    const result=eyes(headset,rig)
    assert.deepEqual(result.map(v=>v.width),sizes===ready?[960,1024]:[])
  }
})
