import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Quaternion, Vector3, Euler } from 'three'
import { Cast } from '../dist/actors.js'
import { bindLoadedMotion3D, bindLocomotion3D, plantFoot3D } from '../dist/pose.js'
import { encodeGLB, testGLB } from './glb-fixture.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<=1e-6,`${a} != ${b}`)
function animated(){
  const source=testGLB(1,1),n=new DataView(source).getUint32(12,true)
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(source,20,n)))
  const bytes=new Uint8Array(192)
  bytes.set(new Uint8Array(source,28+n))
  new Float32Array(bytes.buffer,136).set([0,0,0,1, 0,0,1,0, 0,0,0, 2,0,0])
  doc.buffers[0].byteLength=bytes.length
  doc.bufferViews.push({buffer:0,byteOffset:136,byteLength:32},{buffer:0,byteOffset:168,byteLength:24})
  doc.accessors.push({componentType:5126,type:'VEC4',count:2,bufferView:5},
    {componentType:5126,type:'VEC3',count:2,bufferView:6})
  const travel={sampler:1,target:{node:1,path:'translation'}}
  doc.animations[0].samplers.push({input:3,output:6})
  doc.animations[0].channels.push(travel)
  doc.animations.push({name:'turn',samplers:[{input:3,output:5},{input:3,output:6}],
    channels:[{sampler:0,target:{node:2,path:'rotation'}},travel]})
  return encodeGLB(doc,bytes)
}

test('independent GLB layers retain base tracks, roots and prop pivots on fractional and reverse seeks',async t=>{
  const cast=new Cast(new Scene(),false)
  t.after(()=>cast.reset(true))
  await cast.load('shape',animated())
  await cast.load('rigid',testGLB())
  const prop={id:'tool',asset:'rigid',position:[1,0,0],attachedTo:{actor:'A',joint:'fin'}}
  const layer={clip:'turn',seconds:.5,mask:{fin:1}}
  for(const [base,accent] of [[0,0],[.375,.5],[.8,.25],[.375,.5],[.2,.125],[.1,.875]]){
    const actor={id:'A',asset:'shape',motion:{clip:'walk',seconds:base},bakedJoints:['pod']}
    const ref={id:'B',asset:'shape',motion:{clip:'turn',seconds:accent}}
    cast.sync([{...actor,clipLayers:[{...layer,seconds:accent}]},prop,ref,{...actor,id:'C'}])
    const result=cast.current('A').readPose(),walk=cast.current('C').readPose()
    const turn=cast.current('B').readPose()
    assert.deepEqual(result.worldMatrices.slice(16),walk.worldMatrices.slice(16))
    assert.deepEqual(result.translations,walk.translations)
    result.rotations.slice(0,4).forEach((v,i)=>near(v,turn.rotations[i]))
    near(result.rotations[2],Math.sin(accent*Math.PI/2))
    const point=cast.current('tool').readGeometry(0).positions
    near(point[0],2*base+Math.cos(accent*Math.PI))
    near(point[1],1+base+Math.sin(accent*Math.PI))
  }
  const actor={id:'A',asset:'shape',motion:{clip:'walk',seconds:.3}}
  cast.sync([{...actor,clipLayers:[{...layer,weight:.5}]}])
  near(cast.current('A').readPose().rotations[2],Math.sin(Math.PI/8))
  for(const invalid of [{clipLayers:[{...layer,clip:'no'}]},{clipLayers:[{...layer,mask:{unknown:1}}]},
    {clipLayers:[{...layer,mask:{pod:1}}]},{clipLayers:[layer],bakedJoints:['fin']},
    {clipLayers:[layer,layer]},{clipLayers:[layer],jointOffsets:{fin:[1,0,0]}}]){
    assert.throws(()=>cast.sync([{...actor,...invalid}]),/clip layer|mask|owner/)
    near(cast.current('A').readPose().rotations[2],Math.sin(Math.PI/8))
  }
  cast.sync([actor])
  near(cast.current('A').readPose().rotations[2],0)
  cast.sync([{...actor,motion:{clip:'turn',seconds:.3},clipLayers:[{clip:'walk',seconds:.6,mask:{fin:1}}]}])
  near(cast.current('A').readPose().translations[1],1.6)
  near(cast.current('A').readPose().rotations[2],Math.sin(.3*Math.PI/2))
})

test('loaded root travel is removed once and fixed-step events do not replay on presentation',async t=>{
  const cast=new Cast(new Scene(),false)
  t.after(()=>cast.reset(true))
  const asset=await cast.load('shape',animated())
  const clip=bindLoadedMotion3D(asset,{clip:'walk',root:'pod',events:[{time:.25,name:'step'}]})
  const cursor=clip.cursor()
  const {delta,events}=cursor.advance(1.5)
  assert.deepEqual(delta,[3,0,0])
  assert.deepEqual(events,[{name:'step',seconds:.25},{name:'step',seconds:1.25}])
  for(let i=0;i<3;i++){
    cast.sync([{id:'A',asset:'shape',position:delta,...clip.sample(1.5)}])
    near(cast.current('A').readPose().worldMatrices[28],3)
  }
  assert.deepEqual(cursor.advance(1.5),{delta:[0,0,0],events:[]})
  cursor.seek(.125)
  assert.deepEqual(cursor.advance(.25).delta,[.25,0,0])
  assert.throws(()=>bindLoadedMotion3D(asset,{clip:'walk',root:'fin'}),/root translation/)
  cast.unload('shape')
  assert.throws(()=>bindLoadedMotion3D(asset,{clip:'walk'}),/Missing loaded clip/)
})

test('cardinal gaits share a phase across direction and speed, including crossfade to idle',()=>{
  const names=['idle','front','side','reverse','left','run']
  const clips=names.map((name,index)=>({name,duration:index+1}))
  const walk={speed:1,forward:'front',right:'side',back:'reverse',left:'left'}
  const gait=bindLocomotion3D({clips},'idle',[walk,{...walk,speed:3,forward:'run'}])
  for(const [x,z,name] of [[0,0,'idle'],[1,0,'side'],[-1,0,'left'],[0,-1,'reverse'],[0,4,'run']])
    assert.equal(gait.sample(x,z,0).motions[0].clip,name)
  const sample=gait.sample(Math.SQRT2,Math.SQRT2,2.25)
  assert.deepEqual(sample.motions.map(m=>m.clip),['front','side','run'])
  sample.motions.forEach((m,i)=>{
    near(m.weight,[.25,.5,.25][i])
    near(m.seconds,clips.find(c=>c.name===m.clip).duration*.25)
  })
  near(gait.sample(0,.3,0).motions[0].weight,.7)
  assert.throws(()=>gait.sample(NaN,0,0))
  assert.throws(()=>bindLocomotion3D({clips},'idle',[walk,walk]))
})

test('terrain contact plants a two-link leg and aligns its sole without changing the input pose',()=>{
  const joints=['hip','knee','ankle'],worldMatrices=new Float32Array(48)
  joints.forEach((_,i)=>{worldMatrices[i*16+13]=2-i})
  const worldRotations=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,1])
  const pose={joints,worldMatrices,worldRotations}
  const data={hip:'hip',knee:'knee',ankle:'ankle',pole:[0,1,1],normal:[0,1,1],contact:[0,.4,0]}
  const planted=plantFoot3D(pose,data)
  near(planted.error,0)
  const q=new Quaternion(),end=new Vector3(0,2,0)
  for(const j of joints){
    q.multiply(new Quaternion().setFromEuler(new Euler(...planted.jointOffsets[j])))
    if(j!=='ankle')end.add(new Vector3(0,-1,0).applyQuaternion(q))
  }
  near(end.distanceTo(new Vector3(0,.4,0)),0)
  near(new Vector3(0,1,0).applyQuaternion(q).angleTo(new Vector3(0,1,1)),0)
  assert.deepEqual(plantFoot3D(pose,{...data,weight:0}).jointOffsets,{})
  assert.equal(worldMatrices[45],0)
  assert.throws(()=>plantFoot3D(pose,{...data,ankle:'missing'}),/chain/)
})
