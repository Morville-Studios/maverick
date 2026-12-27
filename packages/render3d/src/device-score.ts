/** Version 1 compares only results from the same display, backend and cadence. */
export const deviceGrades=Object.freeze(['F','E','D','C','B','A'] as const)
export const deviceResources=Object.freeze(['cpu','graphics','memory'] as const)
export type DeviceGrade=typeof deviceGrades[number]
export type DeviceResource=typeof deviceResources[number]
export type DeviceRatings=Record<DeviceResource,DeviceGrade>
export interface DeviceProfile {
  mode:'pc'|'vr'
  backend:'webgl2'|'webgpu'
  width:number
  height:number
  hz:number
}
export interface DeviceSample {
  resource:DeviceResource
  grade:DeviceGrade
  /** Presentation intervals after warm-up. */
  framesMs:readonly number[]
  /** CPU update work and optional asynchronous GPU timings. */
  cpuMs?:readonly number[]
  gpuMs?:readonly number[]
  /** Live incremental working set for this stage. */
  bytes?:number
}
export interface DeviceScore {
  version:1
  profile:DeviceProfile
  /** Last contiguous success. Null means even F has no passing observation. */
  ratings:Record<DeviceResource,DeviceGrade|null>
  /** 'failed' applies to the next higher grade, or F if ratings is null. */
  limits:Record<DeviceResource,'failed'|'unverified'|'complete'>
  samples:DeviceSample[]
}
export interface DeviceRequirements {
  version:1
  profiles:readonly {profile:DeviceProfile,minimum:DeviceRatings,recommended?:DeviceRatings}[]
}
export interface DeviceComparison {
  status:'recommended'|'minimum'|'below'|'unverified'
  below:DeviceResource[]
  unverified:DeviceResource[]
  minimum?:DeviceRatings
  recommended?:DeviceRatings
}

function object(value:unknown):value is Record<string,unknown>{
  return typeof value==='object'&&value!==null&&!Array.isArray(value)
}
function positive(value:unknown):value is number{
  return typeof value==='number'&&Number.isSafeInteger(value)&&value>0
}
function profileOf(value:unknown):DeviceProfile{
  if(!object(value))throw RangeError('Invalid device profile')
  const {mode,backend,width,height,hz}=value
  if((mode!=='pc'&&mode!=='vr')||(backend!=='webgl2'&&(backend!=='webgpu'||mode==='vr'))||
    !positive(width)||!positive(height)||typeof hz!=='number'||!Number.isFinite(hz)||hz<=0||!Number.isFinite(1000/hz))
    throw RangeError('Invalid device profile')
  return {mode,backend,width,height,hz}
}
function key(p:DeviceProfile){return [p.mode,p.backend,p.width,p.height,p.hz].join('/')}
function rank(value:unknown){
  const n=deviceGrades.findIndex(g=>g===value)
  if(n<0)throw RangeError('Invalid device grade')
  return n
}
function ratingsOf(value:unknown):DeviceRatings{
  if(!object(value))throw RangeError('Invalid device ratings')
  const {cpu,graphics,memory}=value
  return {cpu:deviceGrades[rank(cpu)],graphics:deviceGrades[rank(graphics)],memory:deviceGrades[rank(memory)]}
}

/** Parse an optional game tag. Multiple display settings may have their own targets. */
export function validateDeviceRequirements(value:unknown):DeviceRequirements{
  if(!object(value)||value.version!==1||!Array.isArray(value.profiles)||!value.profiles.length)
    throw RangeError('Invalid device requirements')
  const seen=new Set<string>()
  const profiles:DeviceRequirements['profiles'][number][]=[]
  for(const entry of value.profiles){
    if(!object(entry))throw RangeError('Invalid device requirement')
    const profile=profileOf(entry.profile),id=key(profile)
    if(seen.has(id))throw RangeError('Duplicate device profile')
    seen.add(id)
    const minimum=ratingsOf(entry.minimum)
    const recommended=entry.recommended===undefined?undefined:ratingsOf(entry.recommended)
    if(recommended&&deviceResources.some(r=>rank(recommended[r])<rank(minimum[r])))
      throw RangeError('Recommended grade below minimum')
    profiles.push(recommended?{profile,minimum,recommended}:{profile,minimum})
  }
  return {version:1,profiles}
}

/** Additional bytes exercised by a stage. Never a claim about total RAM or VRAM. */
export function deviceMemoryBytes(grade:DeviceGrade){return 2**(20+rank(grade))}

function percentiles(values:readonly number[]|undefined,interval=false){
  if(!Array.isArray(values)||values.length<30)return
  for(const v of values)if(!Number.isFinite(v)||v<0||(interval&&v===0))return
  const sorted=[...values].sort((a,b)=>a-b)
  return {p95:sorted[Math.ceil(sorted.length*.95)-1],p99:sorted[Math.ceil(sorted.length*.99)-1]}
}
function stable(frames:{p95:number,p99:number},budget:number){
  return frames.p95<=budget*1.15&&frames.p99<=budget*1.5
}

/** Stop a resource ladder on the first non-pass. Missing measurements never imply failure. */
export function assessDeviceSample(profile:DeviceProfile,sample:DeviceSample):'pass'|'fail'|'unverified'{
  const budget=1000/profileOf(profile).hz
  if(!deviceResources.includes(sample.resource))throw RangeError('Invalid device resource')
  rank(sample.grade)
  const frames=percentiles(sample.framesMs,true)
  if(!frames)return 'unverified'
  if(sample.resource==='memory'&&sample.bytes!==deviceMemoryBytes(sample.grade))return 'unverified'
  if(sample.resource==='cpu'){
    const cpu=percentiles(sample.cpuMs)
    if(!cpu)return 'unverified'
    if(cpu.p95>budget*.5)return 'fail'
  }
  if(sample.resource==='graphics'&&sample.gpuMs!==undefined){
    const gpu=percentiles(sample.gpuMs)
    if(!gpu)return 'unverified'
    if(gpu.p95>budget*.9)return 'fail'
  }
  return stable(frames,budget)?'pass':'fail'
}

export function gradeDevice(input:DeviceProfile,samples:readonly DeviceSample[]):DeviceScore{
  const profile=profileOf(input)
  const score:DeviceScore={version:1,profile,samples:[],
    ratings:{cpu:null,graphics:null,memory:null},
    limits:{cpu:'unverified',graphics:'unverified',memory:'unverified'}}
  if(!Array.isArray(samples)||samples.length>deviceGrades.length*deviceResources.length)
    throw RangeError('Invalid device samples')
  const seen=new Set<string>()
  for(const sample of samples){
    if(!sample||!deviceResources.includes(sample.resource))throw RangeError('Invalid device resource')
    const id=sample.resource+rank(sample.grade)
    if(seen.has(id))throw RangeError('Duplicate device sample')
    seen.add(id)
    score.samples.push(structuredClone(sample))
  }
  for(const resource of deviceResources){
    for(const grade of deviceGrades){
      const s=score.samples.find(v=>v.resource===resource&&v.grade===grade)
      if(!s)break
      const result=assessDeviceSample(profile,s)
      if(result==='fail')score.limits[resource]='failed'
      if(result!=='pass')break
      score.ratings[resource]=grade
      if(grade==='A')score.limits[resource]='complete'
    }
  }
  // CPU and memory share the lightest graphics scene. If that scene already
  // misses cadence, a late frame alone cannot establish either resource limit.
  if(score.limits.graphics==='failed'&&!score.ratings.graphics){
    if(score.limits.memory==='failed')score.limits.memory='unverified'
    if(score.limits.cpu==='failed'){
      const miss=score.samples.find(s=>s.resource==='cpu'&&assessDeviceSample(profile,s)==='fail')
      if((percentiles(miss?.cpuMs)?.p95??0)<=500/profile.hz)score.limits.cpu='unverified'
    }
  }
  return score
}

function measured(input:DeviceScore){
  if(input.version!==1)throw RangeError('Unsupported device score version')
  return gradeDevice(input.profile,input.samples)
}

/** Compare each resource separately. Never average away a bottleneck or reject a capped test. */
export function compareDevice(input:DeviceScore,requirements:DeviceRequirements):DeviceComparison{
  const score=measured(input)
  const match=validateDeviceRequirements(requirements).profiles.find(p=>key(p.profile)===key(score.profile))
  if(!match)return {status:'unverified',below:[],unverified:[...deviceResources]}
  const {minimum,recommended}=match
  const below:DeviceResource[]=[],unverified:DeviceResource[]=[]
  let meetsRecommended=!!recommended
  for(const r of deviceResources){
    const actual=score.ratings[r],n=actual===null?-1:rank(actual)
    if(n<rank(minimum[r]))(score.limits[r]==='failed'?below:unverified).push(r)
    if(recommended&&n<rank(recommended[r]))meetsRecommended=false
  }
  const status=below.length?'below':unverified.length?'unverified':meetsRecommended?'recommended':'minimum'
  return {status,below,unverified,minimum,recommended}
}

export interface DeviceDemand {
  profile:DeviceProfile
  framesMs:readonly number[]
  cpuMs:readonly number[]
  gpuMs:readonly number[]
  /** Peak additional resident working set, using the same accounting as the probe. */
  bytes:number
}

/** Calibrate one game preset against a benchmark run on the same device and session.
 * Repeat with the minimum and preferred presets. An unmeasured or excessive load
 * requires another calibration run and must not be published as a guessed grade. */
export function deriveDeviceRatings(input:DeviceScore,demand:DeviceDemand):DeviceRatings{
  const score=measured(input)
  if(key(score.profile)!==key(profileOf(demand.profile)))throw RangeError('Game and calibration profiles differ')
  const frames=percentiles(demand.framesMs,true)
  if(!frames||!stable(frames,1000/score.profile.hz)||!positive(demand.bytes))
    throw RangeError('Insufficient or unstable game capture')
  function required(resource:DeviceResource){
    const max=score.ratings[resource]
    const field=resource==='cpu'?'cpuMs':'gpuMs'
    const cost=resource==='memory'?demand.bytes:percentiles(demand[field])?.p95
    if(!cost||!max)throw RangeError('Missing game or benchmark measurements for '+resource)
    // A noisy lower tier may cost more than a higher one. Only count a tier
    // when it and all higher verified tiers cover the measured demand.
    let grade:DeviceGrade|undefined
    for(let i=rank(max);i>=0;i--){
      const tier=deviceGrades[i]
      const sample=score.samples.find(s=>s.resource===resource&&s.grade===tier)
      const measuredCost=resource==='memory'?sample?.bytes:percentiles(sample?.[field])?.p95
      if(!measuredCost||measuredCost<cost)break
      grade=tier
    }
    if(!grade)throw RangeError('Unverified benchmark coverage for '+resource)
    return grade
  }
  return {cpu:required('cpu'),graphics:required('graphics'),memory:required('memory')}
}
