import {deviceGrades,deviceResources,gradeDevice,profileOf,compareDevice,validateDeviceRequirements,stableDeviceFrames,
  type DeviceGrade,type DeviceResource,type DeviceProfile,type DeviceScore,type DeviceRequirements} from './device-score.js'

export interface RepeatRun {score:DeviceScore,interruption?:string}
function same(a:DeviceProfile,b:DeviceProfile){
  return JSON.stringify(profileOf(a))===JSON.stringify(profileOf(b))
}

/** Recompute grades from measurements. Hidden or interrupted captures are never silently dropped. */
export function deviceConfidence(profile:DeviceProfile,runs:readonly RepeatRun[]){
  profile=profileOf(profile)
  const interruptions:string[]=[]
  const scores=Array.from(runs,run=>{
    if(!run?.score)throw RangeError('Missing calibration run')
    const {score,interruption}=run
    if(score.version!==1||!same(score.profile,profile))throw RangeError('Incomparable calibration')
    if(interruption!==undefined)interruptions.push(interruption||'interrupted')
    return gradeDevice(profile,score.samples)
  })
  const resources={} as Record<DeviceResource,{low:DeviceGrade|null,high:DeviceGrade|null,
    samples:number,disagreement:boolean,incomplete:boolean}>
  for(const r of deviceResources){
    const grades=scores.map(s=>s.ratings[r]).filter(g=>g!==null).sort((a,b)=>deviceGrades.indexOf(a)-deviceGrades.indexOf(b))
    const samples=scores.flatMap(s=>s.samples.filter(v=>v.resource===r))
    const incomplete=grades.length!==scores.length||scores.length<5||!!interruptions.length||
      (r==='graphics'&&samples.some(s=>!s.gpuMs||s.gpuMs.length<30))
    resources[r]={low:grades[0]??null,high:grades.at(-1)??null,disagreement:grades[0]!==grades.at(-1),
      samples:samples.reduce((n,s)=>n+s.framesMs.length,0),incomplete}
  }
  return {runs:runs.length,interruptions,resources,consistent:deviceResources.every(r=>!resources[r].disagreement&&!resources[r].incomplete)}
}

export interface SustainedRun {
  profile:DeviceProfile
  /** Each window contains consecutive presentation intervals covering one minute. */
  minutes:readonly (readonly number[])[]
  interruptions:readonly string[]
}
export function sustainedDeviceRun(run:SustainedRun){
  const {hz}=profileOf(run.profile)
  if(!Array.isArray(run.interruptions)||Array.from(run.interruptions).some(v=>typeof v!=='string'||!v.trim())||
    !Array.isArray(run.minutes))throw RangeError('Invalid sustained capture')
  const stats=(values:readonly number[])=>{
    if(!values.length)throw RangeError('Missing frame intervals')
    const sorted=[...values].sort((a,b)=>a-b)
    const p95=sorted[Math.ceil(values.length*.95)-1],p99=sorted[Math.ceil(values.length*.99)-1]
    return {p95,p99,samples:values.length,pass:stableDeviceFrames({p95,p99},1000/hz)}
  }
  // Array.map and every skip holes. A missing minute must never count as measured.
  const minutes=Array.from(run.minutes,values=>{
    if(!Array.isArray(values)||!values.length)throw RangeError('Invalid minute')
    let duration=0
    for(const n of values){
      if(!Number.isFinite(n)||n<=0)throw RangeError('Invalid frame interval')
      if(duration>=60000)throw RangeError('Expected one minute')
      duration+=n
    }
    if(duration<60000)throw RangeError('Expected one minute')
    return stats(values)
  })
  const complete=minutes.length>=15&&!run.interruptions.length
  return {minutes,first:complete?stats(run.minutes.slice(0,3).flat()):null,
    last:complete?stats(run.minutes.slice(-3).flat()):null,complete,pass:complete&&minutes.every(m=>m.pass)}
}

export interface GamePreset {
  quality:'performance'|'balanced'|'quality'
  resolution:'low'|'medium'|'high'
  requirements:DeviceRequirements
}
export interface GamePresets {
  version:1
  build:string
  calibration:string
  presets:GamePreset[]
}
const id=(p:GamePreset)=>p.quality+'/'+p.resolution
export function validateGamePresets(value:GamePresets):GamePresets{
  if(value?.version!==1||typeof value.build!=='string'||!value.build.trim()||
    typeof value.calibration!=='string'||!value.calibration.trim()||!Array.isArray(value.presets)||!value.presets.length)
    throw RangeError('Invalid preset document')
  const seen=new Set<string>()
  const presets=Array.from(value.presets,p=>{
    if(!p||!['performance','balanced','quality'].includes(p.quality)||!['low','medium','high'].includes(p.resolution)||seen.has(id(p)))
      throw RangeError('Invalid or duplicate preset')
    seen.add(id(p))
    return {quality:p.quality,resolution:p.resolution,requirements:validateDeviceRequirements(p.requirements)}
  })
  return {version:1,build:value.build,calibration:value.calibration,presets}
}

/** Bind results to the current session. The caller decides whether to apply a suggestion. */
export function chooseGamePreset(doc:GamePresets,session:{build:string,calibration:string,
  runs:ReadonlyMap<string,readonly RepeatRun[]>,sustained?:ReadonlyMap<string,SustainedRun>}){
  const manifest=validateGamePresets(doc)
  if(manifest.build!==session.build||manifest.calibration!==session.calibration)throw RangeError('Stale session')
  const results=manifest.presets.map(p=>{
    const preset=id(p),runs=session.runs.get(preset)
    if(!runs?.length)return {preset,status:'unverified' as const,reason:'No matching measurements'}
    const confidence=deviceConfidence(runs[0].score.profile,runs)
    const comparison=compareDevice(runs[0].score,p.requirements)
    const trace=session.sustained?.get(preset)
    if(trace){
      if(!same(trace.profile,runs[0].score.profile))throw RangeError('Incomparable sustained profile')
      const sustained=sustainedDeviceRun(trace)
      if(!sustained.pass)return {preset,status:'unverified' as const,confidence,sustained,
        reason:sustained.complete?'Sustained frame budget missed':'Sustained measurement incomplete'}
    }
    if(!confidence.consistent)return {preset,status:'unverified' as const,reason:'Incomplete or inconsistent repeats',confidence}
    return {preset,...comparison,confidence}
  })
  // The manifest lists the developer's preferred presets first.
  const suggestion=results.find(x=>x.status==='recommended')??results.find(x=>x.status==='minimum')
  return {results,suggestion:suggestion?.preset??null,playAnyway:true}
}

/** Aggregate outcomes only from held-out runs that have both prediction and actual evidence. */
export function calibrationErrors(cases:readonly {profile:DeviceProfile,prediction:boolean|null,actual:boolean|null}[]){
  const groups=new Map<string,{profile:DeviceProfile,samples:number,falsePass:number,falseFail:number,unknown:number}>()
  for(const row of cases){
    for(const value of [row.prediction,row.actual]){
      if(value!=null&&typeof value!=='boolean')throw RangeError('Invalid calibration outcome')
    }
    const profile=profileOf(row.profile),key=JSON.stringify(profile)
    const totals=groups.get(key)??{profile,samples:0,falsePass:0,falseFail:0,unknown:0}
    totals.samples++
    if(row.actual==null||row.prediction==null)totals.unknown++
    else if(row.prediction&&!row.actual)totals.falsePass++
    else if(!row.prediction&&row.actual)totals.falseFail++
    groups.set(key,totals)
  }
  return [...groups.values()]
}
