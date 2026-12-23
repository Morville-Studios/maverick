import assert from 'node:assert/strict'
import test from 'node:test'
import {assetHash, CastLibrary3D, CharacterStream3D, facialTrack3D, alignInteraction3D} from '@maverick/renderer-internal/production'

const clips=[{name:'walk',duration:1},{name:'wave',duration:2}]
const info={id:'body',clips,joints:['jaw','hand'],materials:['cloth'],morphs:['blink','mouth']}
const bytes=new Map()
const build={format:'avatarium.glb-build',formatVersion:1,projectId:'cast',revision:'2026-12',entries:[]}
const tiers=[{lod:'gameplay',from:0},{lod:'crowd',from:12}]
for(const id of ['coat','vest','player2']){
  for(const {lod} of tiers){
    const file=id+'.'+lod+'.glb'
    const data=new TextEncoder().encode(file).buffer
    bytes.set(file,data)
    build.entries.push({id,file,lod,bytes:data.byteLength,sha256:await assetHash(data),clips,rigProfile:'human',rigVersion:1})
  }
}
const manifest={
  version:1,projectId:build.projectId,revision:build.revision,character:'lead',
  rigProfile:'human',rigVersion:1,coverage:['body'],morphs:['mouth'],sockets:{prop:'hand'},
  variants:['coat','vest'].map(member=>({
    member,tiers,materials:['cloth'],layers:[{id:member,layer:1,slot:'top',covers:['body']},
      {id:'bag',layer:0,slot:'accessory',socket:'prop',covers:[]}]
  }))
}
function fixtures(){
  const removed=[]
  const library=new CastLibrary3D({loadGLB:async id=>({...info,id}),unloadGLB:id=>removed.push(id)})
  const read=async file=>bytes.get(file)
  const stream=new CharacterStream3D(library,manifest,build,read,'person')
  return {stream,library,read,removed}
}
const pose=()=>({motion:{clip:'walk',seconds:.42},blend:{clip:'wave',seconds:.22,weight:.3},colors:{cloth:0xabcdef}})
test('two actors can share loaded assets, switch fitted models and drop detail mid-motion independently',async()=>{
  const {stream,library,read,removed}=fixtures()
  const other=new CharacterStream3D(library,manifest,build,read,'extra')
  const fixed=new CharacterStream3D(library,{...manifest,character:'second',fixed:true,
    variants:[{...manifest.variants[0],member:'player2'}]},build,read,'other')
  const a=await stream.switchTo('coat','gameplay',pose)
  const b=await other.switchTo('coat','gameplay',pose)
  const c=await fixed.switchTo('player2','crowd',pose)
  assert.equal(a.asset,b.asset)
  assert.notEqual(c.asset,a.asset)
  await assert.rejects(fixed.switchTo('vest','crowd',pose),/Unavailable/)
  const swapped=await stream.switchTo('vest','gameplay',pose)
  assert.notEqual(a.asset,swapped.asset)
  assert.deepEqual({...a,asset:swapped.asset},swapped)
  assert.equal(stream.detail('vest',12.9,1),'gameplay')
  assert.equal(stream.detail('vest',13,1),'crowd')
  const reduced=await stream.switchTo('vest','crowd',pose)
  assert.equal(stream.detail('vest',11.1,1),'crowd')
  assert.equal(stream.detail('vest',10.9,1),'gameplay')
  assert.deepEqual({...a,asset:reduced.asset},reduced)
  assert.deepEqual(removed,[swapped.asset])
  assert.equal(other.asset.id,a.asset)
  other.dispose();fixed.dispose();stream.dispose();stream.dispose()
  assert.equal(removed.length,4)
  library.dispose()
})
test('reject revisions, fixed wardrobe edits, invalid coverage, socket and incompatible layers before reading',()=>{
  const {library,read}=fixtures()
  for(const change of [
    {version:2},{revision:'other'},{fixed:true},{rigVersion:4},{coverage:['neck']},{sockets:{}},
    {variants:[{...manifest.variants[0],layers:[manifest.variants[0].layers[0],
      {...manifest.variants[0].layers[1],conflicts:['coat']}]}]}
  ])assert.throws(()=>new CharacterStream3D(library,{...manifest,...change},build,read,'test'))
  library.dispose()
})
test('failed candidate, invalid transforms, stale completions and cancellation leave the live character intact',async()=>{
  const {library,read,removed}=fixtures()
  let corrupt=false
  const stream=new CharacterStream3D(library,manifest,build,async file=>corrupt?new ArrayBuffer(1):read(file),'lead')
  const live=await stream.switchTo('coat','gameplay',pose)
  corrupt=true
  await assert.rejects(stream.switchTo('vest','crowd',pose),/hash mismatch/)
  corrupt=false
  await assert.rejects(stream.switchTo('vest','crowd',()=>({position:[0,NaN,0]})),/transform/)
  await assert.rejects(stream.switchTo('vest','crowd',()=>({morphs:{missing:1}})),/morph/)
  const cancel=new AbortController()
  const first=stream.switchTo('vest','crowd',pose)
  const second=stream.switchTo('vest','gameplay',pose,cancel.signal)
  cancel.abort()
  await Promise.all([first,second].map(job=>assert.rejects(job,{name:'AbortError'})))
  assert.equal(stream.asset.id,live.asset)
  assert.ok(!removed.includes(live.asset))
  let clock=1
  const next=stream.switchTo('vest','crowd',()=>({motion:{clip:'wave',seconds:clock}}))
  clock=1.7
  assert.equal((await next).motion.seconds,1.7)
  const pending=stream.switchTo('coat','crowd',pose)
  stream.dispose()
  await assert.rejects(pending,{name:'AbortError'})
  await assert.rejects(stream.switchTo('coat','crowd',pose),/disposed/)
  library.dispose()
})
test('captured blinks and speech layer independently at exact frames, bind before playback and return to neutral',()=>{
  const keys=[{frame:0,weight:0},{frame:12,weight:1},{frame:24,weight:0}]
  const actor={id:'lead',asset:'body',morphs:{mouth:.3},...pose()}
  const sample=facialTrack3D(info,[
    {name:'eyeBlinkLeft',keys:[{frame:10,weight:1}],morphs:{blink:1}},
    {name:'aa',keys,morphs:{mouth:.9},joints:{jaw:[.4,0,0]}}
  ])
  assert.equal(sample(actor,10).morphs.blink,1)
  assert.equal(sample(actor,11).morphs.blink,0)
  const first=sample(actor,12)
  assert.equal(first.morphs.mouth,1)
  assert.ok(Math.abs(first.jointOffsets.jaw[0]-.4)<1e-8)
  assert.equal(sample(actor,6).morphs.mouth,.75)
  assert.equal(sample(actor,25).morphs.mouth,.3)
  assert.deepEqual(sample(actor,12),first)
  assert.equal(actor.morphs.mouth,.3)
  assert.throws(()=>facialTrack3D(info,[{name:'open',keys,morphs:{absent:1}}]),/absent/)
  assert.throws(()=>sample({...actor,asset:'wrong'},10))
})
test('contact warp aligns independent actors without advancing the animation clock',()=>{
  const a={actor:{...pose(),id:'one',asset:'a'},anchor:[1,1,0]}
  const b={actor:{...pose(),id:'two',asset:'b',position:[4,0,0]},anchor:[3,1,0]}
  const [first,second]=alignInteraction3D(a,b,1)
  assert.deepEqual(first.position,[1,0,0])
  assert.deepEqual(second.position,[3,0,0])
  assert.deepEqual(first.motion,a.actor.motion)
  assert.deepEqual(alignInteraction3D(a,b,1,0)[0].position,[0,0,0])
  assert.equal(a.actor.position,undefined)
})

test('standalone assets reuse manifest leases and dispose only after the last borrower',async()=>{
  const {library,removed,read}=fixtures()
  const entry=build.entries[0], input=bytes.get(entry.file)
  const [a,b]=await Promise.all([library.acquireGLB(input),library.acquireGLB(input.slice(0))])
  const c=await library.acquire(entry,async()=>{throw Error('second read')})
  assert.equal(a.asset,b.asset)
  assert.equal(a.asset,c.asset)
  a.release(); b.release()
  assert.deepEqual(removed,[])
  c.release()
  assert.deepEqual(removed,[a.asset.id])
  const abort=new AbortController()
  const pending=library.acquireGLB(input,abort.signal)
  abort.abort()
  await assert.rejects(pending,{name:'AbortError'})
  library.dispose()
  await assert.rejects(library.acquireGLB(input),/disposed/)
})

test('irregular seconds, easing, separate masks and relative weights preserve speech',()=>{
  const actor={id:'hero',asset:info.id,morphs:{mouth:.7}}
  const keys=[{seconds:.125,weight:0,ease:'smooth'},{seconds:.625,weight:1,ease:'hold'},{seconds:1,weight:0}]
  const channels=[{name:'face',keys,morphs:{mouth:1,blink:1},joints:{jaw:[.5,0,0]}}]
  const sample=facialTrack3D(info,channels,{relative:true,morphMask:{blink:.5},jointMask:{}})
  const quarter=sample(actor,.25)
  assert.equal(quarter.morphOffsets.blink,.078125)
  assert.equal(quarter.morphOffsets.mouth,undefined)
  assert.equal(quarter.morphs.mouth,.7)
  assert.equal(quarter.jointOffsets.jaw,undefined)
  assert.equal(sample(actor,.99).morphOffsets.blink,.5)
  assert.equal(sample(actor,1).morphOffsets.blink,0)
  assert.deepEqual(sample(actor,.25),quarter)
  assert.throws(()=>facialTrack3D(info,channels,{jointMask:{mouth:1}}),/mask/)
  assert.throws(()=>facialTrack3D(info,[{...channels[0],keys:[...keys,{frame:2,weight:0}]}]),/key/)
})

test('stream uses both views, switches complete leases and shares pending loads over ten cycles',async()=>{
  const {library}=fixtures()
  const view={width:640,height:360,camera:{kind:'orthographic',height:30,position:[0,0,0],target:[0,0,-1]}}
  const zoom={...view,camera:{...view.camera,height:3}}
  const select=views=>stream.detailForViews('vest',[0,0,-20],1,views,{below:[40],margin:4},1)
  let requests=0
  const read=async file=>{requests++;return bytes.get(file)}
  const stream=new CharacterStream3D(library,manifest,build,read,'person')
  assert.equal(select([view,zoom]),'gameplay')
  assert.equal(select([view]),'crowd')
  for(let i=0;i<10;i++){
    const peer=new CharacterStream3D(library,manifest,build,read,'peer')
    const lod=select(i%2?[view]:[zoom])
    const [a,b]=await Promise.all([stream.switchTo('vest',lod,pose),peer.switchTo('vest',lod,pose)])
    assert.equal(a.asset,b.asset)
    assert.equal(a.motion.seconds,.42)
    assert.equal(library.residency.entries,1)
    assert.equal(library.residency.references,2)
    peer.dispose()
  }
  assert.equal(requests,10)
  stream.dispose()
  assert.equal(library.residency.entries,0)
  library.dispose()
})
