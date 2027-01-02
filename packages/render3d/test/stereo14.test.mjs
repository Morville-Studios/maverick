import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera, Vector3} from 'three'
import {projection} from '../dist/cinematic/optics.js'
import {captureRange} from '../dist/cinematic/capture.js'
import {stereoViews3D, captureStereo3D} from '../dist/stereo14/index.js'
import {groupRead} from '../dist/stereo14/readback.js'

const rig = {position:[3,1.65,7], yaw:.41, separation:.064}
const request = {frame:4822, rate:24, rig}
const equal = (a,b) => assert.ok(Math.abs(a-b)<1e-9, a+' vs '+b)

test('fixed and moving seats, two independent eye origins, parallel axes and 3840 × 1920 reference',()=>{
  for(const yaw of [0,.41,-1.22])for(const separation of [0,.064,.082]){
    const {panels}=stereoViews3D({...rig,position:[3+yaw,1.65,7],yaw,separation})
    assert.equal(panels.length,10)
    const from=p=>new Vector3().fromArray(p)
    for(let i=0;i<5;i++){
      const l=panels[i],r=panels[i+5]
      assert.deepEqual(l.position,panels[0].position)
      assert.deepEqual(r.position,panels[5].position)
      equal(from(l.position).distanceTo(from(r.position)),separation)
      equal(from(r.position).sub(from(l.position)).dot(new Vector3(Math.cos(yaw),0,Math.sin(yaw))),separation)
      equal(from(l.target).distanceTo(from(r.target)),separation)
      equal(l.fov,Math.PI/2)
    }
    const cam=new PerspectiveCamera()
    const [x,y,z]=panels[4].position
    const landmark=new Vector3(x+2*Math.sin(yaw),y,z-2*Math.cos(yaw))
    for(const p of [panels[4],panels[9]]){
      projection(cam,p,1920,1920)
      cam.updateMatrixWorld()
      const pixel=landmark.clone().project(cam)
      equal(960*(1+pixel.x),960-(p.eye==='R'?480*separation:0))
      equal(pixel.y,0)
    }
  }
})

test('all eight touching pairs per eye project to the same rays within one delivery pixel',()=>{
  const size=1920
  const {panels}=stereoViews3D({...rig,overlapSize:size})
  const rays=new Map()
  for(const p of panels){
    const camera=new PerspectiveCamera()
    projection(camera,p,size,size)
    camera.updateMatrixWorld()
    rays.set(p.id,(x,y)=>new Vector3(x,y,0).unproject(camera).sub(camera.position).normalize())
  }
  const radius=1-1/size
  for(const eye of ['L/','R/']){
    const [r,l,u,d,f]=['right','left','up','down','front'].map(name=>rays.get(eye+name))
    for(let i=0;i<size;i++){
      const t=(2*i+1)/size-1
      for(const [a,b] of [[f(radius,t),r(-radius,t)],[f(-radius,t),l(radius,t)],
        [f(t,radius),u(t,-radius)],[f(t,-radius),d(t,radius)],
        [r(t,radius),u(radius,t)],[r(t,-radius),d(radius,-t)],
        [l(t,radius),u(-radius,-t)],[l(t,-radius),d(-radius,t)]]){
        assert.ok(a.angleTo(b)*size<1)
      }
    }
  }
})

function bank(fault) {
  let last
  return {evaluations:0,order:[],
    resetHistory(){last=undefined},
    capture(scene,[panel]){
      if(last!==scene){this.evaluations++;last=scene}
      this.order.push(panel.id)
      fault?.(this.order.length)
      return {width:2,height:2,rgba:Uint8Array.of(...Array(16).fill(scene.seed))}
    }}
}

test('buffered groups reuse one transfer, complete each face and unwind every failure',()=>{
  const precise={...request,readback:'buffered',rig:{...rig,panel:{settings:{float32Blend:true}}}}
  assert.throws(()=>captureStereo3D(bank(),{...request,readback:'buffered'},()=>({})),RangeError)
  assert.throws(()=>captureStereo3D(bank(),precise,()=>({})),/Incomplete stereo/)
  for(const fault of ['none','allocate','read','copy','resize','cancel']){
    const buffers=new Set(),previous={},cancel=new AbortController()
    let bound=previous,submitted=0,peak=0
    const gl={
      PIXEL_PACK_BUFFER:1,PIXEL_PACK_BUFFER_BINDING:2,NO_ERROR:0,
      drawingBufferWidth:1,drawingBufferHeight:2,
      getParameter(key){assert.equal(key,2);return bound},
      getError(){return 0},isContextLost(){return false},
      createBuffer(){
        if(fault==='allocate')return null
        const buffer={}
        buffers.add(buffer)
        peak=Math.max(peak,buffers.size)
        return buffer
      },
      deleteBuffer(buffer){assert.ok(buffers.delete(buffer))},
      bindBuffer(key,b){assert.equal(key,1);bound=b},
      bufferData(key,n){assert.equal(n,8)},
      readPixels(x,y,w,h,format,type,offset){
        assert.equal(offset,0)
        if(fault==='read')throw Error('read failed')
        if(fault==='cancel')cancel.abort()
        bound.value=++submitted
      },
      getBufferSubData(key,start,dst){
        if(fault==='copy')throw Error('copy failed')
        dst.set([bound.value,0,0,255,0,0,0,255])
      }
    }
    const camera=bank()
    camera.capture=(_frame,_panel,_pass,options)=>{
      assert.equal(bound,previous)
      camera.evaluations=1
      if(fault==='resize'&&submitted)gl.drawingBufferWidth++
      const rgba=new Uint8Array(8)
      options[groupRead].read(gl,rgba)
      assert.equal(rgba[4],submitted)
      return {width:1,height:2,rgba,pass:'beauty'}
    }
    const run=()=>captureStereo3D(camera,{...precise,signal:cancel.signal,
      rig:{...precise.rig,projection:'parallel',fov:1}},()=>({}))
    if(fault==='none'){
      const {views}=run()
      assert.equal(peak,1)
      assert.deepEqual(views.map(v=>[...v.image.rgba]),[1,2].map(i=>[0,0,0,255,i,0,0,255]))
    }else assert.throws(run,/failed|interrupted|aborted/i)
    assert.equal(bound,previous)
    assert.equal(buffers.size,0)
  }
})

test('one absolute sample per frame, canonical identity in reverse order and after cuts',()=>{
  const camera=bank(),ids=stereoViews3D(rig).panels.map(p=>p.id)
  let samples=0
  for(const frame of [4822,0,42,41,42]){
    const result=captureStereo3D(camera,{...request,frame,order:ids.toReversed()},(seconds,index)=>{
      samples++
      assert.equal(index,frame)
      equal(seconds,frame/24)
      return {seed:frame&255}
    })
    assert.deepEqual(camera.order.slice(-10),ids.toReversed())
    assert.deepEqual(result.views.map(v=>v.panel.id),ids)
    assert.equal(result.bytes,160)
    assert.equal(result.evaluations,1)
    assert.ok(result.views.every(v=>v.seconds===frame/24&&v.frame===frame&&v.image.rgba[0]===(frame&255)))
  }
  assert.equal(samples,5)
  assert.equal(camera.evaluations,5)
})

test('failed groups discard all images, including final-face cancellation, and retry exactly once',()=>{
  for(const n of [3,6,10]){
    const signal=new AbortController()
    const camera=bank(i=>{if(i===n)signal.abort()})
    const scene={seed:7}
    const sample=()=>scene
    const actual=[]
    assert.throws(()=>actual.push(captureStereo3D(camera,{...request,signal:signal.signal},sample)),{name:'AbortError'})
    assert.deepEqual(actual,[])
    actual.push(captureStereo3D(camera,request,sample))
    assert.deepEqual(actual,[captureStereo3D(bank(),request,sample)])
    assert.equal(camera.evaluations,2)
  }
})

test('two rectilinear eyes preserve fractional frame rates and optional effects',()=>{
  const parallel={...rig,projection:'parallel',fov:.95,panel:{settings:{grain:.05}}}
  for(const rate of [23.976,{numerator:24000,denominator:1001}]){
    const group=captureStereo3D(bank(),{...request,rig:parallel,rate},()=>({seed:4}))
    equal(group.seconds,4822/(typeof rate==='number'?rate:24000/1001))
    assert.equal(group.views.length,2)
    assert.ok(group.views.every(v=>v.panel.settings.grain===.05&&v.panel.fov===.95))
    assert.deepEqual(group.omitted,[])
  }
})

test('range checkpoint retries the first unacknowledged group through the final index',async()=>{
  const received=[]
  const camera=bank(i=>{if(i===16||i===29)throw Error('lost')})
  const capture=()=>captureRange({
    start:received.length,end:4823,rate:24,
    sample:index=>index,
    render:frame=>captureStereo3D(camera,{...request,frame},()=>({seed:frame&255})),
    write({index,seconds,images:{beauty}}){
      assert.equal(index,received.length)
      assert.equal(beauty.frame,index)
      assert.equal(beauty.seconds,seconds)
      assert.equal(beauty.views.length,10)
      assert.ok(beauty.views.every(v=>v.image.rgba[0]===(index&255)))
      received.push(index)
    }
  })
  await assert.rejects(capture(),/lost/)
  assert.deepEqual(received,[0])
  await assert.rejects(capture(),/lost/)
  assert.deepEqual(received,[0,1])
  assert.deepEqual(await capture(),{next:4823,complete:true})
  assert.equal(received.at(-1),4822)
})

test('incompatible effects require explicit fallback and inputs stay unchanged',()=>{
  const panel={settings:{bloom:.2,grain:.1,exposure:1,fog:.04},look:'cel'}
  assert.throws(()=>stereoViews3D({...rig,panel}),/bloom/)
  const result=stereoViews3D({...rig,panel,fallback:'omit'})
  assert.deepEqual(result.omitted,['grain','bloom','cel'])
  assert.deepEqual(result.panels[0].settings,{exposure:1,fog:.04})
  assert.equal(panel.settings.bloom,.2)
  const control=stereoViews3D({...rig,panel,projection:'parallel'})
  assert.equal(control.panels.length,2)
  assert.deepEqual(control.panels[1].settings,panel.settings)
  for(const bad of [{yaw:NaN},{separation:-1},{position:[0]},{overlapSize:1},{fov:.8}]){
    assert.throws(()=>stereoViews3D({...rig,...bad}))
  }
  for(const bad of [{order:['R/up']},{order:Array(10).fill('R/up')},{frame:-1},{rate:0}]){
    assert.throws(()=>captureStereo3D(bank(),{...request,...bad},()=>({})),RangeError)
  }
  assert.throws(()=>captureStereo3D(bank(),request,()=>({screens:[{}]})),/immutable/)
  assert.throws(()=>captureStereo3D(bank(),{...request,rig:{...rig,overlapSize:128}},()=>({})),/size/)
})
