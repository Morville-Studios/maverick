// Optional SLW-04/05 receipt replay. Pass the read-only Production/Native directory.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {Scene} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Cast} from '../dist/actors.js'
import {evaluatePose3D} from '../dist/pose-evaluation.js'
import {measureSupport3D} from '../dist/motion14/index.js'
function receipt(file,digest){
  const raw=readFileSync(join(process.argv[2],file))
  assert.equal(createHash('sha256').update(raw).digest('hex'),digest,file)
  return JSON.parse(raw)
}
const surface='ac74d70b50ad0f63636ebbcbcac5ff119200c59c38312533d0fcc9c74c8a2955'
const trace=receipt('QA040/surface.json',surface)
assert.deepEqual(trace.slice(0,65).map(r=>r.frame),Array.from({length:65},(_,i)=>i/2))
const {report}=receipt('QA040/path-trial.json','7144aa97751e079c3b6d5a6d895151353480973e3f0b00cfb6d9dec9bce6bd47')
assert.equal(report.length,4)
for(const {actor,k,start,end,original} of report){
  const point=t=>trace[Math.round(t*48)][actor].support[k]
  const {x,y,z,v}=point(start/24)
  const support={id:v,start:start/24,end:end/24,anchor:[x,y,z],normal:[0,1,0],
    maxSlip:.00001,maxClearance:.0001}
  const times=trace.slice(0,65).map(s=>s.frame/24)
  const [sample]=measureSupport3D([support],times,t=>{
    const p=point(t)
    assert.equal(p.v,v)
    return [p.x,p.y,p.z]
  }).reports
  assert.ok(Math.abs(sample.peakSlip*1000-original.drift)<1e-6)
  const middle=(start+end)/48
  const shifted=measureSupport3D([support],times,t=>[x+(t===middle ? .025 : 0),point(t).y,z])
  assert.equal(shifted.reports[0].firstViolation,middle)
  console.log('SLW-04 proxy mm',actor,k,sample.peakSlip*1000,sample.minClearance*1000,sample.maxClearance*1000)
}
for(const version of ['121','130']){
  receipt('VR130/'+version+'/surface.json',surface)
  const {counts,stats}=receipt('VR130/'+version+'/overlaps.json','da6bc0cc71e7f5b6d61d9c2c35c133e40574a45dd312e12075169aac67687093')
  for(const [actor,total] of Object.entries(counts)){
    const keys=Object.keys(stats).filter(k=>k.startsWith(actor+'|'))
    const frames=channels=>new Set(keys.filter(k=>channels.some(c=>k.includes('|'+c+'|'))).flatMap(k=>stats[k].frames))
    const head=frames(['head.quaternion'])
    assert.equal(head.size,total)
    const hands=frames(['hand_l.quaternion','hand_r.quaternion'])
    const action=keys.filter(k=>k.endsWith('|stride|jab'))
    for(const key of action)assert.deepEqual(stats[key].frames,Array.from({length:10},(_,i)=>638+i))
    console.log('SLW-05 recorded overlaps',version,actor,{total,head:head.size,hands:hands.size,action:action.length})
  }
}

// CPU pose replay only. Do not load imagery, run a renderer or change GLBs.
// Use an independent masking control rather than reconstructing the film edit.
const models=join(process.argv[2],'../../Reusable/Models')
const files=readdirSync(models).filter(p=>p.endsWith('.glb'))
assert.equal(files.length,4)
const original=GLTFLoader.prototype.parseAsync
try{
  GLTFLoader.prototype.parseAsync=function(...args){
    this.register(()=>({name:'pose-only',loadTexture:()=>Promise.resolve(null)}))
    return original.apply(this,args)
  }
  for(const file of files){
    const raw=readFileSync(join(models,file))
    const hash=createHash('sha256').update(raw).digest('hex')
    assert.ok(file.endsWith(hash+'.glb'))
    const cast=new Cast(new Scene(),false)
    try{
      const info=await cast.load(hash,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
      assert.ok(Math.abs(info.clips.find(c=>c.name==='stride').duration-1.3)<1e-6)
      const sample=a=>{cast.sync([a]);return cast.current(a.id).readPose()}
      const started=performance.now()
      const rig={id:'actor',asset:hash}
      const recorded=[]
      for(const {frame} of trace.slice(0,65)){
        const seconds=frame/24
        const source={...rig,motion:{clip:'stride',seconds}}
        const unmasked=sample(source)
        const result=evaluatePose3D(info,source,sample,{seconds,diagnostics:true,layers:[
          {id:'aim',mode:'additive',weight:.5,offsets:{head:[.1,.05,0],pelvis:[0,.1,0]},mask:{head:1}}
        ]})
        assert.ok(result.diagnostics.overlaps.some(row=>row.channel==='head.quaternion'))
        const {joints,rotations}=result.pose
        let changed=0
        joints.forEach((joint,i)=>{
          const index=i*4
          if(rotations.slice(index,index+4).some((v,j)=>v!==unmasked.rotations[index+j])){
            assert.equal(joint,'head')
            changed++
          }
        })
        assert.equal(changed,1)
        recorded.push([result.actor,result.pose.palette])
      }
      for(const [input,palette] of recorded.reverse())assert.deepEqual(sample(input).palette,palette)
      console.log('CPU stride and masked offset',hash,recorded.length,performance.now()-started,'ms',
        recorded.reduce((n,[,palette])=>n+palette.byteLength,0),'retained palette bytes')
    }finally{cast.reset(true)}
  }
}finally{GLTFLoader.prototype.parseAsync=original}
