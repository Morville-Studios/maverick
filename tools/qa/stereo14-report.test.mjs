import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewStereoSeries} from './stereo14-report.mjs'

function receipt(file){
  const panels=['L','R'].flatMap(eye=>['right','left','up','down','front'].map(face=>eye+'/'+face))
  const expected=panels.map((_,i)=>i)
  const control={timings:panels.map(panel=>({panel})),hashes:expected,state:7}
  const trials=[false,true].map(grouped=>({
    grouped,measured:60000,rows:Array.from({length:100},()=>({
      ms:600,setupMs:10,setup:Array(10).fill(1),submit:Array(10).fill(2),draws:30,calls:Array(10).fill(3),
      wall:Array(10).fill(60),gpu:Array(10).fill(10),totalGpuMs:100,bytes:1920*1920*40
    }))
  }))
  return {size:1920,precise:true,buffered:true,diagnostic:false,adapter:'test device',
    restored:2,cycles:Array(10).fill({programs:1,textures:2,geometries:3}),
    edges:Array(16).fill({mean:0,above12:0}),expected,
    motion:[0,1,2,3,4822].map(frame=>({frame,seconds:frame/24,hashes:expected.map(x=>x+frame)})),
    control,shared:control,independent:control,trials:file.includes('reverse')?trials.reverse():trials}
}

test('alternating stereo orders retain shifted per-view costs and failed launches',()=>{
  const rows=reviewStereoSeries(file=>{
    if(file.startsWith('1'))throw Error('interrupted')
    const run=receipt(file)
    if(file.startsWith('2'))for(const row of run.trials[0].rows){
      row.wall[0]-=1
      row.wall[9]+=1
    }
    if(file.startsWith('3'))run.trials[1].rows[0].gpu[6]=null
    if(file.startsWith('4'))run.expected[0]=73
    return run
  })
  assert.equal(rows.length,5)
  assert.equal(rows[0].error,'interrupted')
  assert.deepEqual(rows[1].slowerFaces,['R/front'])
  assert.match(rows[2].error,/missing face/)
  assert.match(rows[3].error,/across launches/)
  assert.deepEqual(rows[4].slowerFaces,[])
})

test('compares even consistent changes against an independent capture',()=>{
  const rows=reviewStereoSeries(file=>{
    const run=receipt(file)
    if(file.startsWith('1'))run.control.state++
    if(file.startsWith('2'))run.motion[3].seconds+=.01
    if(file.startsWith('3'))run.trials[0].rows[1].calls[0]++
    if(file.startsWith('4'))run.trials[1].rows[0].setup[1]++
    if(file.startsWith('5'))run.motion[0].hashes[2]++
    return run
  },receipt('baseline'))
  assert.deepEqual(rows.map(row=>row.error?.split('\n')[0]),[
    'different adapter, state or captured images across launches','motion clock',
    'inconsistent draws','inconsistent setup','different adapter, state or captured images across launches'
  ])
})

test('rejects partial series, diagnostics, missing recovery and incorrect order',()=>{
  const rows=reviewStereoSeries(file=>{
    const run=receipt(file)
    if(file.startsWith('1'))run.trials[0].rows.pop()
    if(file.startsWith('2'))run.diagnostic=true
    if(file.startsWith('3'))run.restored=1
    if(file.startsWith('4'))run.trials.reverse()
    if(file.startsWith('5'))run.edges[0].above12=.011
    return run
  })
  assert.ok(rows.every(r=>r.error))
})
