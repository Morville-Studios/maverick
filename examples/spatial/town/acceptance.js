// Validate timing evidence only. A JSON document cannot certify hardware or comfort.
export function nativeTimingIssues(session){
  const errors=[]
  const {aggregate:m,changes=[]}=session
  const require=(ok,label)=>{if(!ok)errors.push(label)}
  require(session.completed&&!session.error&&!session.interrupted,'Need a completed, uninterrupted session')
  require(session.preset==='auto'&&changes.length>0&&changes.every(c=>
    c.drawn>0&&c.preset==='auto'&&c.direct&&c.scale===1&&c.comparison===null&&c.capabilities?.backend==='webgl2'&&
    c.eyes?.length===2&&['left','right'].every(side=>c.eyes.some(e=>e.eye===side&&e.width>0&&e.height>0&&
      e.width===e.renderWidth&&e.height===e.renderHeight))),'Need Normal play in Auto at native size in both eyes')
  require(changes.reduce((n,c)=>n+c.drawn,0)===session.drawn&&changes.every(c=>c.initialActors===3&&c.minActors===3&&c.maxActors===3),
    'Need original three walkers and complete segments')
  require(Number.isFinite(m?.elapsedMs)&&m.elapsedMs>=300000,'Need five continuous minutes')
  require(m?.ratesHz?.length===1&&m.ratesHz[0]===72&&m.unknownRate===0,'Need observed 72 Hz throughout')
  const frames=m?.intervalMs?.count,missed=m?.estimatedMissed
  require(m?.dropped===0&&frames>0&&frames===session.drawn-1&&m.cpuMs?.count===frames&&
    m.draws?.count===frames&&m.triangles?.count===frames,'Missing frame measurements')
  require(Number.isInteger(missed)&&missed>=0&&missed/(frames+missed)<=.01&&
    frames>=.99*m.elapsedMs*72/1000,'Estimated missed refreshes exceed 1% or cadence is inconsistent')
  return errors
}

export function reviewTown(report,expected='original'){
  const sessions=report.sessions??[]
  const normal=sessions.filter(s=>s.completed&&!s.error&&s.changes?.length&&s.changes.every(c=>c.comparison===null))
  const actions=new Set(normal.flatMap(s=>s.actions??[]))
  const issues=[]
  if((report.modelSet??'original')!==expected||sessions.some(s=>s.changes?.some(c=>(c.modelSet??'original')!==expected)))
    issues.push('Expected '+expected+' models throughout')
  if(expected==='adaptive'&&!report.adaptive?.history?.length)issues.push('Missing model history')
  if(!report.headsetAndFirmware?.trim()||!report.agent)issues.push('Missing headset, firmware or browser')
  if(!['celia','amara','rowan'].every(id=>/^[a-f0-9]{64}$/.test(report.assetSHA256?.[id+'.glb'])))issues.push('Missing asset hashes')
  if(normal.length<3)issues.push('Need three completed Normal play entries and exits')
  for(const action of ['head','turn','teleport','pickup','release','npc'])
    if(!actions.has(action))issues.push('Missing interaction '+action)
  const timing=sessions.map(nativeTimingIssues)
  if(!timing.some(errors=>errors.length===0))issues.push('No qualifying native timing run')
  return {issues,timing,physicalReview:'Required separately on the original standalone PICO 4'}
}
