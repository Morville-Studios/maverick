// Run from a disposable Avatarium fixture. Only adapt bindings. Keep the
// original mesh loading, independent measurements and replay checks.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,unlinkSync,realpathSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {join,sep} from 'node:path'

const root=realpathSync('.')
assert(root.split(sep).includes('.artifacts'),'Use a disposable Avatarium copy')
const fixture='tests/lib/compare-fabric.mjs'
assert.equal(realpathSync('tests/lib'),join(root,'tests','lib'),'Require a private copy of the fixtures')
const read=file=>readFileSync(file,'utf8')
const url=file=>pathToFileURL(join(root,file)).href
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const {loadBaseCharacterGLB}=await import(url('src/glbBaseLoader.js'))
const master=await loadBaseCharacterGLB()
const engineRoot='node_modules/@morvillestudios/maverick/'
const local=process.argv.includes('--local')
assert.equal(process.version.slice(1),read('.node-version').trim())

// Supply the posed body, never the reference depth or solved strand.
function posedSurface(contact,surface){
  const points=new Float32Array(contact.skin.restPositions.length)
  const xyz=[0,0,0]
  for(const i of contact.vertices){
    contact.vertex(contact.skin,i,xyz,0)
    points[i]=(xyz[0]-40)*contact.pitch
    points[i+1]=contact.neck-(xyz[1]-12)*contact.pitch
    points[i+2]=xyz[2]
  }
  surface.update(points,contact.triangles.map(i=>i/3),contact.spine.skinMatrix)
}

function cageTrial(m){
  const {positions,indices}=m
  const pins=Array.from({length:positions.length/3},(_,i)=>i)
    .sort((a,b)=>positions[3*b+1]-positions[3*a+1]).slice(0,10)
  const cage=new GarmentCage3D({positions,indices,pins,maxPoints:128})
  const solver=cage.createSimulation({...settings,layer:m.materialName,radius:.0005,surfaceDensity:.175})
  const out=new Float32Array(positions.length),normals=out.slice()
  const step=()=>solver.step(cage.targets(positions),[],[0,0,0],{airVelocity:[1.5,0,0]})
  const previous=step()
  const state=step()
  solver.restore(previous)
  assert.deepEqual(step(),state)
  cage.deform(positions,state.positions,out,{normals})
  assert(out.every(Number.isFinite)&&normals.every(Number.isFinite))
  for(const i of pins)assert.deepEqual(xyz(out,3*i),xyz(positions,3*i))
  assert.notDeepEqual(out,positions)
  assert(cage.controlCount<=256&&cage.edgeCount<=2048)
  const result={controls:cage.controlCount,edges:cage.edgeCount,pins:pins.length}
  solver.dispose()
  cage.dispose()
  return result
}

let adapted=read(fixture)
const change=(before,after)=>{
  assert(adapted.includes(before),'Review fixture binding: '+before)
  adapted=adapted.replaceAll(before,after)
}
if(local)change('@morvillestudios/maverick/production',new URL('../dist/production.js',import.meta.url).href)
change('SecondaryMesh3D,Wearable3D','SecondaryMesh3D,Wearable3D,ContactSurface3D,GarmentCage3D')
change('edges:edges(mesh.indices)','edges:edges(mesh.indices),indices:mesh.indices')
change('vertices:points.length,accepted','vertices:points.length,accepted,cage:cageTrial(m)')
change('const live=[]',`const live=[],rest=[]
  const surface=new ContactSurface3D({left:-40*contact.pitch,top:contact.neck+12*contact.pitch,
    columns:80,rows:128,pitch:contact.pitch})`)
change('contact.surface()','contact.surface();posedSurface(contact,surface)')
change('live.push(new Wearable3D','rest[k]=actual.map(p=>transform(contact.inv,p));live.push(new Wearable3D')
change('pin:actual[0],colliders','pin:actual[0],colliders,surfaces:[surface],guide:{positions:rest[k].map(p=>transform(contact.spine.skinMatrix,p)),rate:35,travel:.06}')
change('for(const w of live)','surface.dispose();for(const w of live)')
change("tailTrial(mesh,frames,values)","tailTrial(mesh,frames,values,travel=5.6,cross=0)")
change("'cloth-wind':0","'cloth-wind':cross,'cloth-angle':75")
change('edges:links,points','edges:links,surfaceDensity:cloth.grams/1000,dragCoefficient:.10,iterations:10,points')
change('edges:links.length,summary,maxTipChangeMm:delta','edges:links.length,summary,maxTipChangeMm:delta,tipTracks:histories')
change('solver.step(targets,colliders)','solver.step(targets,colliders,[0,0,0],{airVelocity:[cloth.wind,0,-travel],guide:{positions:rest.map(p=>transform(head,p)),rate:26,travel:.12}})')
change('const {run}=createCharacterAnimations()',`const {run,idle,walk}=createCharacterAnimations()
  function framesFor(run){`)
change('return {layers,crossing:',`return frames}
  const frames=framesFor(run)
  const extra=[]
  for(const [clip,speed] of [[idle,0],[walk,1.55],[run,5.6]])for(const cross of [0,25]){
    if(clip===run&&cross===0)continue
    extra.push({clip:clip.name,cross:cross*.12,...tailTrial(meshes.find(m=>m.materialName==='Bandana tails'),
      framesFor(clip),model.definition.values,speed,cross)})
  }
  return {layers,extra,crossing:`)
change("mixer.play('run',0)","mixer.play(run.name,0)")
adapted+='\n'+posedSurface+'\n'+cageTrial+'\n'
const temp='tests/lib/maverick-fabric-check-'+process.pid+'.mjs'
writeFileSync(temp,adapted,{flag:'wx'})
let harness
try{harness=await import(url(temp))}finally{unlinkSync(temp)}
const results=harness.fabricTests(master)
const file=local?'local-fabric.json':'candidate-fabric.json'
const version=local?'development':JSON.parse(read(engineRoot+'package.json')).version
writeFileSync(file,JSON.stringify({
  node:process.version,version,reference:digest(fixture),asset:digest('assets/master/human_master.glb'),
  solver:local?undefined:digest(engineRoot+'dist/render3d/secondary-mesh.js'),...results
},null,2)+'\n')
console.log(results.layers,results.crossing,results.tails,results.hair)
for(const trial of [results.tails,...results.extra]){
  console.log(trial.clip??'run',trial.cross??0,trial.maxTipChangeMm,trial.summary[0].edgeRmsMm,trial.summary[100].edgeRmsMm)
  for(const row of Object.values(trial.summary))assert.equal(row.maxPinMm.maverick,0)
}
assert.equal(results.crossing.maverick,0)
assert(results.tails.maxTipChangeMm.maverick>10)
for(const row of Object.values(results.tails.summary))assert(row.edgeRmsMm.maverick<row.edgeRmsMm.avatarium)
for(const trial of results.extra)if(trial.cross>0)assert(trial.maxTipChangeMm.maverick>10)
for(const row of results.hair){
  assert.equal(row.tested,1800)
  assert.equal(row.behindSurface.maverick,0)
}
