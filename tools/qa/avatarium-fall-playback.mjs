// Run a copy in the root of the disposable Avatarium consumer with Maverick installed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {validatePhysics} from '@morvillestudios/maverick/physics'
import {CharacterPhysics3D} from '@morvillestudios/maverick/production'
import {loadBaseCharacterGLB} from './src/glbBaseLoader.js'
import {falls,fallTrial} from './tests/lib/compare-falls.mjs'

assert.equal(process.versions.node,readFileSync('.node-version','utf8').trim())
const archive=process.argv[2]
assert.ok(archive,'Pass the exact candidate tgz path')
const integrity='sha512-'+createHash('sha512').update(readFileSync(archive)).digest('base64')
const installed=JSON.parse(readFileSync('node_modules/.package-lock.json','utf8'))
const entry=installed.packages['node_modules/@morvillestudios/maverick']
assert.equal(entry.integrity,integrity,'Installed package differs from candidate')
console.log(process.version,entry.version,integrity)
const master=await loadBaseCharacterGLB()
assert.equal(falls.length,5)
for(const scenario of falls){
  const frames=[]
  let playback,checkedHits=false
  class Recorder extends CharacterPhysics3D {
    constructor(snapshot,...args){
      super(snapshot,...args)
      const d=structuredClone(snapshot.descriptor)
      const profile=d.profiles.find(p=>p.id===snapshot.profile.id)
      for(const channel of profile.channels)channel.authority='baked'
      playback=validatePhysics(d,{
        assetId:d.assetId,bindingId:d.bindingId,dimension:d.dimension,
        anchors:d.shapes.map(s=>({id:s.anchor,kind:'socket'})),
        clips:[],groups:[{id:'body',bit:0}],tier:'gameplay',features:[]
      })
    }
    step(...args){
      const frame=super.step(...args)
      // The fixture restores tick 30 and rechecks tick 31 after the full fall.
      if(frames.length<240){
        assert.equal(frame.tick,frames.length+1)
        frames.push(frame)
      }else assert.deepEqual(frame,frames[30])
      if(frame.tick===30){
        const saved=this.checkpoint()
        const replay=()=>{
          for(const id of ['spine_upper','hand_l']){
            const body=()=>this.checkpoint().state.find(s=>s.id===id)
            const before=body()
            const [x,y,z]=frame.shapes.find(s=>s.id===id).position
            this.applyImpulse(id,[0,0,-.5],{point:[x+.02,y,z]})
            assert.notDeepEqual(body().angular,before.angular)
            assert.ok(body().velocity[2]<before.velocity[2])
          }
          return Array.from({length:10},()=>super.step(...args))
        }
        const first=replay()
        this.restore(saved,args[0])
        assert.deepEqual(replay(),first)
        this.restore(saved,args[0])
        checkedHits=true
      }
      return frame
    }
  }
  const result=fallTrial(master,scenario,'impact',240,Recorder,true)
  assert.ok(result.finalPelvis<.45&&result.maxGap<.045)
  assert.equal(frames.length,240)
  assert.ok(checkedHits)
  const inputs=JSON.parse(JSON.stringify(frames.map(({root,shapes})=>({
    root,anchors:Object.fromEntries(shapes.map(s=>{
      assert.ok(s.liveAnchor)
      return [s.anchor,s.liveAnchor]
    }))
  }))))
  const actor=new CharacterPhysics3D(playback,inputs[0])
  let peak=0,count=0
  function compare(actual,index){
    const expected=frames[index].shapes
    assert.equal(expected.length,16)
    assert.equal(actual.shapes.length,expected.length)
    for(const [i,s] of actual.shapes.entries()){
      const e=expected[i]
      assert.equal(s.id,e.id)
      assert.equal(s.authority,'baked')
      const delta=(a,b,sign=1)=>Math.hypot(...a.map((v,j)=>v-sign*b[j]))
      peak=Math.max(peak,delta(s.position,e.position),
        Math.min(delta(s.rotation,e.rotation),delta(s.rotation,e.rotation,-1)))
      assert.ok(peak<1e-9,scenario.clip+' tick '+(index+1)+' '+s.id+' error '+peak)
      count++
    }
  }
  try{
    inputs.forEach((input,i)=>compare(actor.step(input),i))
    const end=actor.checkpoint()
    for(let i=inputs.length-1;i>=0;i--)compare(actor.preview(inputs[i]),i)
    assert.deepEqual(actor.checkpoint(),end)
    console.log(scenario.spin?'spin':scenario.clip,{count,peak,pelvis:result.finalPelvis,gap:result.maxGap})
  }finally{actor.dispose()}
}
