import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
const npm=process.env.npm_execpath
const temp=mkdtempSync(resolve(tmpdir(),'mav-3d-'))
const run=(args,cwd=process.cwd())=>execFileSync(process.execPath,args,{cwd,encoding:'utf8'})
const [tar]=JSON.parse(run([npm,'pack','--json','--pack-destination',temp]))
const example=readFileSync('README.md','utf8').replaceAll('\r\n','\n').split('```ts\n')[1].split('```')[0]
writeFileSync(resolve(temp,'package.json'),'{"private":true,"type":"module"}')
writeFileSync(resolve(temp,'example.ts'),example)
run([npm,'install','--offline','--no-audit','--no-fund','--ignore-scripts','./'+tar.filename],temp)
run([resolve('node_modules/typescript/bin/tsc'),'--strict','--noEmit','--target','es2022','--module','nodenext','example.ts'],temp)
const deps=JSON.parse(run([npm,'ls','--json','--all'],temp))
assert.deepEqual(Object.keys(deps.dependencies['@maverick/render3d'].dependencies),['three'])
run(['--input-type=module','-e',"import {createViewport} from '@maverick/render3d';if(typeof createViewport!=='function')throw Error()"],temp)
console.log(tar.filename,tar.size,'bytes. Isolated ESM and TypeScript consumer passed.')
