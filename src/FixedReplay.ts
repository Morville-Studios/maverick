import { copyJsonData as copy } from './JsonData';
import { replayDifferences, type ReplayCoverage, type ReplayVerification } from './ReplayCoverage';
export type { ReplayCoverage, ReplayDifference, ReplayRange, ReplayVerification } from './ReplayCoverage';
import type { InputManager, TouchPoint } from './InputManager';

export interface FixedInputFrame {
  readonly held: readonly string[];
  readonly pressed: readonly string[];
  readonly released: readonly string[];
  /** Selected gamepad stick samples after the active profile. */
  readonly axes: readonly number[];
  readonly touches: readonly TouchPoint[];
  /** Older recordings have no axis identity or signed composite samples. */
  readonly controls?: {
    readonly pad:number;
    readonly indices:readonly number[];
    readonly values:Readonly<Record<string,number>>;
  };
}

/** Call once inside onUpdate, after Maverick has resolved bindings and modal input. */
export function captureInputFrame(input: InputManager, axes: readonly number[] = [0, 1, 2, 3], pad = 0): FixedInputFrame {
  const held: string[] = [], pressed: string[] = [], released: string[] = [];
  const values:Record<string,number>=Object.create(null);
  for (const state of input.getActionStates()) {
    if (state.pressed) {
      held.push(state.action);
      values[state.action]=input.actionValue(state.action);
    }
    if (state.justPressed) pressed.push(state.action);
    if (state.justReleased) released.push(state.action);
  }
  return { held, pressed, released,
    controls:{pad,indices:axes.slice(),values},
    axes: axes.map(index => input.getGamepadAxis(index, pad)),
    touches: input.ActiveTouches.map(touch => ({ ...touch })),
  };
}

export interface ReplaySnapshot<T> {
  /** Zero is initial state. Otherwise tick counts frames already applied. */
  readonly tick: number;
  readonly state: T;
}

export interface ReplayData<T> {
  readonly version: 1;
  readonly stepSeconds: number;
  readonly checkpoints: readonly ReplaySnapshot<T>[];
  readonly frames: readonly FixedInputFrame[];
}

export function validateFixedInput(input: FixedInputFrame) {
  const controls=input.controls;
  if(controls!==undefined && (!controls || !Number.isSafeInteger(controls.pad) || controls.pad<0 ||
      !Array.isArray(controls.indices) || controls.indices.length!==input.axes.length ||
      !controls.indices.every(i=>Number.isSafeInteger(i)&&i>=0) ||
      !controls.values || typeof controls.values!=='object' || Array.isArray(controls.values) ||
      !Object.values(controls.values).every(v=>Number.isFinite(v)&&Math.abs(v)<=1)))
    throw new TypeError('Invalid replay control samples');
  for (const list of [input.held, input.pressed, input.released]) {
    if (!Array.isArray(list) || !list.every(k => typeof k === 'string')) throw new TypeError('Invalid action frame');
  }
  if (!Array.isArray(input.axes) || !input.axes.every(a => Number.isFinite(a) && Math.abs(a) <= 1) ||
      !Array.isArray(input.touches) || !input.touches.every(t =>
        Number.isSafeInteger(t.id) && [t.x, t.y, t.startX, t.startY].every(Number.isFinite))) {
    throw new TypeError('Invalid analog frame');
  }
}

/**
 * One frame per fixed simulation step. T contains game data, including random seed
 * and world state. No browser events, audio, rendering, or new timer are scheduled.
 */
export class FixedReplay<T> {
  private readonly checkpoints: ReplaySnapshot<T>[];
  private readonly frames: FixedInputFrame[] = [];
  constructor(readonly stepSeconds: number, initial: T) {
    if (!(stepSeconds > 0 && Number.isFinite(stepSeconds))) throw new RangeError('Invalid replay timestep');
    this.checkpoints = [{tick: 0, state: copy(initial)}];
  }

  get length() { return this.frames.length; }

  record(input: FixedInputFrame) {
    validateFixedInput(input);
    this.frames.push(copy(input));
  }

  /** Save a checkpoint after applying all recorded frames. */
  checkpoint(state: T) {
    const snapshot = {tick: this.length, state: copy(state)};
    if (this.checkpoints[this.checkpoints.length - 1].tick === this.length) this.checkpoints.pop();
    this.checkpoints.push(snapshot);
  }

  /** Replay a pure game step from the nearest checkpoint. Source snapshots stay immutable. */
  seek(tick: number, step: (state: T, input: FixedInputFrame, dt: number, index: number) => void): T {
    if (!Number.isSafeInteger(tick) || tick < 0 || tick > this.length) throw new RangeError('Tick outside recording');
    let index = this.checkpoints.length - 1;
    while (this.checkpoints[index].tick > tick) index--;
    const start = this.checkpoints[index];
    const state = copy(start.state);
    for (let i = start.tick; i < tick; i++) step(state, copy(this.frames[i]), this.stepSeconds, i);
    return state;
  }

  /** Compare each saved checkpoint against a forward simulation without seeking over errors. */
  firstDivergence(step: (state: T, input: FixedInputFrame, dt: number, index: number) => void,
    equal: (expected: T, actual: T) => boolean = (a,b)=>JSON.stringify(a) === JSON.stringify(b)) {
    return this.compare(step,equal);
  }

  private compare(step: (state:T, input:FixedInputFrame, dt:number, index:number)=>void,
    equal:(expected:T,actual:T,tick:number)=>boolean, signal?:AbortSignal) {
    const state = copy(this.checkpoints[0].state);
    let point = 1;
    for (let index = 0; index < this.frames.length && point < this.checkpoints.length; index++) {
      if (signal?.aborted) break;
      step(state, copy(this.frames[index]), this.stepSeconds, index);
      const {tick, state: expected} = this.checkpoints[point];
      if (tick === index + 1) {
        if (!equal(copy(expected),copy(state),tick)) return { tick, expected:copy(expected), actual:copy(state) };
        point++;
      }
    }
    return null;
  }

  /** Verify against a saved reference. Only dense checkpoints can certify every tick. */
  verify(step:(state:T,input:FixedInputFrame,dt:number,index:number)=>void,
    {maxTicks=36000,signal}:ReplayVerification={}): ReplayCoverage {
    if (!Number.isSafeInteger(maxTicks) || maxTicks<1 || this.length>maxTicks)
      throw new RangeError('Replay exceeds the verification limit');
    const report:ReplayCoverage={status:'incomplete',compared:0,lastMatchedTick:0,
      finalCompared:false,unchecked:[]};
    let observed=0;
    const gap=(end:number)=>{
      if(end>observed)report.unchecked.push({from:observed+1,to:end});
    };
    const mismatch=this.compare(step,(expected,actual,tick)=>{
      gap(tick-1);
      observed=tick;
      report.compared++;
      report.finalCompared=tick===this.length;
      if(JSON.stringify(expected)!==JSON.stringify(actual)){
        const delta=replayDifferences(expected,actual);
        if(delta.differences.length || delta.truncated){
          report.mismatch={from:report.lastMatchedTick+1,to:tick,...delta};
          return false;
        }
      }
      report.lastMatchedTick=tick;
      return true;
    },signal);
    gap(this.length);
    if(mismatch) report.status='mismatch';
    else if(signal?.aborted) report.status='cancelled';
    else if(report.finalCompared && !report.unchecked.length) report.status='matched';
    return report;
  }

  /** Store this data through SaveManager or another JSON transport. */
  snapshot(): ReplayData<T> {
    return copy({version: 1, stepSeconds: this.stepSeconds, frames: this.frames, checkpoints: this.checkpoints});
  }

  static restore<T>(data: ReplayData<T>): FixedReplay<T> {
    if (data.version !== 1 || !Array.isArray(data.frames) || !Array.isArray(data.checkpoints) ||
        data.checkpoints[0]?.tick !== 0) throw new TypeError('Invalid replay');
    const replay = new FixedReplay<T>(data.stepSeconds, data.checkpoints[0].state);
    for (const frame of data.frames) replay.record(frame);
    let previous = 0;
    for (const point of data.checkpoints.slice(1)) {
      if (!Number.isSafeInteger(point.tick) || point.tick <= previous || point.tick > replay.length) {
        throw new RangeError('Invalid checkpoint order');
      }
      replay.checkpoints.push({tick: point.tick, state: copy(point.state)});
      previous = point.tick;
    }
    return replay;
  }
}
