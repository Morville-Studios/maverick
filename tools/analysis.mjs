#!/usr/bin/env node
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {auditGame,benchmarkGame,checkGameLimits,compareGameReports,validateGameReport} from '@morvillestudios/maverick/analysis'

const [command,path,...args]=process.argv.slice(2)
const json=file=>JSON.parse(readFileSync(file,'utf8'))
const qualified=args.includes('--qualified')
const option=name=>args.find(arg=>arg.startsWith('--'+name+'='))?.slice(name.length+3)
try{
  let result
  if(command==='benchmark'){
    const plan=(await import(pathToFileURL(resolve(path)).href)).default
    result=await benchmarkGame(plan,option('preset'),option('scenario'),qualified)
  }else if(command==='audit'){
    const {scenes,sources,report}=json(path)
    const findings=auditGame(scenes,sources)
    const audited=validateGameReport({...report,findings})
    result={findings,failures:checkGameLimits(audited,qualified),report:audited}
  }else if(command==='limits')result={failures:checkGameLimits(json(path),qualified)}
  else if(command==='compare')result=compareGameReports(json(path),json(args[0]))
  else throw Error('Expected benchmark, audit, limits or compare and a file')
  console.log(JSON.stringify(result))
  if(result.failures?.length||result.usable===false)process.exitCode=1
}catch(error){
  console.error(error.message)
  process.exitCode=2
}
