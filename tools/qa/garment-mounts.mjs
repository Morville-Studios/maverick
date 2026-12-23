// Run in a private Avatarium test copy after the native and split cold runs.
// Use the host's own binding data, material maps and editor viewport.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {readFileSync,realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import {pathToFileURL} from 'node:url'

import {fitDetails} from './garment-mount-case.mjs'
import {compareViews} from './garment-editor-views.mjs'
const frames=[]
const mounted=process.argv.includes('--guide-belt')
const root=realpathSync('.')
assert(root.split(sep).includes('.artifacts'),'Only use a disposable host')
assert.equal(process.versions.node,readFileSync('.node-version','utf8').trim())
const qa=join(root,'.artifacts/qa')
const reference=mounted&&JSON.parse(readFileSync(join(root,'.artifacts/qa/candidatelocalwidesplitmounted-cold-mounts.json'),'utf8')).frames
const local=file=>import(pathToFileURL(join(root,'src',file+'.js')).href)
const resolve=createRequire(join(root,'package.json')).resolve
const {GarmentLayer3D}=await import(pathToFileURL(resolve('@morvillestudios/maverick/production')).href)
const {CharacterModel,CharacterView}=await local('characterModel')
const {loadBaseCharacterGLB}=await local('glbBaseLoader')
const {SecondaryRig}=await local('secondary')
const {Ragdoll}=await local('ragdoll')
const {dress}=await local('wardrobe')
const {surface,pose,refit,unpose,syncBinding,auditContacts}=await local('clothContact')
const {intersections}=await local('clothIntersections')
const {followHost,orderedMounts}=await local('garmentMounts')
const {recomputeMeshNormals}=await local('baseRigger')
const {createCharacterAnimations}=await local('animations')
const {AnimationMixer}=await local('skeleton')
const model=new CharacterModel(await loadBaseCharacterGLB())
const mixer=new AnimationMixer(model.skeleton)
for(const clip of Object.values(createCharacterAnimations()))mixer.addClip(clip)
model.evaluate({'body-weight':15,top:'hoodie',outfit:'pants',footwear:'runners','hair-style':'short01'})
mixer.play('idle',0,true)
mixer.update(0)
const rig=new SecondaryRig(model)
const fall=new Ragdoll(rig.pose(mixer),model.definition.values,model.landmarks.height)
const view=new CharacterView()
const meshes=view.raw=dress(model,rig.meshes,'game').meshes
const bones=fall.rig.boneMatrices
view.applyExpressions({},mixer,bones)
const layers=meshes.filter(m=>m.contactBody)
const panels=[meshes.find(m=>m.materialName==='bodySkin'),...layers]
console.log({gameIndices:panels[0].indices.length,uncutIndices:layers[0].contactBody.indices.length})
assert(meshes.some(m=>m.materialName==='short01Mat'))
const read=(tag,tick)=>JSON.parse(readFileSync(join(qa,tag+'-cold-'+tick+'.json'),'utf8'))
const rest=read('native',33)
for(const [i,m] of panels.entries()){
  assert.equal(m.materialName,rest[i].name)
  assert.deepEqual(Array.from(m.positions),rest[i].rest,m.materialName+' changed on adding hair')
}
const initial=meshes.map(m=>[m.positions.slice(),m.normals.slice()])
function exchange(data){
  for(const [i,m] of meshes.entries()){
    m.positions.set(data[i][0])
    m.normals.set(data[i][1])
  }
}
fall.impulse('spine_upper',[0,0,-1],28)
function compare(tick,skinOnly){
  const fitted=mounted&&!skinOnly
  const native=fitted?undefined:read('native',tick)
  const split=read(skinOnly?'skin':fitted?'candidatelocalwidesplitmounted':'candidatelocalwidesplit',tick)
  const restore=fitted&&meshes.map(m=>[m.positions.slice(),m.normals.slice()])
  if(fitted)exchange(initial)
  const result=fitDetails({meshes,bones,panels,split,skinOnly,native,capture:true,guideBelt:true},
    {surface,pose,refit,unpose,syncBinding,auditContacts,intersections,followHost,
      orderedMounts,recomputeMeshNormals,GarmentLayer3D})
  if(fitted){
    exchange(restore)
    const expected=reference.find(f=>f.weight===15&&f.motion==='fall'&&f.tick===tick)
    assert.deepEqual(result.stats,expected.mounts)
  }
  const {peak,after,full,rigid,flex}=result.stats
  console.log(JSON.stringify({tick,skinOnly,...result.stats}))
  assert(peak<1e-6)
  if(!skinOnly){
    assert.deepEqual(after,{})
    assert.deepEqual(full,{panelHits:0,hardwareHits:0,laceSelf:0})
  }
  assert([...rigid,...flex].every(([,count,left])=>count>=0&&left===0))
  return result
}
for(let tick=0;tick<=39;tick++){
  fall.update(1/60)
  assert.equal(bones,fall.rig.boneMatrices)
  view.applyExpressions({},mixer,bones,fall)
  if([33,34,37,39].includes(tick)){
    const skin=compare(tick,true),split=compare(tick,false)
    frames.push({tick,bones:Array.from(bones),rows:[skin.baseline,skin.output,split.output]})
  }
}
await compareViews(root,qa,model,meshes,frames,mounted?'mounted':'outfit')
