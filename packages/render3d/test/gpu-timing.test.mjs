import assert from 'node:assert/strict'
import test from 'node:test'
import {GpuTiming} from '../dist/gpu-timing.js'

function context(){
  const queries=new Set()
  return {
    active:null,available:false,invalid:false,queries,
    QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,
    getExtension(){return {TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2}},
    getParameter(){const bad=this.invalid;this.invalid=false;return bad},
    getQuery(){return this.active},
    getQueryParameter(query,k){
      assert(queries.has(query))
      return k===3?this.available:2500000
    },
    createQuery(){const q={};queries.add(q);return q},
    deleteQuery(q){assert(queries.delete(q))},
    beginQuery(key,q){assert(!this.active);this.active=q},
    endQuery(){assert(this.active);this.active=null}
  }
}

test('camera and outer frame share a bounded nonblocking timer queue',()=>{
  const gl=context(),outer=new GpuTiming(gl),camera=new GpuTiming(gl)
  const frame=outer.begin()
  assert.equal(camera.begin(),null)
  const sample={gpuMs:null}
  outer.end(frame,sample)
  for(let i=0;i<3;i++)camera.end(camera.begin(),{gpuMs:null})
  assert.equal(gl.queries.size,4)
  assert.equal(outer.begin(),null)
  camera.dispose()
  assert.equal(gl.queries.size,1)
  gl.available=true
  outer.poll()
  assert.equal(sample.gpuMs,2.5)
  assert.equal(gl.queries.size,0)
})

test('one disjoint event invalidates pending results for both profilers',()=>{
  const gl=context(),a=new GpuTiming(gl),b=new GpuTiming(gl)
  const x={gpuMs:null},y={gpuMs:null}
  a.end(a.begin(),x)
  b.end(b.begin(),y)
  gl.invalid=gl.available=true
  a.poll()
  b.poll()
  assert.deepEqual([x.gpuMs,y.gpuMs],[null,null])
  assert.equal(gl.queries.size,0)
  a.lost()
  assert.equal(a.begin(),null)
  a.restore()
  a.end(a.begin()) // draw failed
  assert.equal(gl.queries.size,0)
})
