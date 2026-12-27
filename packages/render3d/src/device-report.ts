import {compareDevice,deviceMemoryBytes,deviceResources,gradeDevice,
  type DeviceRequirements,type DeviceScore} from './device-score.js'

/** Plain text for GameShell, a launcher or an accessible custom menu. */
export function describeDevice(input:DeviceScore,requirements?:DeviceRequirements){
  if(input.version!==1)throw RangeError('Unsupported device score version')
  const score=gradeDevice(input.profile,input.samples)
  const match=requirements&&compareDevice(score,requirements)
  const {width,height,hz,backend,mode}=score.profile
  const details=[(mode==='vr'?'VR framebuffer':'Screen')+' · '+width+' × '+height+' · '+hz+' Hz · '+backend]
  const names={cpu:'CPU',graphics:'Graphics',memory:'Memory'}
  for(const resource of deviceResources){
    const grade=score.ratings[resource],limit=score.limits[resource]
    let line=names[resource]+' · '+(grade??(limit==='failed'?'Below F':'Unverified'))
    if(grade&&limit==='unverified')line+=' or higher'
    if(match?.minimum)line+=' · needs '+match.minimum[resource]
    if(match?.recommended)line+=' · recommended '+match.recommended[resource]
    if(match?.below.includes(resource))line+=' · below minimum'
    if(match?.unverified.includes(resource))line+=' · unverified for this game'
    details.push(line)
  }
  const memory=score.ratings.memory
  if(memory)details.push('Tested working set '+deviceMemoryBytes(memory)/1024**2+' MiB. Available RAM and video memory are unknown.')
  if(!score.samples.some(s=>s.resource==='graphics'&&s.gpuMs))
    details.push('Graphics uses frame delivery. Separate GPU timing unavailable.')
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
