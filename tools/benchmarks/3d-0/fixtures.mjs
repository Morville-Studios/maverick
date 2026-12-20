import {writeFileSync,mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
const root=resolve(process.argv[2])
process.chdir(root)
const src=name=>import(pathToFileURL(resolve('src',name+'.js')))
const {loadBaseCharacterGLB}=await src('glbBaseLoader')
const {CharacterModel}=await src('characterModel')
const {studies}=await src('studies')
const {slots,looks}=await src('wardrobeCatalog')
const {dress}=await src('wardrobe')
const {createCharacterAnimations}=await src('animations')
const {fitMotions}=await src('motionLibrary')
const {exportCharacterGLB}=await src('glbExporter')
const out=new URL('./data/',import.meta.url)
mkdirSync(out,{recursive:true})
for(const [id,look] of [['rowan','Street'],['amara','Evening']]){
  const model=new CharacterModel(await loadBaseCharacterGLB())
  const values={...studies.find(s=>s.id===id).values,'identity-preset':id}
  slots.forEach(([slot],i)=>values[slot]=looks[look][i])
  model.evaluate(Object.fromEntries(Object.entries(values).map(([k,v])=>[k,String(v)])))
  const {idle,walk,run,jump}=createCharacterAnimations()
  fitMotions([idle,walk,run,jump],model)
  // The game controller owns vertical travel; retain the jump pose without its baked lift.
  for(const key of jump.tracks.pelvis) if(key.pos) key.pos[1]=0
  const {meshes}=dress(model,model.visibleMeshes,'game')
  const b=Buffer.from(await exportCharacterGLB(model.skeleton,meshes,[idle,walk,run,jump],model.definition.materials,
    {name:id,packMorphs:false,skinTint:model.definition.skinTint}).arrayBuffer())
  const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  console.log(id,b.length,createHash('sha256').update(b).digest('hex'),j.meshes.map(m=>m.name),
    j.images?.length,j.skins[0].joints.length,j.animations.map(a=>j.accessors[a.samplers[0].input].max))
  writeFileSync(new URL(id+'.glb',out),b)
}
