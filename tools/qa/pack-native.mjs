import {execFileSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import path from 'node:path'

const destination=path.resolve('.artifacts/native-kit')
mkdirSync(destination,{recursive:true})
for(const cwd of ['.','packages/render3d']){
  const archive=execFileSync(process.execPath,[process.env.npm_execpath ?? path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js'),
    'pack','--ignore-scripts','--silent','--pack-destination',destination],{cwd,encoding:'utf8'}).trim()
  console.log(path.join(destination,archive))
}
