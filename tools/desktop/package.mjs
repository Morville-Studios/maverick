import {buildGame} from './deliver.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const [name,app,depot]=process.argv.slice(2)
const games=['circus','kungfu','office','town','cinema']
assert.ok(games.includes(name),'Choose circus, kungfu, office, town or cinema')
if(app||depot)for(const id of [app,depot])assert.match(id??'',/^[1-9]\d{0,9}$/)
const exportsDir=path.resolve('.artifacts/spatial')
const {files}=JSON.parse(fs.readFileSync(path.join(exportsDir,'inventory.json')))[name]
const output=path.resolve('.artifacts/desktop',name)
fs.mkdirSync(output,{recursive:true})
const work=fs.mkdtempSync(path.join(output,'build-'))
for(const {file,sha256} of files){
  assert.ok(file.split('/').every(part=>/^[\w.-]+$/.test(part)&&!part.startsWith('.')))
  const bytes=fs.readFileSync(path.join(exportsDir,name,file))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256,'Re-run audit for '+file)
  const target=path.join(work,'public',file)
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.writeFileSync(target,bytes)
}
const exe=buildGame(name,path.join(work,'public'),work,'windows',app,depot,49370+games.indexOf(name))
console.log(exe)
