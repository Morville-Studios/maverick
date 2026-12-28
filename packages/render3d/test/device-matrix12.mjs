import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const dist=process.env.MAVERICK_RENDERER_DIST
const {calibrationErrors,profileOf,sustainedDeviceRun}=await import(
  dist?pathToFileURL(resolve(dist,'compatibility.js')):'../dist/compatibility.js')

// A v1 screen profile alone cannot distinguish a phone from a desktop.
// Keep these QA labels outside the public score and preserve absent trials.
export function reviewMatrix(plan,observations){
  if(!Array.isArray(plan)||!plan.length||!Array.isArray(observations))throw Error('Missing matrix')
  const runs=new Map(),seen=new Set(),groups=new Map()
  for(const run of observations){
    if(runs.has(run.id))throw Error('Duplicate observation')
    runs.set(run.id,run)
  }
  const details=[]
  for(const row of plan){
    const {id,platform,limit,preset,prediction}=row
    const profile=profileOf(row.profile)
    if(typeof id!=='string'||!id.trim()||seen.has(id))throw Error('Invalid or duplicate trial')
    seen.add(id)
    if(!['desktop','mobile','immersive'].includes(platform)||(platform==='immersive')!==(profile.mode==='vr')||
      !['cpu','graphics','memory'].includes(limit)||typeof preset!=='string'||!preset.trim()||
      !(prediction===null||typeof prediction==='boolean'))throw Error('Invalid planned trial')
    const run=runs.get(id)
    if(run&&(run.platform!==platform||run.limit!==limit||run.preset!==preset||
      JSON.stringify(profileOf(run.trace.profile))!==JSON.stringify(profile)))throw Error('Mismatched observation '+id)
    const result=run?sustainedDeviceRun(run.trace):null
    const actual=result?.complete?result.pass:null
    details.push({id,prediction,actual,interruptions:run?.trace.interruptions,result})
    const key=JSON.stringify([platform,limit,preset,profile])
    if(!groups.has(key))groups.set(key,{platform,limit,preset,cases:[]})
    groups.get(key).cases.push({profile,prediction,actual})
  }
  for(const id of runs.keys())if(!seen.has(id))throw Error('Unplanned observation')
  const counts=Array.from(groups.values(),({platform,limit,preset,cases})=>
    ({platform,limit,preset,...calibrationErrors(cases)[0]}))
  return {counts,details}
}

if(process.argv[1]&&resolve(process.argv[1])===import.meta.filename){
  const [plan,runs]=process.argv.slice(2).map(file=>JSON.parse(readFileSync(file,'utf8')))
  const report=reviewMatrix(plan,runs)
  console.log(JSON.stringify(report,null,2))
  if(report.counts.some(row=>row.falsePass||row.unknown))process.exitCode=1
}
