import {chooseGamePreset,validateGamePresets,deviceConfidence,sustainedDeviceRun,
  type RepeatRun,type GamePresets,type SustainedRun} from './device-confidence.js'
import {gradeDevice,profileOf} from './device-score.js'

/** Caller advances revision when display, environment or player settings change.
 * Local to one launcher. No storage, hardware identifiers or automatic selection.
 */
export class PresetSession {
  readonly #manifest:GamePresets
  readonly #runs=new Map<string,RepeatRun[]>()
  readonly #sustained=new Map<string,SustainedRun>()
  #revision:number
  #expires:number
  #closed=false
  constructor(manifest:GamePresets,revision:number,expiresAt:number){
    this.#manifest=validateGamePresets(manifest)
    if(!Number.isSafeInteger(revision)||revision<0||!Number.isSafeInteger(expiresAt)||expiresAt<=Date.now())
      throw RangeError('Invalid session validity')
    this.#revision=revision
    this.#expires=expiresAt
  }
  #check(revision:number){
    if(this.#closed||revision!==this.#revision||Date.now()>=this.#expires){
      this.clear()
      throw Error('Expired or changed device settings. Retest required.')
    }
  }
  record(revision:number,preset:string,run:RepeatRun){
    this.#check(revision)
    if(!this.#manifest.presets.some(p=>p.quality+'/'+p.resolution===preset))throw RangeError('Unknown preset')
    const previous=this.#runs.get(preset)??[]
    if(run.interruption!==undefined&&typeof run.interruption!=='string')throw RangeError('Invalid interruption')
    const profile=previous[0]?.score.profile??run.score.profile
    deviceConfidence(profile,[run])
    const score=gradeDevice(profile,run.score.samples)
    this.#runs.set(preset,[...previous.slice(-4),{score,interruption:run.interruption}])
  }
  recordSustained(revision:number,preset:string,run:SustainedRun){
    this.#check(revision)
    const profile=this.#runs.get(preset)?.[0]?.score.profile
    if(!profile||JSON.stringify(profileOf(run.profile))!==JSON.stringify(profileOf(profile)))
      throw RangeError('Missing matching preset measurements')
    const result=sustainedDeviceRun(run)
    this.#sustained.set(preset,structuredClone(run))
    return result
  }
  /** Explicit local handoff only. No browser storage or network access. */
  snapshot(revision:number){
    this.#check(revision)
    return structuredClone({version:1,manifest:this.#manifest,revision,expiresAt:this.#expires,
      measurements:Array.from(this.#runs,([preset,runs])=>({preset,runs,sustained:this.#sustained.get(preset)}))})
  }
  /** Pass the current game manifest and settings revision independently of the export. */
  static reopen(manifest:GamePresets,revision:number,data:ReturnType<PresetSession['snapshot']>){
    if(data?.version!==1||data.revision!==revision||!Array.isArray(data.measurements)||
      data.measurements.length>9||JSON.stringify(validateGamePresets(data.manifest))!==JSON.stringify(validateGamePresets(manifest)))
      throw RangeError('Incompatible preset snapshot')
    const session=new PresetSession(manifest,revision,data.expiresAt)
    for(const {preset,runs,sustained} of data.measurements){
      if(session.#runs.has(preset)||!Array.isArray(runs)||!runs.length||runs.length>5)
        throw RangeError('Invalid preset history')
      for(const run of runs)session.record(revision,preset,run)
      if(sustained!==undefined)session.recordSustained(revision,preset,sustained)
    }
    return session
  }
  review(revision:number){
    this.#check(revision)
    return chooseGamePreset(this.#manifest,{build:this.#manifest.build,
      calibration:this.#manifest.calibration,runs:this.#runs,sustained:this.#sustained})
  }
  /** Recheck at click time so a delayed button cannot apply a stale suggestion. */
  accept(revision:number,preset:string){
    if(this.review(revision).suggestion!==preset)throw Error('No current suggestion for this preset')
    const {quality,resolution}=this.#manifest.presets.find(p=>p.quality+'/'+p.resolution===preset)!
    return {quality,resolution}
  }
  /** A decline has no effect on player settings. Clear one result for a retest. */
  retest(revision:number,preset:string){
    this.#check(revision)
    this.#runs.delete(preset)
    this.#sustained.delete(preset)
  }
  clear(){
    this.#closed=true
    this.#runs.clear()
    this.#sustained.clear()
  }
}
