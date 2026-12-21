import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {verify,destination} from '../../tools/qa/npm-release.mjs'

// Always install the exact archives that passed the independent consumer checks.
const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
const archives=verify(revision).map(pkg=>path.join(destination,pkg.filename))
for(const [project,files] of [['spatial',archives],['management',archives.slice(0,1)]]){
  execFileSync(process.execPath,[process.env.npm_execpath,'install','--prefix','examples/'+project,
    '--no-save','--ignore-scripts','--no-audit','--no-fund',...files],{stdio:'inherit'})
}
