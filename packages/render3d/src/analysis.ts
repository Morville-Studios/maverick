export * from './game-audit.js'
export * from './requirement-comparison.js'
export * from './device-confidence.js'
export * from './frame-budget.js'
export * from './preview-budgets.js'
export * from './game-benchmark.js'
export {inspectScenery3D} from './static-batches.js'
import {profileOf,type DeviceProfile,type DeviceGrade,deviceGrades,deviceResources,type DeviceResource} from './device-score.js'

export const metricUnits=Object.freeze({
  download:'bytes',memory:'bytes',triangles:'count',draws:'count',actors:'count',stalls:'count',
  startup:'ms',cpu:'ms',gpu:'ms',frame50:'ms',frame95:'ms',frame99:'ms',kernel:'ms'
} as const)
export type Metric=keyof typeof metricUnits
export type Limits=Partial<Record<Metric,number>>
export type Measurement={unit:'bytes'|'ms'|'count',value:number|null,reason?:string}
export type ResourceEvidence={grade:DeviceGrade|null,confidence:'verified'|'provisional'|'unknown',reason?:string}
export interface GameReport {
  version:1
  engine:string
  build:string
  assets:string
  fixture:string
  profile:DeviceProfile
  scenario:string
  preset:string
  seed:number
  tickHz:number
  durationMs:number
  samples:number
  outcome:'passed'|'failed'|'incomplete'|'cancelled'
  raw:string[]
  resources:Record<DeviceResource,ResourceEvidence>
  metrics:Partial<Record<Metric,Measurement>>
  limits:Limits
  replay?:{tick:number,phase:string,traceId?:string,differences:string[],scene?:string|null,
    status?:'completed'|'blocked'|'interrupted'|'closed',consumed?:boolean,reason?:string}
  /** Omit exception text, stacks and project state from portable reports. */
  failure?:'exception'|'aborted'
  findings?:ReturnType<typeof import('./game-audit.js').auditGame>
}

function valid(test:unknown,field:string):asserts test{
  if(!test)throw new RangeError('Invalid report '+field)
}
function record(value:unknown,keys:readonly string[]){
  valid(value&&typeof value==='object'&&!Array.isArray(value)&&
    Object.keys(value).every(k=>keys.includes(k)),'fields')
}
const label=(s:unknown)=>typeof s==='string'&&s.length<=256&&s.trim().length>0
const count=(n:number)=>Number.isSafeInteger(n)&&n>=0
const cost=(n:number)=>Number.isFinite(n)&&n>=0
const names=Object.keys(metricUnits) as Metric[]
export function validateLimits(limits:Limits){
  record(limits,names)
  for(const [key,n] of Object.entries(limits))valid(cost(n),key)
}

/** Only declared metadata and scalar observations cross the report boundary. */
export function validateGameReport(value:unknown):GameReport{
  const r=structuredClone(value) as GameReport
  const ids=['engine','build','assets','fixture','scenario','preset'] as const
  record(r,[...ids,'version','profile','seed','tickHz','durationMs','samples','outcome','raw','resources','metrics','limits','replay','failure','findings'])
  valid(r.version===1&&ids.every(k=>label(r[k])),'identity')
  record(r.profile,['mode','backend','width','height','hz'])
  r.profile=profileOf(r.profile)
  valid(count(r.seed)&&cost(r.tickHz)&&r.tickHz>0&&cost(r.durationMs)&&count(r.samples),'capture')
  valid(['passed','failed','incomplete','cancelled'].includes(r.outcome),'outcome')
  valid(Array.isArray(r.raw)&&r.raw.length<=128&&r.raw.every(label),'references')
  if(r.outcome==='passed')valid(r.samples&&r.raw.length,'evidence')
  record(r.resources,deviceResources)
  for(const key of deviceResources){
    const e=r.resources[key]
    record(e,['grade','confidence','reason'])
    valid(['verified','provisional','unknown'].includes(e.confidence)&&
      (e.grade===null?e.confidence==='unknown':deviceGrades.includes(e.grade)&&e.confidence!=='unknown')&&
      (e.reason===undefined?e.confidence==='verified':label(e.reason)),key)
    if(e.confidence==='verified')valid(r.samples>=30&&r.durationMs>0&&r.outcome==='passed'&&!r.replay,'verified evidence')
  }
  record(r.metrics,names)
  for(const key of Object.keys(r.metrics) as Metric[]){
    const m=r.metrics[key]!
    record(m,['value','unit','reason'])
    valid(m.unit===metricUnits[key]&&(m.value===null?label(m.reason):
      (m.unit==='ms'?cost(m.value):count(m.value))&&m.reason===undefined),key)
  }
  validateLimits(r.limits)
  if(r.failure!==undefined)valid((r.failure==='exception'&&r.outcome==='failed')||
    (r.failure==='aborted'&&r.outcome==='cancelled'),'failure')
  if(r.findings!==undefined){
    valid(Array.isArray(r.findings),'findings')
    const fields=['location','kind','evidence','recommendation'] as const
    for(const finding of r.findings){
      record(finding,fields)
      valid(fields.every(key=>label(finding[key])),'finding')
    }
  }
  if(r.replay!==undefined){
    const step=r.replay
    record(step,['tick','phase','traceId','differences','scene','status','consumed','reason'])
    valid(count(step.tick)&&label(step.phase)&&(step.traceId===undefined||label(step.traceId))&&
      (step.scene==null||label(step.scene))&&(step.reason===undefined||label(step.reason))&&
      (step.status===undefined||['completed','blocked','interrupted','closed'].includes(step.status))&&
      (step.consumed===undefined||typeof step.consumed==='boolean')&&
      Array.isArray(step.differences)&&step.differences.length<=16&&step.differences.every(label),'replay')
  }
  return r
}

export function compareGameReports(before:GameReport,after:GameReport,reference=false){
  const a=validateGameReport(before),b=validateGameReport(after)
  const identity=['fixture','scenario','preset','seed','tickHz'] as const
  valid(identity.every(k=>a[k]===b[k])&&JSON.stringify(a.profile)===JSON.stringify(b.profile),'fixture or profile mismatch')
  const game=a.build!==b.build||a.assets!==b.assets,engine=a.engine!==b.engine
  valid(!reference||(!game&&!engine),'stale reference')
  valid(!!a.replay===!!b.replay,'debug mode mismatch')
  const change=game&&engine?'confounded':game?'game':engine?'engine':'repeat'
  const deltas=names.filter(k=>a.metrics[k]||b.metrics[k]).map(metric=>{
    const x=a.metrics[metric]?.value,y=b.metrics[metric]?.value
    const delta=x==null||y==null?null:y-x
    return {metric,unit:metricUnits[metric],delta,percent:delta===null||!x?null:100*delta/x}
  })
  return {change,deltas,usable:change!=='confounded'&&a.outcome==='passed'&&b.outcome==='passed'}
}

const improve:Record<Metric,string>={
  download:'Stream optional assets',memory:'Limit resident tiers',triangles:'Supply model tiers',
  draws:'Review batchScenery3D',actors:'Review actor relevance',stalls:'Prepare shaders before first use',
  startup:'Defer optional downloads',cpu:'Inspect RuntimeTrace spans',gpu:'Review timed passes',
  frame50:'Profile steady work',frame95:'Inspect slow frames',frame99:'Inspect outliers',kernel:'Compare matched kernels'
}

export function checkGameLimits(report:GameReport,qualified=false){
  const r=validateGameReport(report)
  const failures:string[]=[]
  if(r.outcome!=='passed')failures.push(r.scenario+' '+r.outcome)
  for(const metric of Object.keys(r.limits) as Metric[]){
    const actual=r.metrics[metric]?.value,limit=r.limits[metric]!
    const reason=r.replay?'debugger capture':metricUnits[metric]==='ms'&&!qualified?'qualified runner required':
      actual==null?'missing measurement':actual>limit?actual+' > '+limit:null
    if(reason)failures.push([r.scenario,metric,reason,improve[metric]].join(' · '))
  }
  return failures
}
