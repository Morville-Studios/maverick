// Run inside a disposable Avatarium snapshot with the candidate installed.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFileSync,realpathSync,writeFileSync,unlinkSync} from 'node:fs'
import {join,sep} from 'node:path'
import {pathToFileURL} from 'node:url'

const root=realpathSync('.')
assert(root.split(sep).includes('.artifacts'))
for(const dir of ['tests/lib','src','node_modules/@morvillestudios/maverick']){
  assert.equal(realpathSync(dir),join(root,dir))
}
const fixture=join(root,'tests/lib')
let source=readFileSync(join(fixture,'compare-fabric.mjs'),'utf8').replaceAll('\r\n','\n')
function change(from,to){
  assert.equal(source.split(from).length,2,'Review changed fixture at '+from)
  source=source.replace(from,to)
}
// Reuse the host's fitted vertices, animated pins, colliders and edge auditor.
// Hold the authored preset fixed, varying one physical input in each pair.
change('for(const weight of [0,100]){','for(const weight of [0,100]){\n    const param=weight?variation:{}')
change("'cloth-weight':weight","'cloth-weight':0")
change('...response,edges:links','...response,...param.options,edges:links')
change('1/cloth.grams','1/(param.grams??cloth.grams)')
change('    const rows={avatarium:',`    if(param.speed){
      const frame=solver.frame
      frame.velocities[82]=[param.speed,0,0]
      solver.restore(frame)
    }
    const rows={avatarium:`)
change('  const extra=[]',`  const cases=[]
  for(const [clip,speed] of [[idle,0],[walk,1.55],[run,5.6]])for(const wind of [0,25]){
    const poses=sample(clip)
    for(const [name,test] of Object.entries({
      control:{},weight:{grams:160},density:{options:{surfaceDensity:.16}},
      damping:{options:{damping:8}},stiffness:{options:{edgeStiffness:.65}},
      drag:{options:{dragCoefficient:.4}},initialVelocity:{speed:1}
    })){
      variation=test
      const {summary,maxTipChangeMm}=tailTrial(tail,poses,model.definition.values,speed,wind)
      cases.push({clip:clip.name,wind:wind*.12,name,tip:maxTipChangeMm.maverick,
        drift:summary[100].maxPinMm.maverick,edge:summary[100].edgeRmsMm.maverick})
    }
  }
  return cases
  const extra=[]`)
source+='\nlet variation\n'
const file=join(fixture,'response-'+randomUUID()+'.mjs')
writeFileSync(file,source,{flag:'wx'})
try{
  const {loadBaseCharacterGLB}=await import(pathToFileURL(join(root,'src/glbBaseLoader.js')))
  const {fabricTests}=await import(pathToFileURL(file))
  const rows=fabricTests(await loadBaseCharacterGLB(),true)
  assert.equal(rows.length,42)
  for(const row of rows){
    assert(Number.isFinite(row.tip)&&Number.isFinite(row.edge)&&row.drift===0)
    if(row.name==='control')assert.equal(row.tip,0)
  }
  console.log(JSON.stringify(rows))
}finally{unlinkSync(file)}
