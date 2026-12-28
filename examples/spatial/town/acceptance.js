// Validate timing evidence only. A JSON document cannot certify hardware or comfort.
const completed=run=>run.completed===true&&!run.error&&run.interrupted===false
const stereo=change=>Number.isSafeInteger(change.drawn)&&change.drawn>0&&
  change.stereoFrames===change.drawn&&!change.incompleteStereo&&
  Number.isFinite(change.firstStereoMs)&&change.firstStereoMs>=0

export function nativeTimingIssues(session){
  const errors=[]
  const {aggregate:m,changes=[]}=session
  const require=(ok,label)=>{if(!ok)errors.push(label)}
  require(completed(session),'Need a completed, uninterrupted session')
  require(session.preset==='auto'&&changes.length>0&&changes.every(c=>
    stereo(c)&&c.preset==='auto'&&c.direct===true&&c.scale===1&&c.comparison===null&&c.capabilities?.backend==='webgl2'&&
    c.eyes?.length===2&&['left','right'].every(side=>c.eyes.some(e=>e.eye===side&&e.width>0&&e.height>0&&
      e.width===e.renderWidth&&e.height===e.renderHeight))),'Need Normal play in Auto at native size in both eyes')
  require(changes.reduce((n,c)=>n+c.drawn,0)===session.drawn&&changes.every(c=>c.initialActors===3&&c.minActors===3&&c.maxActors===3),
    'Need original three walkers and complete segments')
  require(Number.isFinite(m?.elapsedMs)&&m.elapsedMs>=300000,'Need five continuous minutes')
  require(m?.ratesHz?.length===1&&m.ratesHz[0]===72&&m.unknownRate===0,'Need observed 72 Hz throughout')
  const frames=m?.intervalMs?.count,missed=m?.estimatedMissed
  require(m?.dropped===0&&frames>0&&frames===session.drawn-1&&m.cpuMs?.count===frames&&
    m.draws?.count===frames&&m.triangles?.count===frames,'Missing frame measurements')
  const expected=m?.elapsedMs*72/1000
  require(Number.isInteger(missed)&&missed>=0&&missed/(frames+missed)<=.01&&
    frames>=.99*expected&&frames<=1.01*expected,'Estimated missed refreshes exceed 1% or cadence is inconsistent')
  return errors
}

// Review three independent headset entries. A successful draw does not prove
// that a visible, nonblack image reached the operator or that no crash occurred.
function presetReview(sessions,preset){
  const scale=Number(preset)
  const runs=sessions.filter(s=>s.preset===preset)
  const failures=[]
  for(const [index,run] of runs.entries()){
    const [change]=run.changes??[]
    if(!completed(run)||run.changes?.length!==1||
      change?.preset!==preset||change.drawn!==run.drawn||!stereo(change)||
      change.direct!==false||change.scale!==scale||change.antialias!=='fxaa'||change.samples!==0||
      change.eyes?.length!==2||!['left','right'].every(side=>change.eyes.some(e=>
        e.eye===side&&e.width>0&&e.height>0&&e.renderWidth===Math.round(e.width*scale)&&
        e.renderHeight===Math.round(e.height*scale))))failures.push(index+1)
  }
  return {entries:runs.length,failures,drawEvidence:runs.length>=3&&!failures.length}
}

// Keep a denied hand request separate from an unknown grant list. Never pool
// presses across hands, restarts or input types to reach ten cycles.
export function reviewInput(sessions,mode){
  if(!['hands','controllers','fallback'].includes(mode))throw Error('Unknown input review')
  const hands=mode==='hands'
  const attempts=[]
  for(const [index,run] of sessions.entries()){
    const {requested,granted}=run.features??{}
    const offered=Array.isArray(requested)&&requested.includes('hand-tracking')
    const known=Array.isArray(granted)
    const enabled=known&&granted.includes('hand-tracking')
    const issues=[]
    if(!completed(run)||!run.changes?.length||!run.changes.every(c=>c.comparison===null&&stereo(c)))
      issues.push('Need uninterrupted stereo Normal play')
    if(!offered)issues.push('Missing hand request')
    if(hands&&!enabled)issues.push('Need confirmed hand grant')
    if(mode==='fallback'&&(!known||enabled))issues.push('Need confirmed absence of hand grant')
    if(!hands){
      for(const action of ['turn','teleport','pickup','release'])
        if(!run.actions?.includes(action))issues.push('Missing '+action)
    }
    for(const side of ['left','right']){
      const id=side+(hands?' hand':' controller')
      const devices=run.devices?.filter(d=>d.id===id)??[]
      if(devices.length!==1){issues.push('Need one record for '+id);continue}
      const [d]=devices
      const require=(ok,reason)=>{if(!ok)issues.push(id+' '+reason)}
      const count=n=>Number.isSafeInteger(n)&&n>=0
      require(count(d.visibleFrames)&&count(d.targetFrames)&&d.targetFrames>0&&d.targetFrames<=d.visibleFrames,'missing targeting')
      require(count(d.cycles)&&d.cycles>=10,'needs ten cycles')
      require(d.duplicates===0&&d.unmatched===0&&d.held===false&&d.gripping===false,'unclean release')
      if(hands)require(count(d.trackingLosses)&&d.trackingLosses>0&&d.trackingLosses===d.reacquired,'missing tracking recovery')
    }
    if(!hands&&!run.devices?.some(d=>['left controller','right controller'].includes(d.id)&&Number.isSafeInteger(d.grips)&&d.grips>0))
      issues.push('Missing squeeze and release')
    attempts.push({entry:index+1,issues})
  }
  return {mode,attempts,inputEvidence:attempts.some(a=>!a.issues.length),
    physicalReview:'Verify targeting, responsiveness and visible tracking separately'}
}

export function reviewTown(report,expected='original'){
  const sessions=report.sessions??[]
  const normal=sessions.filter(s=>completed(s)&&s.changes?.length&&s.changes.every(c=>c.comparison===null&&stereo(c)))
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
  const presets={full:presetReview(sessions,'1'),sharp:presetReview(sessions,'1.25')}
  return {issues,timing,presets,physicalReview:'Required separately on the original standalone PICO 4'}
}
