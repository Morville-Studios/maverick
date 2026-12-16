import type { FrameRegion } from './FrameAnimation';
import { AnimationTimeline } from './SpriteAnimation';

/** Scalar value allowed in a managed visual behavior. */
export type VisualValue = string | number | boolean;
export type VisualValueType = 'string' | 'number' | 'boolean';

export interface VisualVariable {
  id: string;
  type: VisualValueType;
  initial: VisualValue;
  /** Save variables survive scene re-entry and appear in snapshots. */
  scope: 'scene' | 'save';
}

export type VisualEvent =
  | { kind: 'enter' }
  | { kind: 'exit' }
  | { kind: 'tick' }
  | { kind: 'input'; action: string; phase: 'pressed' | 'just-pressed' | 'just-released' }
  | { kind: 'contact'; left: string; right: string; leftRole: FrameRegion['role']; rightRole: FrameRegion['role']; phase: 'enter' | 'stay' | 'exit' }
  | { kind: 'timer'; id: string; seconds: number; repeat: boolean; autostart?: boolean }
  | { kind: 'signal'; id: string };

export interface VisualCondition {
  variable: string;
  operator: 'eq' | 'ne' | 'lt' | 'lte' | 'gt' | 'gte';
  value: VisualValue;
}

export type VisualAction =
  | { kind: 'set'; variable: string; value: VisualValue }
  | { kind: 'add'; variable: string; value: number }
  | { kind: 'emit'; signal: string }
  | { kind: 'move-object'; object: string; vx: number; vy: number }
  | { kind: 'move-grid-object'; object: string; dc: number; dr: number }
  | { kind: 'interact-grid'; actor: string; target: string; signal: string }
  | { kind: 'switch-scene'; scene: string }
  | { kind: 'play-sound'; sound: string }
  | { kind: 'set-sprite'; object: string; frame: string }
  | { kind: 'play-animation'; object: string; clip: string; restart?: boolean; direction?: string }
  | { kind: 'set-velocity'; object: string; axis: 'x' | 'y'; value: number }
  | { kind: 'jump-object'; object: string; speed: number }
  | { kind: 'start-timer'; timer: string; restart?: boolean }
  | { kind: 'stop-timer'; timer: string }
  | { kind: 'save-state'; slot: string }
  | { kind: 'load-state'; slot: string }
  | { kind: 'play-timeline'; timeline: string; restart?: boolean }
  | { kind: 'stop-timeline'; timeline: string }
  | { kind: 'extension'; id: string; args: Record<string, VisualValue> };

export type VisualTimelineProperty = 'x' | 'y' | 'alpha' | 'rotation' | 'scale';
export interface VisualTimeline {
  id: string;
  duration: number;
  loop: boolean;
  tracks: Array<{ object: string; property: VisualTimelineProperty; keyframes: Array<{ time: number; value: number }> }>;
  cues: Array<{ time: number; signal: string }>;
}

/** Small engine-owned boundary used by built-in gameplay actions; no DOM callbacks are installed. */
export interface VisualBehaviorHost {
  input?: {
    hasAction?(action: string): boolean;
    isActionPressed(action: string): boolean;
    isActionJustPressed(action: string): boolean;
    isActionJustReleased(action: string): boolean;
  };
  moveObject?(name: string, dx: number, dy: number): void;
  moveGridObject?(name: string, dc: number, dr: number): boolean;
  interactGrid?(actor: string, target: string): boolean;
  switchScene?(id: string): void;
  playSound?(id: string): void;
  setSprite?(name: string, frame: string): void;
  playAnimation?(name: string, clip: string, restart: boolean, direction?: string): void;
  setVelocity?(name: string, axis: 'x' | 'y', value: number): void;
  jumpObject?(name: string, speed: number): boolean;
  contact?(left: string, right: string, leftRole: FrameRegion['role'], rightRole: FrameRegion['role']): boolean;
  saveState?(slot: string, snapshot: VisualBehaviorSnapshot): void;
  loadState?(slot: string, programId: string): VisualBehaviorSnapshot | null;
  setTimelineProperty?(name: string, property: VisualTimelineProperty, value: number): void;
}

export interface VisualRule {
  id: string;
  event: VisualEvent;
  conditions: VisualCondition[];
  actions: VisualAction[];
}

/** Data-only rule program. No JavaScript source strings are evaluated. */
export interface VisualBehaviorProgram {
  schemaVersion: 1;
  id: string;
  variables: VisualVariable[];
  rules: VisualRule[];
  /** Declarative custom-action contracts for project checking and editor inspectors. */
  requiredExtensions?: Array<{ id: string; parameters: Record<string, VisualValueType> }>;
  timelines?: VisualTimeline[];
}

export interface VisualActionContext {
  /** Fixed simulation delta in seconds, or zero for an enter event. */
  deltaSeconds: number;
  get(variable: string): VisualValue;
  set(variable: string, value: VisualValue): void;
  emit(signal: string): void;
}

export interface VisualExtension {
  /** Required argument names and their scalar types, shown by an editor inspector. */
  parameters: Record<string, VisualValueType>;
  run(context: VisualActionContext, args: Readonly<Record<string, VisualValue>>): void;
}

export interface VisualBehaviorSnapshot {
  schemaVersion: 1;
  programId: string;
  variables: Record<string, VisualValue>;
}

const ID = /^[a-z][a-z0-9-]*$/;
const MAX_EVENTS_PER_TICK = 128;
const MAX_ACTIONS_PER_TICK = 512;
function fail(message: string): never { throw new Error(`Visual behavior: ${message}`); }
function scalarType(value: unknown): VisualValueType | null {
  if (typeof value === 'string') return 'string';
  if (typeof value === 'boolean') return 'boolean';
  return typeof value === 'number' && Number.isFinite(value) ? 'number' : null;
}
function id(value: unknown, label: string): asserts value is string {
  if (typeof value !== 'string' || !ID.test(value)) fail(`${label} must be a stable lowercase ID`);
}
function valueFor(variable: VisualVariable, value: unknown, label: string): asserts value is VisualValue {
  if (scalarType(value) !== variable.type) fail(`${label} must be ${variable.type}`);
}

/** Validates a program and all extension references before it is used. */
export function validateVisualBehavior(
  program: VisualBehaviorProgram,
  extensions: Readonly<Record<string, VisualExtension>> = {}
): void {
  if (!program || program.schemaVersion !== 1) fail('unsupported program schema');
  id(program.id, 'Program ID');
  if (!Array.isArray(program.variables) || !Array.isArray(program.rules)) fail(`${program.id}: variables and rules must be arrays`);
  const declaredExtensions = new Map<string, Record<string, VisualValueType>>();
  if (program.requiredExtensions !== undefined) {
    if (!Array.isArray(program.requiredExtensions)) fail(`${program.id}: requiredExtensions must be an array`);
    for (const entry of program.requiredExtensions) {
      id(entry?.id, `${program.id} extension ID`);
      if (declaredExtensions.has(entry.id) || !entry.parameters || typeof entry.parameters !== 'object' || Array.isArray(entry.parameters)) fail(`${program.id}: invalid extension declaration ${String(entry?.id)}`);
      for (const [name, type] of Object.entries(entry.parameters)) {
        id(name, `${program.id}/${entry.id} parameter ID`);
        if (!['string', 'number', 'boolean'].includes(type)) fail(`${program.id}/${entry.id}: invalid parameter type ${name}`);
      }
      declaredExtensions.set(entry.id, entry.parameters);
      const runtime = extensions[entry.id];
      if (!runtime || typeof runtime.run !== 'function' || JSON.stringify(Object.entries(runtime.parameters ?? {}).sort()) !== JSON.stringify(Object.entries(entry.parameters).sort())) fail(`${program.id}: missing or incompatible extension ${entry.id}`);
    }
  }
  const variables = new Map<string, VisualVariable>();
  for (const variable of program.variables) {
    id(variable?.id, `${program.id} variable ID`);
    if (variables.has(variable.id)) fail(`${program.id}: duplicate variable ${variable.id}`);
    if (!['string', 'number', 'boolean'].includes(variable.type) || !['scene', 'save'].includes(variable.scope)) fail(`${program.id}: invalid variable ${variable.id}`);
    valueFor(variable, variable.initial, `${program.id} variable ${variable.id} initial value`);
    variables.set(variable.id, variable);
  }
  const timelines = new Set<string>();
  if (program.timelines !== undefined) {
    if (!Array.isArray(program.timelines)) fail(`${program.id}: timelines must be an array`);
    for (const timeline of program.timelines) {
      id(timeline?.id, `${program.id} timeline ID`);
      if (timelines.has(timeline.id) || !Number.isFinite(timeline.duration) || timeline.duration <= 0 || timeline.duration > 3600 ||
          typeof timeline.loop !== 'boolean' || !Array.isArray(timeline.tracks) || !Array.isArray(timeline.cues) ||
          !timeline.tracks.length && !timeline.cues.length || timeline.tracks.length > 64 || timeline.cues.length > 128) fail(`${program.id}: invalid timeline ${timeline.id}`);
      timelines.add(timeline.id);
      const targets = new Set<string>();
      for (const track of timeline.tracks) {
        id(track?.object, `${program.id}/${timeline.id} track object`);
        const key = `${track.object}/${track.property}`;
        if (!['x', 'y', 'alpha', 'rotation', 'scale'].includes(track.property) || targets.has(key) || !Array.isArray(track.keyframes) || !track.keyframes.length || track.keyframes.length > 128) fail(`${program.id}/${timeline.id}: invalid or duplicate track ${key}`);
        targets.add(key);
        let previous = -1;
        for (const frame of track.keyframes) {
          if (!Number.isFinite(frame?.time) || !Number.isFinite(frame?.value) || frame.time < 0 || frame.time > timeline.duration || frame.time <= previous ||
              (previous < 0 && frame.time !== 0) || (track.property === 'alpha' && (frame.value < 0 || frame.value > 1)) || (track.property === 'scale' && frame.value <= 0)) fail(`${program.id}/${timeline.id}: invalid keyframe for ${key}`);
          previous = frame.time;
        }
      }
      for (const cue of timeline.cues) {
        if (!Number.isFinite(cue?.time) || cue.time < 0 || cue.time > timeline.duration) fail(`${program.id}/${timeline.id}: invalid cue time`);
        id(cue.signal, `${program.id}/${timeline.id} cue signal`);
      }
    }
  }
  const ruleIds = new Set<string>();
  const signalEdges = new Map<string, Set<string>>();
  const timers = new Set<string>();
  for (const rule of program.rules) if (rule?.event?.kind === 'timer') {
    id(rule.event.id, `${program.id}/${rule.id} timer ID`);
    if (timers.has(rule.event.id) || !Number.isFinite(rule.event.seconds) || rule.event.seconds <= 0 ||
        typeof rule.event.repeat !== 'boolean' || (rule.event.autostart !== undefined && typeof rule.event.autostart !== 'boolean')) fail(`${program.id}/${rule.id}: invalid or duplicate timer`);
    timers.add(rule.event.id);
  }
  for (const rule of program.rules) {
    id(rule?.id, `${program.id} rule ID`);
    if (ruleIds.has(rule.id)) fail(`${program.id}: duplicate rule ${rule.id}`);
    ruleIds.add(rule.id);
    if (!rule.event || !['enter', 'exit', 'tick', 'signal', 'input', 'contact', 'timer'].includes(rule.event.kind)) fail(`${program.id}/${rule.id}: invalid event`);
    if (rule.event.kind === 'signal') id(rule.event.id, `${program.id}/${rule.id} signal ID`);
    if (rule.event.kind === 'input') {
      id(rule.event.action, `${program.id}/${rule.id} input action`);
      if (!['pressed', 'just-pressed', 'just-released'].includes(rule.event.phase)) fail(`${program.id}/${rule.id}: invalid input phase`);
    }
    if (rule.event.kind === 'contact') {
      id(rule.event.left, `${program.id}/${rule.id} contact left object`);
      id(rule.event.right, `${program.id}/${rule.id} contact right object`);
      if (rule.event.left === rule.event.right || !['body', 'hurt', 'hit', 'trigger', 'interaction'].includes(rule.event.leftRole) ||
          !['body', 'hurt', 'hit', 'trigger', 'interaction'].includes(rule.event.rightRole) || !['enter', 'stay', 'exit'].includes(rule.event.phase)) fail(`${program.id}/${rule.id}: invalid contact event`);
    }
    if (!Array.isArray(rule.conditions) || !Array.isArray(rule.actions)) fail(`${program.id}/${rule.id}: conditions and actions must be arrays`);
    for (const condition of rule.conditions) {
      const variable = variables.get(condition?.variable);
      if (!variable) fail(`${program.id}/${rule.id}: unknown condition variable ${String(condition?.variable)}`);
      if (!['eq', 'ne', 'lt', 'lte', 'gt', 'gte'].includes(condition.operator)) fail(`${program.id}/${rule.id}: invalid condition operator`);
      valueFor(variable, condition.value, `${program.id}/${rule.id} condition value`);
      if (!['eq', 'ne'].includes(condition.operator) && variable.type !== 'number') fail(`${program.id}/${rule.id}: ordered comparison requires a number`);
    }
    for (const action of rule.actions) {
      if (rule.event.kind === 'exit' && action?.kind === 'switch-scene') fail(`${program.id}/${rule.id}: exit cannot switch scenes`);
      if (action?.kind === 'set' || action?.kind === 'add') {
        const variable = variables.get(action.variable);
        if (!variable) fail(`${program.id}/${rule.id}: unknown action variable ${String(action.variable)}`);
        if (action.kind === 'set') valueFor(variable, action.value, `${program.id}/${rule.id} set value`);
        else if (variable.type !== 'number' || !Number.isFinite(action.value)) fail(`${program.id}/${rule.id}: add requires a finite numeric variable and value`);
      } else if (action?.kind === 'emit') {
        id(action.signal, `${program.id}/${rule.id} emitted signal`);
        if (rule.event.kind === 'signal') {
          const edges = signalEdges.get(rule.event.id) ?? new Set<string>();
          edges.add(action.signal);
          signalEdges.set(rule.event.id, edges);
        }
      } else if (action?.kind === 'move-object') {
        id(action.object, `${program.id}/${rule.id} object name`);
        if (!Number.isFinite(action.vx) || !Number.isFinite(action.vy)) fail(`${program.id}/${rule.id}: move-object needs finite speeds`);
      } else if (action?.kind === 'move-grid-object') {
        id(action.object, `${program.id}/${rule.id} grid object`);
        if (!Number.isSafeInteger(action.dc) || !Number.isSafeInteger(action.dr) ||
          Math.abs(action.dc) + Math.abs(action.dr) !== 1) fail(`${program.id}/${rule.id}: move-grid-object needs one cardinal cell`);
      } else if (action?.kind === 'interact-grid') {
        id(action.actor, `${program.id}/${rule.id} grid actor`);
        id(action.target, `${program.id}/${rule.id} grid target`);
        id(action.signal, `${program.id}/${rule.id} interaction signal`);
        if (rule.event.kind === 'signal') {
          const edges = signalEdges.get(rule.event.id) ?? new Set<string>();
          edges.add(action.signal); signalEdges.set(rule.event.id, edges);
        }
      } else if (action?.kind === 'switch-scene') {
        id(action.scene, `${program.id}/${rule.id} scene ID`);
      } else if (action?.kind === 'play-sound') {
        id(action.sound, `${program.id}/${rule.id} sound ID`);
      } else if (action?.kind === 'set-sprite') {
        id(action.object, `${program.id}/${rule.id} sprite object`);
        if (typeof action.frame !== 'string' || !/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(action.frame)) fail(`${program.id}/${rule.id}: invalid managed frame ID`);
      } else if (action?.kind === 'play-animation') {
        id(action.object, `${program.id}/${rule.id} animation object`);
        id(action.clip, `${program.id}/${rule.id} animation clip`);
        if (action.restart !== undefined && typeof action.restart !== 'boolean') fail(`${program.id}/${rule.id}: restart must be boolean`);
      } else if (action?.kind === 'set-velocity') {
        id(action.object, `${program.id}/${rule.id} velocity object`);
        if (!['x', 'y'].includes(action.axis) || !Number.isFinite(action.value)) fail(`${program.id}/${rule.id}: invalid set-velocity action`);
      } else if (action?.kind === 'jump-object') {
        id(action.object, `${program.id}/${rule.id} jump object`);
        if (!Number.isFinite(action.speed) || action.speed <= 0) fail(`${program.id}/${rule.id}: jump speed must be positive`);
      } else if (action?.kind === 'start-timer') {
        id(action.timer, `${program.id}/${rule.id} timer`);
        if (!timers.has(action.timer) || (action.restart !== undefined && typeof action.restart !== 'boolean')) fail(`${program.id}/${rule.id}: unknown or invalid timer ${action.timer}`);
      } else if (action?.kind === 'stop-timer') {
        id(action.timer, `${program.id}/${rule.id} timer`);
        if (!timers.has(action.timer)) fail(`${program.id}/${rule.id}: unknown timer ${action.timer}`);
      } else if (action?.kind === 'save-state' || action?.kind === 'load-state') {
        id(action.slot, `${program.id}/${rule.id} save slot`);
      } else if (action?.kind === 'play-timeline' || action?.kind === 'stop-timeline') {
        id(action.timeline, `${program.id}/${rule.id} timeline ID`);
        if (!timelines.has(action.timeline) || action.kind === 'play-timeline' && action.restart !== undefined && typeof action.restart !== 'boolean') fail(`${program.id}/${rule.id}: unknown or invalid timeline ${action.timeline}`);
      } else if (action?.kind === 'extension') {
        id(action.id, `${program.id}/${rule.id} extension ID`);
        if (program.requiredExtensions !== undefined && !declaredExtensions.has(action.id)) fail(`${program.id}/${rule.id}: undeclared extension ${action.id}`);
        const extension = extensions[action.id];
        if (!extension || typeof extension.run !== 'function' || !extension.parameters || typeof extension.parameters !== 'object') fail(`${program.id}/${rule.id}: missing extension ${action.id}`);
        const expected = Object.keys(extension.parameters).sort();
        const supplied = action.args && typeof action.args === 'object' ? Object.keys(action.args).sort() : [];
        if (expected.join('|') !== supplied.join('|')) fail(`${program.id}/${rule.id}: extension ${action.id} arguments do not match its contract`);
        for (const key of expected) if (scalarType(action.args[key]) !== extension.parameters[key]) fail(`${program.id}/${rule.id}: extension ${action.id}.${key} has the wrong type`);
      } else fail(`${program.id}/${rule.id}: unknown action kind`);
    }
  }
  const visited = new Set<string>(), visiting = new Set<string>();
  const visit = (signal: string): void => {
    if (visiting.has(signal)) fail(`${program.id}: signal cycle involving ${signal}`);
    if (visited.has(signal)) return;
    visiting.add(signal);
    for (const target of Array.from(signalEdges.get(signal) ?? [])) visit(target);
    visiting.delete(signal);
    visited.add(signal);
  };
  for (const signal of Array.from(signalEdges.keys())) visit(signal);
}

type QueuedEvent = { event: VisualEvent; deltaSeconds: number };

/** Fixed-step rule runner. Signals queue until the next tick; they never reenter a rule. */
export class VisualBehaviorRunner {
  private readonly program: VisualBehaviorProgram;
  private readonly extensions: Readonly<Record<string, VisualExtension>>;
  private readonly host: VisualBehaviorHost;
  private readonly definitions: Map<string, VisualVariable>;
  private readonly values = new Map<string, VisualValue>();
  private readonly queue: QueuedEvent[] = [];
  private readonly contactState = new Map<string, boolean>();
  private readonly timerState = new Map<string, { remaining: number; active: boolean }>();
  private readonly timelineState = new Map<string, AnimationTimeline>();
  private active = false;
  private disposed = false;
  onTrace?: (ruleId: string, event: VisualEvent) => void;

  constructor(program: VisualBehaviorProgram, extensions: Readonly<Record<string, VisualExtension>> = {}, host: VisualBehaviorHost = {}) {
    validateVisualBehavior(program, extensions);
    if (program.rules.some(rule => rule.event.kind === 'input') && !host.input) fail(`${program.id}: input rules need an input host`);
    for (const rule of program.rules) if (rule.event.kind === 'input' && host.input?.hasAction && !host.input.hasAction(rule.event.action)) fail(`${program.id}/${rule.id}: input action ${rule.event.action} is not bound`);
    for (const rule of program.rules) for (const action of rule.actions) {
      if (action.kind === 'move-object' && !host.moveObject) fail(`${program.id}: move-object needs a scene host`);
      if (action.kind === 'move-grid-object' && !host.moveGridObject) fail(`${program.id}: move-grid-object needs a map host`);
      if (action.kind === 'interact-grid' && !host.interactGrid) fail(`${program.id}: interact-grid needs a map host`);
      if (action.kind === 'switch-scene' && !host.switchScene) fail(`${program.id}: switch-scene needs a scene host`);
      if (action.kind === 'play-sound' && !host.playSound) fail(`${program.id}: play-sound needs an audio host`);
      if (action.kind === 'set-sprite' && !host.setSprite) fail(`${program.id}: set-sprite needs a scene host`);
      if (action.kind === 'play-animation' && !host.playAnimation) fail(`${program.id}: play-animation needs an animation host`);
      if (action.kind === 'set-velocity' && !host.setVelocity) fail(`${program.id}: set-velocity needs a kinematic host`);
      if (action.kind === 'jump-object' && !host.jumpObject) fail(`${program.id}: jump-object needs a kinematic host`);
      if (action.kind === 'save-state' && !host.saveState) fail(`${program.id}: save-state needs a persistence host`);
      if (action.kind === 'load-state' && !host.loadState) fail(`${program.id}: load-state needs a persistence host`);
    }
    if (program.rules.some(rule => rule.event.kind === 'contact') && !host.contact) fail(`${program.id}: contact rules need a frame-region host`);
    if (program.timelines?.length && !host.setTimelineProperty) fail(`${program.id}: timelines need an object property host`);
    this.program = structuredClone(program);
    this.extensions = { ...extensions };
    this.host = host;
    this.definitions = new Map(this.program.variables.map(variable => [variable.id, variable]));
    for (const variable of this.program.variables) this.values.set(variable.id, variable.initial);
  }

  get Id(): string { return this.program.id; }
  get IsActive(): boolean { return this.active; }
  get IsDisposed(): boolean { return this.disposed; }

  enter(): void {
    if (this.disposed) fail(`${this.Id}: cannot enter a disposed runner`);
    if (this.active) return;
    for (const variable of this.program.variables) if (variable.scope === 'scene') this.values.set(variable.id, variable.initial);
    this.queue.length = 0;
    this.contactState.clear();
    this.timerState.clear();
    this.timelineState.clear();
    for (const rule of this.program.rules) if (rule.event.kind === 'timer') this.timerState.set(rule.event.id,
      { remaining: rule.event.seconds, active: rule.event.autostart !== false });
    this.active = true;
    this.queue.push({ event: { kind: 'enter' }, deltaSeconds: 0 });
  }

  leave(): void {
    if (this.active) {
      try {
        const event: VisualEvent = { kind: 'exit' };
        for (const rule of this.program.rules) if (rule.event.kind === 'exit' && rule.conditions.every(condition => this.check(condition))) {
          this.onTrace?.(rule.id, event);
          for (const action of rule.actions) this.run(action, 0);
        }
      } finally { this.clearActive(); }
    } else this.clearActive();
  }
  private clearActive(): void { this.active = false; this.queue.length = 0; this.contactState.clear(); this.timerState.clear();
    for (const timeline of Array.from(this.timelineState.values())) timeline.stop();
    this.timelineState.clear(); }
  dispose(): void { this.leave(); this.disposed = true; this.onTrace = undefined; }

  get(variable: string): VisualValue {
    if (!this.definitions.has(variable)) fail(`${this.Id}: unknown variable ${variable}`);
    return this.values.get(variable)!;
  }

  set(variable: string, value: VisualValue): void {
    const definition = this.definitions.get(variable);
    if (!definition) fail(`${this.Id}: unknown variable ${variable}`);
    valueFor(definition, value, `${this.Id} variable ${variable}`);
    this.values.set(variable, value);
  }

  emit(signal: string): void {
    id(signal, `${this.Id} signal ID`);
    if (this.active) {
      if (this.queue.length >= MAX_EVENTS_PER_TICK) { this.clearActive(); fail(`${this.Id}: signal queue budget exceeded`); }
      this.queue.push({ event: { kind: 'signal', id: signal }, deltaSeconds: 0 });
    }
  }

  /** Samples managed frame contacts after authored movement; matching events run next fixed step. */
  captureContacts(): void {
    if (!this.active || this.disposed) return;
    const samples = new Map<string, { event: Extract<VisualEvent, { kind: 'contact' }>; touching: boolean }>();
    for (const rule of this.program.rules) if (rule.event.kind === 'contact') {
      const event = rule.event;
      const key = [event.left, event.right, event.leftRole, event.rightRole].join('|');
      if (!samples.has(key)) samples.set(key, { event, touching: this.host.contact!(event.left, event.right, event.leftRole, event.rightRole) });
    }
    for (const [key, sample] of Array.from(samples.entries())) {
      const wasTouching = this.contactState.get(key) ?? false;
      const phase: Extract<VisualEvent, { kind: 'contact' }>['phase'] | null =
        sample.touching ? wasTouching ? 'stay' : 'enter' : wasTouching ? 'exit' : null;
      this.contactState.set(key, sample.touching);
      if (!phase) continue;
      const event = { ...sample.event, phase };
      if (!this.program.rules.some(rule => rule.event.kind === 'contact' && rule.event.left === event.left && rule.event.right === event.right &&
        rule.event.leftRole === event.leftRole && rule.event.rightRole === event.rightRole && rule.event.phase === phase)) continue;
      if (this.queue.length >= MAX_EVENTS_PER_TICK) { this.clearActive(); fail(`${this.Id}: contact queue budget exceeded`); }
      this.queue.push({ event, deltaSeconds: 0 });
    }
  }

  tick(deltaSeconds: number): void {
    if (!this.active || this.disposed) return;
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) fail(`${this.Id}: invalid fixed delta`);
    const ready = this.queue.splice(0);
    for (const rule of this.program.rules) if (rule.event.kind === 'input') {
      const { action, phase } = rule.event;
      const input = this.host.input!;
      const active = phase === 'pressed' ? input.isActionPressed(action) : phase === 'just-pressed' ? input.isActionJustPressed(action) : input.isActionJustReleased(action);
      if (active && !ready.some(item => item.event.kind === 'input' && item.event.action === action && item.event.phase === phase)) ready.push({ event: rule.event, deltaSeconds });
    }
    for (const rule of this.program.rules) if (rule.event.kind === 'timer') {
      const state = this.timerState.get(rule.event.id)!;
      if (!state.active) continue;
      state.remaining -= deltaSeconds;
      if (state.remaining > 0) continue;
      ready.push({ event: rule.event, deltaSeconds });
      if (rule.event.repeat) state.remaining = rule.event.seconds - ((-state.remaining) % rule.event.seconds);
      else state.active = false;
    }
    ready.push({ event: { kind: 'tick' }, deltaSeconds });
    let events = 0, actions = 0;
    try {
      for (const timeline of Array.from(this.timelineState.values())) timeline.update(deltaSeconds);
      for (const current of ready) {
        if (!this.active) break;
        if (++events > MAX_EVENTS_PER_TICK) fail(`${this.Id}: event budget exceeded`);
        for (const rule of this.program.rules) {
          if (!this.active) break;
          if (rule.event.kind !== current.event.kind || (rule.event.kind === 'signal' && rule.event.id !== (current.event as { id: string }).id) ||
              (rule.event.kind === 'input' && (rule.event.action !== (current.event as { action: string }).action || rule.event.phase !== (current.event as { phase: string }).phase)) ||
              (rule.event.kind === 'timer' && rule.event.id !== (current.event as { id: string }).id) ||
              (rule.event.kind === 'contact' && (rule.event.left !== (current.event as typeof rule.event).left || rule.event.right !== (current.event as typeof rule.event).right ||
                rule.event.leftRole !== (current.event as typeof rule.event).leftRole || rule.event.rightRole !== (current.event as typeof rule.event).rightRole ||
                rule.event.phase !== (current.event as typeof rule.event).phase))) continue;
          if (!rule.conditions.every(condition => this.check(condition))) continue;
          this.onTrace?.(rule.id, current.event);
          for (const action of rule.actions) {
            if (!this.active) break;
            if (++actions > MAX_ACTIONS_PER_TICK) fail(`${this.Id}: action budget exceeded at ${rule.id}`);
            try { this.run(action, current.deltaSeconds); }
            catch (error) { throw new Error(`${this.Id}/${rule.id}: ${error instanceof Error ? error.message : String(error)}`); }
          }
        }
      }
    } catch (error) {
      this.clearActive();
      throw error;
    }
  }

  snapshot(): VisualBehaviorSnapshot {
    const variables: Record<string, VisualValue> = {};
    for (const definition of this.program.variables) if (definition.scope === 'save') variables[definition.id] = this.get(definition.id);
    return { schemaVersion: 1, programId: this.Id, variables };
  }

  restore(snapshot: VisualBehaviorSnapshot): void {
    if (snapshot?.schemaVersion !== 1 || snapshot.programId !== this.Id || !snapshot.variables || typeof snapshot.variables !== 'object') fail(`${this.Id}: incompatible saved state`);
    const saved = this.program.variables.filter(variable => variable.scope === 'save');
    if (Object.keys(snapshot.variables).sort().join('|') !== saved.map(variable => variable.id).sort().join('|')) fail(`${this.Id}: saved variable set changed`);
    for (const variable of saved) valueFor(variable, snapshot.variables[variable.id], `${this.Id} saved ${variable.id}`);
    for (const variable of saved) this.values.set(variable.id, snapshot.variables[variable.id]);
  }

  private check(condition: VisualCondition): boolean {
    const left = this.get(condition.variable), right = condition.value;
    switch (condition.operator) {
      case 'eq': return left === right;
      case 'ne': return left !== right;
      case 'lt': return (left as number) < (right as number);
      case 'lte': return (left as number) <= (right as number);
      case 'gt': return (left as number) > (right as number);
      case 'gte': return (left as number) >= (right as number);
    }
  }

  private getTimeline(id: string): AnimationTimeline {
    const existing = this.timelineState.get(id);
    if (existing) return existing;
    const definition = this.program.timelines!.find(item => item.id === id)!;
    const timeline = new AnimationTimeline(definition.duration, definition.loop);
    for (const track of definition.tracks) {
      const target: Record<string, number> = {};
      Object.defineProperty(target, 'value', { set: (value: number) => this.host.setTimelineProperty!(track.object, track.property, value) });
      timeline.addTrack({ target, property: 'value', keyframes: track.keyframes });
    }
    for (const cue of definition.cues) timeline.addCue(cue.time, () => this.emit(cue.signal));
    this.timelineState.set(id, timeline);
    return timeline;
  }

  private run(action: VisualAction, deltaSeconds: number): void {
    if (action.kind === 'set') this.set(action.variable, action.value);
    else if (action.kind === 'add') this.set(action.variable, (this.get(action.variable) as number) + action.value);
    else if (action.kind === 'emit') this.emit(action.signal);
    else if (action.kind === 'move-object') this.host.moveObject!(action.object, action.vx * deltaSeconds, action.vy * deltaSeconds);
    else if (action.kind === 'move-grid-object') this.host.moveGridObject!(action.object, action.dc, action.dr);
    else if (action.kind === 'interact-grid') { if (this.host.interactGrid!(action.actor, action.target)) this.emit(action.signal); }
    else if (action.kind === 'switch-scene') this.host.switchScene!(action.scene);
    else if (action.kind === 'play-sound') this.host.playSound!(action.sound);
    else if (action.kind === 'set-sprite') this.host.setSprite!(action.object, action.frame);
    else if (action.kind === 'play-animation') this.host.playAnimation!(action.object, action.clip, action.restart ?? false, action.direction);
    else if (action.kind === 'set-velocity') this.host.setVelocity!(action.object, action.axis, action.value);
    else if (action.kind === 'jump-object') this.host.jumpObject!(action.object, action.speed);
    else if (action.kind === 'start-timer') {
      const timer = this.timerState.get(action.timer)!;
      if (!timer.active || action.restart) {
        timer.remaining = (this.program.rules.find(rule => rule.event.kind === 'timer' && rule.event.id === action.timer)!.event as Extract<VisualEvent, { kind: 'timer' }>).seconds;
        timer.active = true;
      }
    }
    else if (action.kind === 'stop-timer') this.timerState.get(action.timer)!.active = false;
    else if (action.kind === 'play-timeline') this.getTimeline(action.timeline).play(action.restart ?? true);
    else if (action.kind === 'stop-timeline') this.getTimeline(action.timeline).stop();
    else if (action.kind === 'save-state') this.host.saveState!(action.slot, this.snapshot());
    else if (action.kind === 'load-state') {
      const saved = this.host.loadState!(action.slot, this.Id);
      if (!saved) fail(`${this.Id}: no saved state in slot ${action.slot}`);
      this.restore(saved);
    }
    else this.extensions[action.id].run({ deltaSeconds, get: name => this.get(name), set: (name, value) => this.set(name, value), emit: signal => this.emit(signal) }, Object.freeze({ ...action.args }));
  }
}
