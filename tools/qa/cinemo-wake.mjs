// Run from a built disposable Cinemo copy. Change only the host timer delay
// in a separate build. The media clock still decides which picture is due.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFileSync,realpathSync,writeFileSync,unlinkSync} from 'node:fs'
import {sep} from 'node:path'
import {spawnSync} from 'node:child_process'

assert(realpathSync('.').split(sep).includes('.artifacts'))
assert.equal(JSON.parse(readFileSync('package.json')).name,'cinemo')
const id=randomUUID()
const file='.wake-'+id+'.mjs'
const script=readFileSync('profile-night.mjs','utf8')
function replace(src,before,after){
  assert.equal(src.split(before).length,2,'Check Cinemo revision for '+before)
  return src.replace(before,after)
}
async function buildTrial(){
  const {build}=await import('vite')
  const outDir='.artifacts/wake-'+process.argv[2]
  let edits=0
  await build({build:{outDir},plugins:[{
    name:'preview-wake',enforce:'pre',
    transform(code,id){
      if(!id.endsWith('/src/main.tsx'))return
      edits++
      return replace(code,'Math.ceil((next - local) * 1000),',
        'Math.max(1, Math.ceil((next - local) * 1000) - 8),')
    }
  }]})
  assert.equal(edits,1)
}
function run(source,args){
  writeFileSync(file,source,{flag:'wx'})
  try{
    const child=spawnSync(process.execPath,[file,...args],{stdio:'inherit'})
    assert.equal(child.status,0,child.error?.message??child.signal)
  }finally{unlinkSync(file)}
}
run("import assert from 'node:assert/strict'\n"+replace+'\n('+buildTrial+')()\n',[id])
let profile=replace(script,'hash.slice(0, 16)','hash')
profile=replace(profile,'console.log(label, result);',`console.log(label,result)
    assert.equal(result.buffered,152)
    assert.deepEqual(result.missing,[])
    assert.deepEqual(result.outOfOrder,[])`)
const marker='await play("Replay");'
const data='.artifacts/seek-'+id+'.json'
// Collect control hashes even on a slow machine. Use the original --check
// command separately to assess control timing. Never relax the trial limit.
console.log('Control seek capture',id)
run("import {writeFileSync} from 'node:fs'\n"+replace(profile,marker,
  `writeFileSync('${data}',JSON.stringify([...hashes]),{flag:'wx'}); ${marker}`),['--reaction'])
console.log('Earlier wake with strict timing',id)
profile=replace(profile,'preview({ preview: options })',
  `preview({preview:options,build:{outDir:".artifacts/wake-${id}"}})`)
run("import {readFileSync} from 'node:fs'\n"+replace(profile,marker,
  `assert.deepEqual([...hashes],JSON.parse(readFileSync('${data}'))); ${marker}`),['--reaction','--check'])
