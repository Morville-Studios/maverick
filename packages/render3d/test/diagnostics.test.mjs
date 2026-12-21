import test from 'node:test'
import assert from 'node:assert/strict'
import {FrameProfiler3D} from '@maverick/renderer-internal/production'
import {surfaces,worlds} from '../dist/passes.js'

function fixture(){
  const view={status:'ready'},canvas=new EventTarget(),leases=new Set()
  let supported=true,current=null,deleted=0
  const timer={TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2}
  const gl={
    getExtension:name=>supported&&name.startsWith('EXT_disjoint')?timer:null,
    createQuery:()=>({}),getQuery:()=>current,
    beginQuery(_,query){current=query},endQuery(){current=null},deleteQuery(){deleted++},
    getParameter:()=>gl.disjoint, getQueryParameter:(_,param)=>param===3?gl.ready:2500000,
    QUERY_RESULT_AVAILABLE:3,ready:false,disjoint:false
  }
  const info={render:{frame:0,calls:2,triangles:12},autoReset:true,reset(){}}
  const scene={overrideMaterial:null}
  surfaces.set(view,{domElement:canvas,getContext:()=>gl,info,capabilities:{}})
  worlds.set(view,{scene,leases})
  const meter=new FrameProfiler3D(view,2)
  const draw=()=>{info.render.frame++;return {status:'ready'}}
  return {meter,gl,canvas,info,draw,view,scene,leases,get deleted(){return deleted},
    disable:()=>{supported=false}}
}

test('GPU readback is deferred, disjoint results are rejected and history is bounded',()=>{
  const f=fixture(),{meter,gl,draw}=f
  meter.time('fit',()=>{})
  meter.measure(1,draw,2)
  const {samples,stale}=meter.report()
  assert.equal(stale,1)
  assert.ok(samples[0].stages.fit>=0)
  assert.equal(samples[0].gpuMs,null)
  gl.ready=true
  assert.equal(meter.report().samples[0].gpuMs,2.5)
  meter.measure(2,draw)
  gl.disjoint=true
  assert.equal(meter.report().samples[1].gpuMs,null)
  meter.measure(3,draw)
  assert.equal(meter.report().stale,0)
  assert.equal(f.deleted,3)
  assert.equal(f.info.autoReset,true)
})

test('failed and nested frames release timers, scene overrides and viewport leases',()=>{
  const f=fixture(),{meter,draw,canvas,view}=f
  assert.throws(()=>meter.measure(1,()=>meter.measure(2,draw)),/unavailable/)
  assert.equal(f.deleted,1)
  assert.equal(f.info.autoReset,true)
  view.render=()=>{throw Error('bad frame')}
  assert.throws(()=>meter.overdraw({}),/bad frame/)
  assert.equal(f.scene.overrideMaterial,null)
  meter.measure(1,draw)
  canvas.dispatchEvent(new Event('webglcontextlost'))
  f.disable()
  canvas.dispatchEvent(new Event('webglcontextrestored'))
  assert.equal(meter.capabilities.gpuTimer,false)
  meter.measure(2,draw)
  assert.equal(meter.report().samples[1].gpuMs,null)
  meter.dispose()
  assert.equal(f.leases.size,0)
  assert.throws(()=>meter.measure(3,draw))
})
