/** Frame offsets in the authored PCM stream. The loop end is exclusive. */
export interface MusicLoopRegion {
  readonly version: 1;
  readonly sampleRate: number;
  readonly startFrame: number;
  readonly endFrame: number;
  /** Blend the tail into the lead-in immediately before startFrame. */
  readonly crossfadeFrames?: number;
}

/** At most one prepared join per decoded input. Never write back into shared audio. */
export class MusicLoops {
  private joins = new WeakMap<AudioBuffer,{start:number,end:number,fade:number,buffer:AudioBuffer}>();

  configure(ctx:AudioContext, source:AudioBufferSourceNode, input:AudioBuffer, region?:MusicLoopRegion) {
    if (!region) {
      source.buffer = input;
      return;
    }
    const {version,sampleRate,startFrame,endFrame,crossfadeFrames=0} = region;
    if (version !== 1 || ![sampleRate,startFrame,endFrame,crossfadeFrames].every(Number.isSafeInteger) ||
        sampleRate <= 0 || startFrame < 0 || endFrame <= startFrame || crossfadeFrames < 0)
      throw new RangeError('Invalid music loop markers');
    const frame = (index:number) => Math.round(index * input.sampleRate / sampleRate);
    const start = frame(startFrame), end = frame(endFrame), fade = frame(crossfadeFrames);
    if (end > input.length || start + fade >= end || start < fade || (crossfadeFrames && fade < 2))
      throw new RangeError('Music loop exceeds the decoded region or its lead-in');
    let buffer = input;
    if (fade) {
      const prior = this.joins.get(input);
      if (prior && prior.start === start && prior.end === end && prior.fade === fade) {
        buffer = prior.buffer;
      } else {
        buffer = ctx.createBuffer(input.numberOfChannels,end,input.sampleRate);
        for (let c = 0; c < input.numberOfChannels; c++) {
          const original = input.getChannelData(c), joined = buffer.getChannelData(c);
          joined.set(original.subarray(0,end));
          for (let i = 0; i < fade; i++) {
            const phase = i / (fade - 1) * Math.PI / 2;
            joined[end-fade+i] = original[end-fade+i] * Math.cos(phase) + original[start-fade+i] * Math.sin(phase);
          }
        }
        this.joins.set(input,{start,end,fade,buffer});
      }
    }
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = start / input.sampleRate;
    source.loopEnd = end / input.sampleRate;
  }
}
