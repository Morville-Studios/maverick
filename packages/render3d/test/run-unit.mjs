import { readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
const files=readdirSync('test').filter(name=>name.endsWith('.test.mjs')).sort().map(name=>path.join('test',name))
if(!files.length) throw Error('No renderer unit tests found')
const result=spawnSync(process.execPath,['--test',...files],{stdio:'inherit'})
if(result.error) throw result.error
process.exit(result.status??1)
