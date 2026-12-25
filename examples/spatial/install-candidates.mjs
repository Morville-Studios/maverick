import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {verify,destination} from '../../tools/qa/npm-release.mjs'

// Always install the exact archive that passed the independent consumer checks.
const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
const [pkg]=verify(revision)
const archive=path.join(destination,pkg.filename)
for(const project of ['spatial','management','mission']){
  execFileSync(process.execPath,[process.env.npm_execpath,'install','--prefix','examples/'+project,
    '--no-save','--ignore-scripts','--no-audit','--no-fund',archive],{stdio:'inherit'})
}
