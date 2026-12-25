import test from 'node:test'
import assert from 'node:assert/strict'
import {PreviewQuality3D} from '../dist/production.js'

test('Auto filters spikes, pauses and jitter, observes cooldown and reports a floor miss',()=>{
  const q=new PreviewQuality3D({mode:'auto',overrides:{scale:.75}})
  const feed=(n,ms,state)=>Array.from({length:n},()=>q.observe(ms,state)).filter(Boolean).length
  assert.equal(feed(1,100),0)
  for(const state of [{hidden:true},{loading:true},{xrDisconnected:true}])assert.equal(feed(100,50,state),0)
  for(let i=0;i<300;i++)assert.equal(q.observe(i%2?16:18),false)
  assert.equal(feed(12,25),1)
  assert.equal(q.settings.level,'balanced')
  assert.equal(feed(79,25),0)
  assert.equal(feed(1,25),1)
  assert.equal(feed(80,25),0)
  assert.equal(q.settings.reason,'floor-miss')
  assert.equal(q.settings.scale,.75)
  assert.equal(feed(89,12),0)
  assert.equal(feed(1,12),1)
  assert.equal(feed(166,12),0)
  assert.equal(feed(1,12),1)
  assert.equal(q.settings.level,'quality')
  assert.equal(q.settings.scale,.75)
  assert.throws(()=>new PreviewQuality3D({mode:'auto',overrides:{scale:0}}))
})
test('optional lamps and effects obey limits without changing required shadows or capture',()=>{
  const panel={position:[0,0,0],lights:[20,30,1].map(x=>({position:[x,0,0],shadows:true,shadowSize:2048})),
    settings:{look:'anime',bloom:1,grain:.3}}
  const original=structuredClone(panel)
  const q=new PreviewQuality3D({mode:'performance'})
  const p=q.panel(panel,[0,2],['grain'])
  assert.equal(p.lights.length,2)
  assert.deepEqual(p.lights.map(l=>l.shadows),[false,true])
  assert.deepEqual(p.lights.map(l=>l.shadowSize),[256,256])
  assert.deepEqual(p.settings,{look:'anime',bloom:1,grain:0})
  assert.deepEqual(panel,original)
  assert.equal(q.refreshReflection(1),false)
  assert.equal(q.refreshReflection(1,true),true)
  for(let i=0;i<600;i++)assert.equal(q.observe(i>300?50:5),false)
})

test('a floor miss clears at the same profile without changing manual overrides',()=>{
  const q=new PreviewQuality3D({mode:'auto',minimum:'quality',targetHz:60,overrides:{scale:.9}})
  for(let i=0;i<12;i++)assert.equal(q.observe(32),false)
  assert.equal(q.settings.reason,'floor-miss')
  for(let i=0;i<85;i++)q.observe(16)
  q.observe(16,{hidden:true})
  for(let i=0;i<89;i++)q.observe(16)
  assert.equal(q.settings.reason,'floor-miss')
  assert.equal(q.observe(16),false)
  assert.equal(q.settings.reason,'recovery')
  assert.equal(q.settings.level,'quality')
  assert.equal(q.settings.scale,.9)
})

test('menu profiles bound startup work and keep the original GLB available',()=>{
  for(const manual of [undefined,'manual'])assert.equal(PreviewQuality3D.fromProfile(manual),undefined)
  for(const [profile,limit] of Object.entries({performance:1,balanced:2,quality:3,auto:3})){
    const q=PreviewQuality3D.fromProfile(profile)
    assert.deepEqual(q.loading,{concurrency:limit})
    assert.equal(q.glbSource('a.glb'),'a.glb')
    assert.equal(q.glbSource('a.glb','a.glb.gz'),limit===3?'a.glb':'a.glb.gz')
  }
  const q=PreviewQuality3D.fromProfile('auto'),boot=q.loading
  for(let i=0;i<12;i++)q.observe(25)
  assert.equal(boot.concurrency,3)
  assert.equal(q.loading.concurrency,2)
  const decoder=globalThis.DecompressionStream
  try{
    globalThis.DecompressionStream=undefined
    assert.equal(q.glbSource('a.glb','a.glb.gz'),'a.glb')
  }finally{globalThis.DecompressionStream=decoder}
})

test('both delivery paths register the same bytes and release the same asset',async()=>{
  const {prepareGLB}=await import('../dist/index.js')
  const {gzipSync}=await import('node:zlib')
  const bytes=Buffer.from('lossless payload')
  const url=b=>'data:application/octet-stream;base64,'+b.toString('base64')
  const ordinary=url(bytes),gzip=url(gzipSync(bytes))
  const released=[]
  const view={
    async loadGLB(id,data){
      assert.equal(id,'actor')
      assert.deepEqual(Buffer.from(data),bytes)
      return {clips:[]}
    },
    unloadGLB(id){released.push(id)}
  }
  for(const mode of ['performance','balanced','quality','auto']){
    const source=PreviewQuality3D.fromProfile(mode).glbSource(ordinary,gzip)
    const lease=await prepareGLB(view,'actor',source)
    lease.release()
  }
  assert.deepEqual(released,Array(4).fill('actor'))
})
