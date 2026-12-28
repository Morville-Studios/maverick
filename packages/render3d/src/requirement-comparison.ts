import {compareGameReports,validateGameReport,type GameReport} from './analysis.js'
import {gameScenarios} from './game-benchmark.js'
import {deviceGrades,deviceResources,validateDeviceRequirements,compareDevice,
  type DeviceScore,type DeviceResource,type DeviceRatings} from './device-score.js'

export interface GameCalibration {
  calibration:string
  minimum:readonly GameReport[]
  recommended:readonly GameReport[]
  omitted?:Partial<Record<typeof gameScenarios[number],string>>
}
const tiers=['minimum','recommended'] as const

/** Require independent evidence for both presets, with the same display and game revision. */
export function draftGameRequirements(input:GameCalibration){
  if(!input.calibration?.trim())throw RangeError('Missing calibration version')
  const first=validateGameReport(input.minimum[0])
  const required=gameScenarios.filter(s=>!input.omitted?.[s]?.trim())
  const ratings={minimum:{} as DeviceRatings,recommended:{} as DeviceRatings}
  const limiting={minimum:{} as Record<DeviceResource,string>,recommended:{} as Record<DeviceResource,string>}
  for(const tier of tiers){
    const reports=input[tier].map(validateGameReport)
    if(reports.length!==required.length||!required.length)throw RangeError('Incomplete coverage')
    for(const scenario of required){
      const r=reports.find(v=>v.scenario===scenario)
      if(!r||r.preset!==reports[0].preset||r.samples<30||!r.durationMs||r.replay||r.outcome!=='passed'||
        r.engine!==first.engine||r.build!==first.build||r.assets!==first.assets||
        JSON.stringify(r.profile)!==JSON.stringify(first.profile))throw RangeError('Incomplete or mixed measurements')
      if(tier==='recommended'){
        const m=input.minimum.find(v=>v.scenario===scenario)!
        if(m.preset===r.preset||m.seed!==r.seed||m.tickHz!==r.tickHz||m.fixture!==r.fixture)
          throw RangeError('Expected distinct presets on matching scenarios')
      }
      for(const resource of deviceResources){
        const grade=r.resources[resource].grade
        if(!grade)throw RangeError('Unverified '+resource+' in '+scenario)
        if(deviceGrades.indexOf(grade)>deviceGrades.indexOf(ratings[tier][resource])){
          ratings[tier][resource]=grade
          limiting[tier][resource]=scenario
        }
      }
    }
  }
  const requirements=validateDeviceRequirements({version:1,profiles:[{profile:first.profile,...ratings}]})
  return {requirements,limiting,ratings,provisional:true}
}

/** Profiles are local labels. Recompute each player's grade from its samples. */
export function compareGameRequirements(before:GameCalibration,after:GameCalibration,
  profiles:readonly {label:string,score:DeviceScore}[]=[]){
  if(before.calibration!==after.calibration)throw RangeError('Different calibration versions')
  const a=draftGameRequirements(before),b=draftGameRequirements(after)
  const changes=[]
  for(const tier of tiers){
    if(before[tier].length!==after[tier].length)throw RangeError('Different coverage')
    for(const previous of before[tier]){
      const next=after[tier].find(r=>r.scenario===previous.scenario)
      if(!next||previous.engine!==next.engine||!compareGameReports(previous,next).usable)
        throw RangeError('Incomparable game builds')
    }
    for(const resource of deviceResources){
      const from=a.ratings[tier][resource],to=b.ratings[tier][resource]
      if(deviceGrades.indexOf(to)<=deviceGrades.indexOf(from))continue
      const affected=profiles.filter(({score})=>{
        const match=compareDevice(score,a.requirements)
        if(match.status!=='recommended'&&(tier==='recommended'||match.status!=='minimum'))return false
        const threshold={...a.ratings[tier],[resource]:to}
        return compareDevice(score,{version:1,profiles:[{profile:a.requirements.profiles[0].profile,minimum:threshold}]}).status==='below'
      }).map(p=>p.label)
      changes.push({tier,resource,from,to,scenario:b.limiting[tier][resource],affected})
    }
  }
  return changes
}
