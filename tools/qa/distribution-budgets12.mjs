import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

// Frozen 1.1.0 measurements and approved growth in docs/benchmarks/distribution12.md.
export const baselineBytes=Object.freeze({archive:850994,installed:3425860,blank:641482,room:781798})
export const byteLimits=Object.freeze(Object.fromEntries(Object.entries(baselineBytes).map(([metric,bytes])=>
  [metric,Math.floor(bytes*(metric==='archive'||metric==='installed'?110:105)/100)])))

export function checkBytes(metric,bytes){
  const limit=byteLimits[metric]
  assert(Number.isSafeInteger(limit)&&Number.isSafeInteger(bytes)&&bytes>0,'Missing distribution measurement: '+metric)
  assert(bytes<=limit,`${metric} exceeds ${limit} bytes (measured ${bytes})`)
  return bytes
}

export function packageBytes(archivePath,packageDir){
  const archive=fs.statSync(archivePath).size
  const installed=fs.readdirSync(packageDir,{recursive:true}).reduce((sum,file)=>{
    const stat=fs.statSync(path.join(packageDir,file))
    return sum+(stat.isFile()?stat.size:0)
  },0)
  return {archive,installed}
}
