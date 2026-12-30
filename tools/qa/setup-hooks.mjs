import {existsSync} from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'

// npm also calls prepare for pack and publish. Only configure developer checkouts.
const explicit=process.env.npm_lifecycle_event==='setup:hooks'
if(explicit||(!process.env.CI&&existsSync('.git')&&['install','ci'].includes(process.env.npm_command))){
  const current=spawnSync('git',['config','--get','core.hooksPath'],{encoding:'utf8'})
  if(current.error)throw current.error
  if(current.status!==1&&(current.status!==0||!['.husky/_','.githooks'].includes(current.stdout.trim()))){
    throw Error('Custom Git hooks detected. Reconcile them with .husky before setup.')
  }
  const {default:install}=await import('husky')
  const error=install()
  if(error)throw Error(error)
  const path=execFileSync('git',['config','--local','core.hooksPath'],{encoding:'utf8'}).trim()
  for(const hook of ['pre-commit','pre-push']){
    if(path!=='.husky/_'||!existsSync(path+'/'+hook)||!existsSync('.husky/'+hook)){
      throw Error('Missing Husky gate: '+hook)
    }
  }
  console.log('Installed Maverick Git hooks in '+path)
}
