// Run inside a disposable Avatarium fixture with the candidate npm package.
// Fit once, then drive from uncorrected skinned positions. Avatarium supplies
// skeletons and an independent triangle readout, never per-frame corrections.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {join,sep} from 'node:path'

const root=realpathSync('.')
assert(root.split(sep).includes('.artifacts'),'Use a disposable Avatarium copy')
const local=process.argv.includes('--local')
const require=createRequire(join(root,'package.json'))
const src=file=>import(pathToFileURL(join(root,'src',file+'.js')).href)
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const {loadBaseCharacterGLB}=await src('glbBaseLoader')
const {CharacterModel,CharacterView}=await src('characterModel')
const {AnimationMixer}=await src('skeleton')
const {createCharacterAnimations}=await src('animations')
const {SecondaryRig}=await src('secondary')
const {Ragdoll}=await src('ragdoll')
const {dress}=await src('wardrobe')
const {surface,pose,refit}=await src('clothContact')
const {intersections}=await src('clothIntersections')
const {GarmentLayer3D,GarmentCage3D}=await import(local?'../dist/production.js':
  pathToFileURL(require.resolve('@morvillestudios/maverick/production')).href)
const engineRoot='node_modules/@morvillestudios/maverick/'
const model=new CharacterModel(await loadBaseCharacterGLB())
const mixer=new AnimationMixer(model.skeleton)
for(const c of Object.values(createCharacterAnimations()))mixer.addClip(c)
const rows=[],digests=[]
assert.equal(process.version.slice(1),readFileSync('.node-version','utf8').trim())

function bind(mesh){
  const cage=new GarmentCage3D({...mesh,maxPoints:48})
  // The skeleton already owns floor contacts in this fixture. Test the
  // fitted skin separately, including small negative sole coordinates.
  const solver=cage.createSimulation({layer:mesh.materialName,iterations:2,substeps:1,radius:.0005,group:1,accepts:1,floor:-2})
  const shell=new GarmentLayer3D({...mesh,welds:mesh.pairs})
  const positions=new Float32Array(mesh.positions.length)
  const normals=positions.slice()
  return {mesh,cage,solver,shell,positions,normals,patch:surface(mesh)}
}

function trial(meshes,weight,motion,sample){
  const body=surface(meshes.find(m=>m.materialName==='bodySkin'))
  const skin=new GarmentLayer3D(body.mesh)
  const panels=meshes.filter(m=>m.contactBody).map(bind)
  const times=[],hits={}
  let unresolved=0,maxShift=0
  const pins=new Map()
  function solve(){
    let remaining=0
    skin.update(body.p)
    for(const {cage,solver,patch,shell,positions,normals} of panels){
      const state=solver.step(pins,[],[0,0,0],{guide:cage.guide(patch.p,40,.001)})
      cage.deform(patch.p,state.positions,positions)
      remaining+=shell.correct(positions,[skin],{passes:24})
      cage.normals(positions,normals)
    }
    return remaining
  }
  let preparationMs=0
  for(let i=0;i<90;i++){
    const bones=sample(i)
    pose(body,bones)
    for(const {patch} of panels)pose(patch,bones)
    if(i===0&&process.argv.includes('--prepare')){
      // Exercise the actual controls and surfaces during loading. Restore
      // solver state so all output frames still start on the authored tick.
      const begin=performance.now()
      const saved=panels.map(({solver})=>solver.frame)
      for(let j=0;j<3;j++){
        solve()
        panels.forEach(({solver},k)=>solver.restore(saved[k]))
      }
      preparationMs=performance.now()-begin
    }
    const start=performance.now()
    unresolved+=solve()
    times.push(performance.now()-start)
    // Independent readout, excluded from timings. Refit the measured output,
    // with the original mesh indices and the same visible skin as the source.
    const frameDigest=createHash('sha256')
    refit(body)
    for(const {mesh,patch,positions,normals} of panels){
      assert(positions.every(Number.isFinite)&&normals.every(Number.isFinite))
      frameDigest.update(positions).update(normals)
      const input=patch.p
      for(let k=0;k<positions.length;k+=3)maxShift=Math.max(maxShift,
        Math.hypot(positions[k]-input[k],positions[k+1]-input[k+1],positions[k+2]-input[k+2]))
      patch.p=positions
      refit(patch)
      const count=intersections(patch,body)
      if(count)hits[mesh.materialName]=(hits[mesh.materialName]??0)+count
      patch.p=input
    }
    digests.push(frameDigest.digest('hex'))
  }
  const firstMs=times[0],slowestFrame=times.indexOf(Math.max(...times))
  times.sort((a,b)=>a-b)
  const layers=panels.map(({mesh,cage})=>({name:mesh.materialName,vertices:mesh.positions.length/3,
    controls:cage.controlCount,edges:cage.edgeCount}))
  const result={weight,motion,layers,frames:90,firstMs,slowestFrame,preparationMs,hits,unresolved,maxShiftMm:maxShift*1000,
    p50:times[44],p95:times[85],worst:times.at(-1),overBudget:times.filter(t=>t>1000/60).length}
  console.log({...result,layers:undefined})
  rows.push(result)
  for(const {solver,cage,shell} of panels){
    solver.dispose()
    cage.dispose()
    shell.dispose()
  }
  skin.dispose()
}
for(const weight of [50,15,90]){
  model.evaluate({top:'hoodie',outfit:'pants',footwear:'runners','body-weight':weight})
  mixer.play('idle',0,true)
  mixer.update(0)
  const rig=new SecondaryRig(model)
  const sim=new Ragdoll(rig.pose(mixer),model.definition.values,model.landmarks.height)
  const view=new CharacterView()
  view.raw=dress(model,rig.meshes,'game').meshes
  const bones=sim.rig.boneMatrices
  view.applyExpressions({},mixer,bones)
  if(weight!==50)sim.impulse('spine_upper',[0,0,-1],28)
  trial(view.raw,weight,'fall',()=>{sim.update(1/60);return bones})
  trial(view.raw,weight,'launch crouch, landing, front kick and recovery',i=>{
    if(i===0)mixer.play('jump',0,true)
    if(i===48)mixer.play('frontKick',.12,true)
    if(i===83)mixer.play('idle',.12,true)
    mixer.update(1/60)
    return rig.pose(mixer).boneMatrices
  })
}

const version=local?'development':JSON.parse(readFileSync(engineRoot+'package.json','utf8')).version
writeFileSync(local?'local-outfit.json':'candidate-outfit.json',JSON.stringify({
  node:process.version,version,asset:digest('assets/master/human_master.glb'),
  readout:digest('src/clothIntersections.js'),unique:new Set(digests).size,
  geometry:createHash('sha256').update(digests.join('')).digest('hex'),
  solver:local?undefined:digest(engineRoot+'dist/render3d/garment-layer.js'),rows
},null,2)+'\n')
for(const row of rows){
  assert.deepEqual(row.hits,{})
  assert.equal(row.unresolved,0)
  assert(row.maxShiftMm>0)
}
