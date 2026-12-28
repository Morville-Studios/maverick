export interface ReplayRange { from: number; to: number }
export interface ReplayDifference {
  /** JSON pointer into game-declared state. Values are bounded previews. */
  path: string;
  expected: string | number | boolean | null;
  actual: string | number | boolean | null;
}
export interface ReplayCoverage {
  status: 'matched' | 'mismatch' | 'incomplete' | 'cancelled';
  compared: number;
  lastMatchedTick: number;
  finalCompared: boolean;
  unchecked: ReplayRange[];
  mismatch?: ReplayRange & { differences: ReplayDifference[]; truncated: boolean };
}

export interface ReplayVerification {
  /** Refuse to start a recording longer than this bound. Defaults to 36,000. */
  maxTicks?: number;
  signal?: AbortSignal;
}

/** Called only after a mismatch. Keep report size independent of the save size. */
export function replayDifferences(expected: unknown, actual: unknown) {
  const differences: ReplayDifference[] = [];
  let truncated = false;
  const limit = (s:string) => {
    if (s.length <= 96) return s;
    truncated = true;
    return s.slice(0,95) + '…';
  };
  function preview(v:unknown) {
    if (typeof v === 'number' || typeof v === 'boolean' || v === null) return v;
    if (typeof v === 'string') return limit(v);
    return v === undefined ? '<missing>' : Array.isArray(v) ? '<array>' : '<object>';
  }
  function visit(a:unknown, b:unknown, path:string, depth:number) {
    if (a===b) return;
    if (differences.length >= 8) { truncated=true; return; }
    if (a && b && typeof a==='object' && typeof b==='object' && Array.isArray(a)===Array.isArray(b)) {
      if (depth<32) {
        const keys=Array.from(new Set([...Object.keys(a),...Object.keys(b)]));
        for (const key of keys) {
          const get=(o:object)=>Object.prototype.hasOwnProperty.call(o,key)
            ? (o as Record<string,unknown>)[key] : undefined;
          visit(get(a),get(b),path+'/'+key.replace(/~/g,'~0').replace(/\//g,'~1'),depth+1);
          if (differences.length===8) { truncated=true; break; }
        }
        return;
      }
      truncated=true;
    }
    differences.push({path:limit(path),expected:preview(a),actual:preview(b)});
  }
  visit(expected,actual,'',0);
  return {differences,truncated};
}
