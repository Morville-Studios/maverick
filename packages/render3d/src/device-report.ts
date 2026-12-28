import type {DeviceObservations3D} from './device-capabilities.js'
import {percentiles} from './device-times.js'
import {compareDevice,deviceMemoryBytes,deviceResources,gradeDevice,
  type DeviceRequirements,type DeviceScore} from './device-score.js'

/** Plain text for GameShell, a launcher or an accessible custom menu. */
export function describeDevice(input:DeviceScore,requirements?:DeviceRequirements,hints:DeviceObservations3D={}){
  if(input.version!==1)throw RangeError('Unsupported device score version')
  const score=gradeDevice(input.profile,input.samples)
  const match=requirements&&compareDevice(score,requirements)
  const {width,height,hz,backend,mode}=score.profile
  const details=[(mode==='vr'?'VR framebuffer':'Screen')+' · '+width+' × '+height+' · '+hz+' Hz · '+backend]
  const names={cpu:'CPU',graphics:'Graphics',memory:'Memory'}
  const show=(value?:boolean)=>value===undefined?'unknown':value?'available':'unavailable'
  details.push('Logical processors · '+(hints.logicalProcessors??'unknown')+' · approximate browser hint, not measured core use',
    'WebGL2 '+show(hints.webgl2)+' · WebGPU adapter '+show(hints.webgpu),
    'Texture compression · '+(hints.compression?.join(', ')||'none confirmed'),
    'Worker API '+show(hints.workers)+' · WebAssembly SIMD '+show(hints.simd))
  const timing=(label:string,values?:readonly number[],frames=false)=>{
    const p=percentiles(values,frames)
    if(p)details.push(label+' · '+values!.length+' samples · p95 '+p.p95.toFixed(2)+' ms · p99 '+p.p99.toFixed(2)+' ms')
    return !!p
  }
  for(const resource of deviceResources){
    const grade=score.ratings[resource],limit=score.limits[resource]
    let line=names[resource]+' · '+(grade??(limit==='failed'?'Below F':'Unverified'))
    if(grade&&limit==='unverified')line+=' or higher'
    if(match?.minimum)line+=' · needs '+match.minimum[resource]
    if(match?.recommended)line+=' · recommended '+match.recommended[resource]
    if(match?.below.includes(resource))line+=' · below minimum'
    if(match?.unverified.includes(resource))line+=' · unverified for this game'
    details.push(line)
    const sample=score.samples.find(s=>s.resource===resource&&s.grade===(grade??'F'))
    if(sample){
      timing('Frame delivery at '+sample.grade,sample.framesMs,true)
      if(resource==='cpu')timing('CPU updates',sample.cpuMs)
      if(resource==='graphics'&&!timing(backend==='webgpu'?'GPU pass timestamps':'GPU queries',sample.gpuMs))
        details.push('Graphics uses frame delivery. Separate GPU timing unavailable or fewer than 30 valid samples.')
    }
  }
  const memory=score.ratings.memory
  if(memory)details.push('Tested working set '+deviceMemoryBytes(memory)/1024**2+' MiB. Available RAM and video memory are unknown.')
  else details.push('Working set unverified. Available RAM and video memory are unknown.')
  if(!score.samples.some(s=>s.resource==='graphics'&&s.grade==='F'))
    details.push('Graphics uses frame delivery. Separate GPU timing unavailable.')
  const asset=hints.asset
  details.push(asset&&Number.isFinite(asset.ms)&&asset.ms>=0?
    'Asset processing · '+asset.operation+' · '+asset.ms.toFixed(2)+' ms · separate from grades':
    'Asset processing · no measurement supplied · separate from grades')
  if(match?.below.includes('graphics'))details.push('Try Performance or a lower resolution and retest.')
  if(match?.below.includes('cpu'))details.push('Try fewer characters or less simulation work.')
  if(match?.below.includes('memory'))details.push('Try smaller assets or close other apps and retest.')
  const summary=!match?'Device Score · A is highest':{
    recommended:'Meets recommended grades',
    minimum:'Meets minimum grades',
    below:'Below minimum · play may stutter',
    unverified:'Unverified for this game at these settings'
  }[match.status]
  return {summary,details}
}
