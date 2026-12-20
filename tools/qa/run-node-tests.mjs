import { readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const flags=[], files=[]
for(const arg of process.argv.slice(2)) {
  if(arg.startsWith('--')) { flags.push(arg); continue }
  const match=/^(.*)[\\/]\*\.test\.(js|mjs|cjs)$/.exec(arg)
  if(!match) { files.push(arg); continue }
  const [,dir,extension]=match
  const found=readdirSync(dir).filter(name=>name.endsWith(`.test.${extension}`)).sort()
  if(!found.length) throw new Error(`No tests found in ${dir}`)
  files.push(...found.map(name=>path.join(dir,name)))
}
if(!files.length) throw new Error('No test files specified')
const result=spawnSync(process.execPath,[...flags,'--test',...files],{stdio:'inherit'})
if(result.error) throw result.error
process.exit(result.status??1)
