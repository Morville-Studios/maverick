// Run from the engine checkout with an isolated npm install directory and an output path.
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {build} from 'vite'
import {createGame,checkStartupGraph} from './npm-game.mjs'
import {baselineBytes,byteLimits,checkBytes,packageBytes} from './distribution-budgets12.mjs'

const [location,output,reference]=process.argv.slice(2)
const root=path.resolve(location)
const pkg=path.join(root,'node_modules/@morvillestudios/maverick')
const {version}=JSON.parse(fs.readFileSync(path.join(pkg,'package.json')))
const baseline=reference?JSON.parse(fs.readFileSync(reference)):undefined
if(baseline)assert.equal(baseline.version,'1.1.0')
if(baseline)assert.deepEqual({archive:baseline.archive,installed:baseline.installed,
  blank:baseline.blank.bytes,room:baseline.room.bytes},baselineBytes,'Changed 1.1.0 control')
const sizes=packageBytes(path.join(root,'morvillestudios-maverick-'+version+'.tgz'),pkg)
if(baseline)for(const [metric,bytes] of Object.entries(sizes))checkBytes(metric,bytes)
const report={version,...sizes}
const dir=createGame('blank',root)
for(const profile of ['blank','room']){
  if(profile==='room')execFileSync(process.execPath,['--input-type=module','-e',`
    import fs from 'node:fs'
    import {starterRoom} from '@morvillestudios/maverick/production'
    fs.mkdirSync('public',{recursive:true})
    fs.writeFileSync('public/room.json', JSON.stringify(starterRoom()))
  `],{cwd:dir})
  const result=await build({root:dir,logLevel:'error'})
  const record=await checkStartupGraph(dir,profile,result,baseline?byteLimits[profile]:undefined)
  if(baseline)record.growth=100*(record.bytes/baseline[profile].bytes-1)
  report[profile]=record
}
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'})
