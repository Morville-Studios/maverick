/** Display-only controls. Apply reduced motion to visual effects, never physics time. */
export interface GameAccessibility {
  subtitles: boolean;
  uiScale: 1 | 1.25 | 1.5 | 2;
  reducedMotion: boolean;
}

export interface SubtitleCue {
  /** Seconds on the supplied clock. The end is exclusive. */
  start: number;
  end: number;
  text: string;
  speaker?: string;
}

/** Author-supplied text. Sequential and out-of-order reads use the same timebase. */
export class SubtitleTrack {
  private readonly cues: readonly SubtitleCue[];
  constructor(cues: readonly SubtitleCue[]) {
    this.cues = cues.map(cue => {
      if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < 0 ||
          cue.start >= cue.end || typeof cue.text !== 'string' ||
          (cue.speaker !== undefined && typeof cue.speaker !== 'string')) {
        throw new RangeError('Invalid subtitle cue');
      }
      return { ...cue };
    }).sort((a,b) => a.start - b.start);
  }
  at(seconds: number): string {
    if (!Number.isFinite(seconds)) throw new RangeError('Invalid subtitle time');
    const lines: string[] = [];
    for (const cue of this.cues) {
      if (cue.start > seconds) break;
      if (seconds < cue.end) lines.push(cue.speaker ? cue.speaker + ': ' + cue.text : cue.text);
    }
    return lines.join('\n');
  }
}
