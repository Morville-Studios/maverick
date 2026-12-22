/** Unwrapped clip frames traversed in one fixed tick. */
export interface ContactSpan {
  frame: number
  previousFrame?: number
}

/** Use this frame when sampling an authored hit window inside a contact step. */
export function contactFrame(action: ContactSpan & {
  id:string; clipId:string; frames:number; loop?:boolean
}, progress = 1): number {
  if (!(progress >= 0 && progress <= 1)) throw RangeError('Invalid sample fraction')
  const start = action.previousFrame ?? action.frame;
  if (!action.id || !action.clipId || !Number.isSafeInteger(action.frames) || action.frames < 1 ||
      !(start >= 0 && action.frame >= start && action.frame <= Number.MAX_SAFE_INTEGER))
    throw RangeError('Invalid action or frame range');
  // Reconstruct exact boundaries from step(), even if the inverse multiply
  // lands one ULP below the requested frame. Do not round arbitrary previews.
  const span = action.frame - start;
  const position = progress === 1 ? action.frame : start + span * progress;
  const boundary = Math.round(position);
  let frame = span && (boundary - start) / span === progress ? boundary : Math.floor(position);
  if (action.loop) frame %= action.frames;
  return frame
}

/** Common event history for sprite and rig contacts. The callback is a pure
 * preview. A failed preview leaves the previous tick and contacts intact. */
export class ContactTimeline<Event extends { tick:number; phase:'enter'|'stay'|'exit' }> {
  private previous: ReadonlyMap<string, Event> = new Map();
  private lastTick = -1;

  /** Sample every crossed clip frame and optional uniform motion substeps. Progress is in [0,1]. */
  step(tick: number, sample: (progress: number) => ReadonlyMap<string, Event>,
    actions: readonly ContactSpan[] = [], substeps = 1): Event[] {
    if (!Number.isSafeInteger(tick) || tick <= this.lastTick || !Number.isInteger(substeps) ||
        substeps < 1 || substeps > 256) throw RangeError('Invalid physics tick or substeps');
    const times = new Set<number>();
    for (let i = 1; i <= substeps; i++) times.add(i / substeps);
    for (const action of actions) {
      const from = action.previousFrame ?? action.frame;
      if (!(from >= 0 && action.frame >= from && action.frame <= Number.MAX_SAFE_INTEGER) ||
          action.frame - from > 256) throw RangeError('Invalid physics frame span');
      if (from < action.frame) times.add(0);
      for (let f = Math.floor(from) + 1; f <= action.frame; f++) {
        times.add((f - from) / (action.frame - from));
        if (times.size > 257) throw RangeError('Too many contact samples in a tick');
      }
    }
    const events: Event[] = [];
    const entered = new Set<string>();
    let previous = this.previous;
    for (const progress of Array.from(times).sort((a,b) => a-b)) {
      const next = sample(progress);
      for (const [key,event] of Array.from(previous)) {
        if (!next.has(key)) events.push({ ...event, tick, phase: 'exit' });
      }
      for (const [key,event] of Array.from(next)) {
        if (!previous.has(key)) {
          entered.add(key);
          events.push({ ...event });
        } else if (progress === 1 && !entered.has(key))
          events.push({ ...event, phase: 'stay' });
      }
      previous = next;
    }
    this.previous = previous;
    this.lastTick = tick;
    return events;
  }
}
