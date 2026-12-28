import {deriveDeviceRatings,deviceGrades,deviceResources,profileOf,validateDeviceRequirements,
  type DeviceScore,type DeviceDemand,type DeviceRatings} from './device-score.js'
import {metricUnits,validateGameReport,checkGameLimits,type GameReport,type Metric,type Limits} from './analysis.js'

export const gameScenarios=Object.freeze(['menu','cold-start','typical','densest','combat','effects','traversal','transitions','extended'] as const)
type Scenario=typeof gameScenarios[number]
type Identity=Pick<GameReport,'engine'|'build'|'assets'|'fixture'|'profile'|'seed'|'tickHz'>
export interface GameCapture {
  raw:string[]
  outcome:GameReport['outcome']
  framesMs:readonly number[]
  cpuMs?:readonly number[]
  gpuMs?:readonly number[]
  peaks:Partial<Record<'memory'|'draws'|'triangles'|'actors'|'stalls'|'startup'|'download',number>>
}
export interface BenchmarkPlan extends Identity {
  limits:Limits
  omit?:Partial<Record<Scenario,string>>
  run:(scenario:Scenario,preset:string)=>GameCapture|Promise<GameCapture>
  calibration?:(preset:string)=>Promise<DeviceScore>|DeviceScore
  /** Read the ReplaySession.last receipt after the scenario, even if run threw.
   * Tag RuntimeDiagnostics with the same session tick before each next(). */
  replay?:(scenario:Scenario,preset:string)=>{
    step:Omit<NonNullable<GameReport['replay']>,'traceId'|'differences'>|undefined
    trace?:{timeline():{spans:readonly {tick:number,id:string}[]}}
    differences?:readonly string[]
  }
}
function replayEvidence(plan:BenchmarkPlan,scenario:Scenario,preset:string):GameReport['replay']{
  if(!plan.replay)return
  const {step,trace,differences=[]}=plan.replay(scenario,preset)
  const {tick,phase,scene,status,reason,consumed}=step??{tick:0,phase:'none'}
  const traceId=trace?.timeline().spans.find(span=>span.tick===tick)?.id
  const evidence:NonNullable<GameReport['replay']>={tick,phase,differences:differences.slice(0,16).map(d=>d.slice(0,256))}
  if(scene!==undefined)evidence.scene=scene
  if(status!==undefined)evidence.status=status
  if(reason!==undefined)evidence.reason=reason
  if(consumed!==undefined)evidence.consumed=consumed
  if(traceId!==undefined)evidence.traceId=traceId
  return evidence
}
function percentile(series:readonly number[],q:number){
  return [...series].sort((a,b)=>a-b)[Math.ceil(series.length*q)-1]
}
function captureReport(plan:BenchmarkPlan,scenario:Scenario,preset:string,c:GameCapture,score?:DeviceScore,failure?:GameReport['failure']){
  const {engine,build,assets,fixture,seed,tickHz,profile,limits}=plan
  const replay=replayEvidence(plan,scenario,preset)
  const {framesMs,cpuMs=[],gpuMs=[]}=c
  const samples=framesMs.length
  for(const values of [framesMs,cpuMs,gpuMs]){
    if(!Array.isArray(values)||values.some(n=>!Number.isFinite(n)||n<0||(values===framesMs&&!n)))
      throw RangeError('Invalid timing series')
  }
  const metrics:GameReport['metrics']={}
  function observe(name:Metric,value?:number){
    const unit=metricUnits[name]
    metrics[name]=value===undefined?{unit,value:null,reason:'No complete measurement'}:{unit,value}
  }
  for(const key of ['memory','actors','draws','triangles','startup','download','stalls'] as const)observe(key,c.peaks[key])
  observe('cpu',samples===cpuMs.length?percentile(cpuMs,.95):undefined)
  observe('gpu',samples===gpuMs.length?percentile(gpuMs,.95):undefined)
  observe('frame50',percentile(framesMs,.5))
  observe('frame95',percentile(framesMs,.95))
  observe('frame99',percentile(framesMs,.99))
  const outcome=c.outcome==='passed'&&(samples<30||!c.raw.length||Object.values(metrics).some(m=>m.value===null))?'incomplete':c.outcome
  let ratings:DeviceRatings|undefined,reason='Missing calibration or incomplete scenario'
  if(score&&!replay&&outcome==='passed'){
    const demand:DeviceDemand={profile,framesMs,cpuMs,gpuMs,bytes:c.peaks.memory!}
    try{ratings=deriveDeviceRatings(score,demand)}
    catch(error){reason=String(error)}
  }
  const resources={} as GameReport['resources']
  for(const resource of deviceResources)resources[resource]=ratings?
    {grade:ratings[resource],confidence:'provisional',reason:'Requires repeat calibration and review'}:
    {grade:null,confidence:'unknown',reason}
  return validateGameReport({version:1,engine,build,assets,fixture,seed,tickHz,profile,limits,preset,
    scenario,raw:c.raw,samples,outcome,metrics,resources,durationMs:framesMs.reduce((n,t)=>n+t,0),
    ...(replay?{replay}:{}),...(failure?{failure}:{})})
}

/** The project drives the same deterministic game on each call. No IDE is required. */
export async function benchmarkGame(plan:BenchmarkPlan,preset:string,only?:string,qualified=false){
  const profile=profileOf(plan.profile)
  if(!preset?.trim()||only!==undefined&&!gameScenarios.some(s=>s===only))throw RangeError('Invalid selection')
  for(const [key,why] of Object.entries(plan.omit??{})){
    if(!gameScenarios.some(s=>s===key)||typeof why!=='string'||!why.trim())throw RangeError('Explain each omission')
  }
  const required=gameScenarios.filter(s=>!plan.omit?.[s])
  const selected=required.filter(s=>only===undefined||s===only)
  if(!selected.length)throw RangeError('No selected scenarios')
  const calibration=plan.replay?undefined:await plan.calibration?.(preset)
  const reports:GameReport[]=[],failures:string[]=[]
  for(const scenario of selected){
    let capture:GameCapture,failure:GameReport['failure']
    try{capture=await plan.run(scenario,preset)}
    catch(error){
      const cancelled=error instanceof Error&&error.name==='AbortError'
      failure=cancelled?'aborted':'exception'
      capture={outcome:cancelled?'cancelled':'failed',framesMs:[],raw:[],peaks:{}}
    }
    const report=captureReport(plan,scenario,preset,capture,calibration,failure)
    failures.push(...checkGameLimits(report,qualified))
    reports.push(report)
  }
  const peaks:Partial<Record<Metric,{value:number,scenario:string}>>={}
  for(const report of reports)for(const name of Object.keys(report.metrics) as Metric[]){
    const value=report.metrics[name]?.value
    if(value!=null&&value>(peaks[name]?.value??-1))peaks[name]={value,scenario:report.scenario}
  }
  const complete=required.length===selected.length&&!failures.length
  const minimum={} as DeviceRatings
  const limiting:Partial<Record<keyof DeviceRatings,string>>={}
  for(const key of deviceResources){
    for(const report of reports){
      const grade=report.resources[key].grade
      if(grade===null){delete limiting[key];break}
      if(deviceGrades.indexOf(grade)>deviceGrades.indexOf(minimum[key])){
        minimum[key]=grade
        limiting[key]=report.scenario
      }
    }
  }
  const draft=complete&&deviceResources.every(k=>limiting[k])?
    validateDeviceRequirements({version:1,profiles:[{profile,minimum}]}):null
  return {reports,peaks,failures,complete,omitted:plan.omit??{},limiting,provisional:true,draft}
}
