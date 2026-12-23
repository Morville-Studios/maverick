import { ContactTimeline, type ContactSpan } from './contact-timeline.js'
import { queryRigHits3D, type RigPhysicsFrame } from './rig-runtime.js'
export { contactFrame, type ContactSpan } from './contact-timeline.js'

export interface RigHitSample3D {
  /** Stable actor identity across costume and detail changes. */
  id:string
  /** Replace on interruption or restart of the attack. */
  action?:string
  frame:RigPhysicsFrame
}

export interface RigContact3D {
  tick:number
  phase:'enter'|'stay'|'exit'
  source:string
  action?:string
  target:string
  sourceShape:string
  targetShape:string
  region?:string
}

function contacts(tick:number, samples:readonly RigHitSample3D[]) {
  const actors = [...samples].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  const next = new Map<string,RigContact3D>()
  for (let i=0;i<actors.length;i++) {
    const source = actors[i]
    if (!source.id || source.id===actors[i-1]?.id) throw Error('Missing or duplicate actor identity')
    if (!source.frame.shapes.some(shape=>shape.role==='hitbox')) continue
    for (const target of actors) {
      if (source===target) continue
      for (const {sourceShape,targetShape,region} of queryRigHits3D(source.frame,target.frame)) {
        const key = JSON.stringify([source.id,source.action,sourceShape,target.id,targetShape])
        next.set(key,{tick,phase:'enter',source:source.id,action:source.action,target:target.id,
          sourceShape,targetShape,region})
      }
    }
  }
  return next
}

/** One collector per simulation. Only the game decides whether a candidate
 * deals damage. Draws, seeks and direct queries never advance this history. */
export class PhysicsContacts3D {
  private readonly timeline = new ContactTimeline<RigContact3D>()

  /** Submit one fixed tick, using preview poses at the supplied fractions.
   * Samples crossed frame boundaries and up to 256 uniform motion substeps. */
  step(tick:number, sample:(progress:number)=>readonly RigHitSample3D[],
    actions:readonly ContactSpan[]=[], substeps=1): RigContact3D[] {
    return this.timeline.step(tick, progress=>contacts(tick,sample(progress)), actions, substeps)
  }
}
