import { readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
const cwd=path.dirname(import.meta.dirname)
const files=readdirSync(import.meta.dirname).filter(name=>name.endsWith('.test.mjs')).sort().map(name=>path.join('test',name))
if(!files.length) throw Error('No renderer unit tests found')
const result=spawnSync(process.execPath,['--test',...files],{cwd,stdio:'inherit'})
if(result.error) throw result.error
process.exit(result.status??1)
