// Validate only the proposed index. No writes to the source checkout.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createHash} from 'node:crypto'

const script='tools/qa/commit-preflight.mjs'
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
function checkStaged(){
  const expected=process.env.MAVERICK_PREFLIGHT_DIR
  if(!expected||path.relative(fs.realpathSync(expected),fs.realpathSync(process.cwd()))!=='')
    throw Error('Run preflight without flags')
  for(const name of ['ci.yml','publish-npm.yml']){
    const source=fs.readFileSync('.github/workflows/'+name,'utf8')
    for(const [,args] of source.matchAll(/(?:^|\s)node\s+([^\r\n]+)/gm)){
      for(const file of args.split(/\s+/)){
        if(/^(?:[.\w-]+\/)+[.\w-]+\.(?:[mc]?js|ts)$/.test(file)&&!fs.existsSync(file))
          throw Error('Missing CI script '+file+' in '+name)
      }
    }
  }
  const cli=process.env.npm_execpath??path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js')
  const run=(...args)=>fs.existsSync(cli)
    ?execFileSync(process.execPath,[cli,...args],{stdio:'inherit'})
    :execFileSync('npm',args,{stdio:'inherit',shell:process.platform==='win32'})
  for(const dir of ['.','packages/render3d','examples/kungfu','examples/spatial']){
    run('ci','--ignore-scripts','--no-audit','--no-fund','--prefix',dir)
  }
  execFileSync(process.execPath,['tools/qa/sync-headless.mjs','--check'],{stdio:'inherit'})
  run('run','typecheck')
  run('test') // test:portable builds the browser output
  run('run','check:circus-bundle')
  execFileSync(process.execPath,['packages/render3d/test/run-unit.mjs'],{stdio:'inherit'})
}
function preflight(){
  const git=(...args)=>execFileSync('git',['--no-optional-locks',...args],{encoding:'utf8',maxBuffer:32*1024*1024})
  if(git('rev-parse','--show-prefix').trim())throw Error('Run preflight from the repository root')
  const files=git('ls-files','--cached','-z').split('\0').filter(Boolean)
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'maverick-index-'))
  try{
    git('checkout-index','--all','--ignore-skip-worktree-bits','--prefix='+dir.replaceAll('\\','/')+'/')
    const tracked=new Map(files.map(file=>[file,digest(path.join(dir,file))]))
    const env={...process.env,MAVERICK_PREFLIGHT_DIR:fs.realpathSync(dir)}
    for(const key of Object.keys(env)){
      if(key.startsWith('GIT_')||key==='NODE_PATH'||key==='INIT_CWD')delete env[key]
      if(key.toLowerCase()==='path')env[key]=env[key].split(path.delimiter)
        .filter(part=>!/[\\/]node_modules[\\/]\.bin[\\/]?$/.test(part)).join(path.delimiter)
    }
    execFileSync(process.execPath,[script,'--snapshot'],{cwd:dir,env,stdio:'inherit'})
    for(const [file,before] of tracked){
      const full=path.join(dir,file)
      if(!fs.existsSync(full)||digest(full)!==before)throw Error('Preflight altered tracked file '+file)
    }
    console.log('Staged checkout passed without modifying',tracked.size,'tracked files')
  }finally{
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})
  }
}

if(process.argv[2]==='--snapshot')checkStaged()
else preflight()
