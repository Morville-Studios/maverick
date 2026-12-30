import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Cast} from '../dist/actors.js'
import {facialTrack3D} from '../dist/character-performance.js'
import {fixture} from './render-facial12.mjs'

// Authored contact interval with neighboring key checks. Verify submitted
// geometry at the original timestamps, including rates that miss the peak.
test('R13-10 contact boundaries, masked expression and independent teeth across seeks',async t=>{
  const cast=new Cast(new Scene(),true)
  t.after(()=>cast.reset(true))
  const info=await cast.load('face',Uint8Array.from(Buffer.from(fixture().glb,'base64')).buffer)
  const mesh=(target,ordinal=0,gain=1)=>({mesh:ordinal,target,gain})
  const jaw=facialTrack3D(info,[{name:'jaw',keys:[{seconds:0,weight:0},
    {seconds:.05,weight:.5},{seconds:.1,weight:0}],
    meshMorphs:[mesh('jawOpen'),mesh('jawOpen',1,.33),mesh('jawOpen',2,.5)]}])
  const lips=facialTrack3D(info,[{name:'closure',keys:[
    {seconds:.033,weight:0},{seconds:.036,weight:1},{seconds:.048,weight:1},{seconds:.052,weight:0}
  ],meshMorphs:[mesh('seal')]}])
  const grin=facialTrack3D(info,[{name:'cheeks',keys:[{seconds:0,weight:.25},{seconds:.1,weight:.25}],
    meshMorphs:[mesh('smile'),mesh('smile',1),mesh('smile',2)]}],
    {layer:'expression',relative:true,meshMask:[mesh('smile')]})
  const eyes=facialTrack3D(info,[{name:'blink',keys:[{seconds:0,weight:1},{seconds:.1,weight:0}],
    meshMorphs:[mesh('blink')]}],{layer:'eyes'})
  const keys=[0,.033,.036,.048,.05,.052,.1]
  let samples=0,contacts=0,peak=0
  for(const hz of [24,30,60,120]){
    const grid=Array.from({length:Math.floor(.1*hz)+1},(_,i)=>i/hz)
    const points=[...new Set([...grid,...keys.flatMap(v=>[v-.0001,v,v+.0001])])]
      .filter(s=>s>=0&&s<=.1).sort((a,b)=>a-b)
    const shuffled=points.filter((_,i)=>i%2).concat(points.filter((_,i)=>!(i%2)))
    for(const s of [...points,...points.slice().reverse(),...shuffled]){
      const actor=[jaw,lips,grin,eyes].reduce((a,play)=>play(a,s),{id:'lead',asset:'face',inspectMorphs:true})
      cast.sync([actor])
      const live=cast.current('lead'),rows=live.readMorphs()
      const closure=Math.max(0,Math.min(1,(s-.033)/.003,(.052-s)/.004))
      for(let m=0;m<3;m++){
        const geometry=live.readGeometry(m)
        const open=(.5-Math.abs(s-.05)*10)*[1,.33,.5][m]
        const weights=[open,0,0,m?0:.25,m?0:closure,m?0:1-10*s]
        for(const [index,value] of weights.entries()){
          const row=rows.find(r=>r.mesh===m&&r.index===index)
          assert.equal(row.conflict,false)
          peak=Math.max(peak,Math.abs(geometry.weights[index]-value),Math.abs(row.final-value))
        }
        const z=weights.reduce((sum,v,i)=>sum+v*(i+1)/32,0)
        peak=Math.max(peak,Math.abs(geometry.positions[8]-z))
        if(!m){
          assert.equal(geometry.weights[4]===1,s>=.036&&s<=.048)
          if(geometry.weights[4]===1)contacts++
        }
        samples++
      }
    }
  }
  assert.ok(contacts>0&&peak<=1e-6)
  t.diagnostic(JSON.stringify({samples,contacts,peak}))
})

test('independent upper and lower dental tracks survive pause, retiming and reverse playback',async t=>{
  const cast=new Cast(new Scene(),true)
  t.after(()=>cast.reset(true))
  const info=await cast.load('split',Uint8Array.from(Buffer.from(fixture(false,true).glb,'base64')).buffer)
  const gains=[1,.05,.7,.38]
  assert.equal(info.meshes.length,gains.length)
  const play=facialTrack3D(info,[{name:'opening',keys:[
    {seconds:0,weight:0,ease:'smooth'},{seconds:.4,weight:1,ease:'hold'},
    {seconds:.6,weight:1},{seconds:.8,weight:0}
  ],meshMorphs:gains.map((gain,mesh)=>({mesh,target:'jawOpen',gain}))}])
  for(const hz of [24,30,60]){
    const grid=Array.from({length:hz+1},(_,i)=>i/hz)
    for(const s of [...grid,.2,.2,.4,.6,.8,...grid.reverse(),...grid.map(x=>x/2)]){
      const u=s/.4
      const weight=s<.4?u*u*(3-2*u):s<=.6?1:Math.max(0,(.8-s)/.2)
      cast.sync([play({id:'lead',asset:'split',inspectMorphs:true},s)])
      const live=cast.current('lead')
      for(const [mesh,gain] of gains.entries()){
        const row=live.readMorphs().find(r=>r.mesh===mesh&&r.target==='jawOpen')
        assert.equal(row.conflict,false)
        assert.ok(Math.abs(row.final-weight*gain)<1e-6)
        assert.ok(Math.abs(live.readGeometry(mesh).weights[0]-weight*gain)<1e-6)
      }
    }
  }
})
