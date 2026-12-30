import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import os from 'node:os'
if(process.argv.length<4)throw Error('Supply the baseline and candidate consumer directories')
console.log(process.version,os.cpus()[0].model)
for(const dir of process.argv.slice(2)){
  const req=createRequire(resolve(dir,'package.json'))
  const root=resolve(dir,'node_modules/@morvillestudios/maverick')
  const version=JSON.parse(readFileSync(root+'/package.json')).version
  const {bindPose3D,bindPoseBlend3D}=await import(pathToFileURL(req.resolve('@morvillestudios/maverick/pose')))
  const {AnimationGraph3D,nearestAnimatedContact3D,sweepAnimatedContact3D,sweepAnimatedSurfaces3D,bindSurfacePatch3D}=await import(pathToFileURL(req.resolve('@morvillestudios/maverick/production')))
  const s=Math.SQRT1_2
  const clip=flip=>bindPose3D({duration:3,linear:true,loop:false,tracks:{a:[0,1,2,3].map(time=>({time,rot:[Math.sin(time*Math.PI/4),0,0,Math.cos(time*Math.PI/4)].map(v=>flip&&time%2?-v:v)}))}},{joints:{a:{target:'b',basis:[0,0,s,s]}}})
  const a=clip(false),b=clip(true)
  let error=0,count=0
  for(const fps of [24,30,60])for(const sign of [1,-1])for(let i=0;i<=3*fps;i++){
    const t=sign===1?i/fps:3-i/fps
    const expected=[0,Math.sin(t*Math.PI/4),0,Math.cos(t*Math.PI/4)]
    for(const source of [a,b]){
      const {rotations:q}=source.sampleInto(t)
      const k=expected.reduce((v,w,j)=>v+w*q[j],0)<0?-1:1
      error=Math.max(error,...expected.map((v,j)=>Math.abs(v-k*q[j])))
      count++
    }
  }
  assert(error<2e-6)
  const blend=bindPoseBlend3D(['b'],['b'],['b'],{b:.5}).blendInto(a.sampleInto(0),b.sampleInto(1),.5)
  assert(Math.abs(blend.rotations[1]-Math.sin(Math.PI/16))<1e-6)
  const graph=new AnimationGraph3D({initial:'A',states:Object.fromEntries(['A','B','C'].map(clip=>[clip,{samples:[{clip,at:0}]}]))})
  graph.step(0,0)
  const mid=graph.step(.25,0,{path:['B'],seconds:1})
  assert.deepEqual(graph.step(0,0,{path:['C'],seconds:1}).weights,mid.weights)
  assert.deepEqual(graph.step(0,0).weights,mid.weights)
  const interrupted=Object.fromEntries(graph.step(.5,0).weights)
  assert.deepEqual(interrupted,{A:.375,B:.125,C:.5})
  const face=z=>({positions:[-1,-1,z,1,-1,z,0,1,z]})
  const fixed={id:'torso',actor:'rig',maxSpeed:0,sample:()=>face(0)}
  const probe=(z,r)=>nearestAnimatedContact3D([fixed],[0,0,z],0,r)
  assert.deepEqual(probe(.02,.01).point,[0,0,0])
  const gaps=[probe(.02,.01).gap,probe(-.02,.01).gap,probe(.005,.01).gap]
  assert.deepEqual(gaps,[.01,.01,-.005])
  const cross=sweepAnimatedContact3D([fixed],[0,0,.5],[0,0,-.5],0,1,.01)
  assert(Math.abs(cross.seconds-.49)<1e-6)
  const m={sample:t=>face(.5-t),maxSpeed:1}
  const pair=sweepAnimatedSurfaces3D(m,fixed,0,1)
  assert.equal(pair.status,'possible')
  assert(pair.intervals.some(({start,end})=>start<=.5&&end>=.5))
  assert.deepEqual(sweepAnimatedSurfaces3D(m,fixed,1,0),pair)
  const miss=sweepAnimatedSurfaces3D({sample:t=>face(.001+Math.abs(.5-t)),maxSpeed:1},fixed,0,1)
  assert.equal(miss.status,'separated')
  const cut=sweepAnimatedSurfaces3D(m,fixed,0,1,{cuts:[.5]})
  assert.equal(cut.status,'cut')
  assert.equal(cut.samples,0)
  console.log(JSON.stringify({version,count,error,interrupted,gaps,cross:cross.seconds,pair,miss,cut,patchBinding:!!bindSurfacePatch3D}))
}
