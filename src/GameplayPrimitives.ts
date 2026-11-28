import { Signal } from './TimersAndTweens';

/** Lifecycle callbacks and transition guard for a state in `StateMachine`. */
export interface StateDefinition<TState extends string, TContext = unknown> {
  /** Optional guard evaluated before entering this state. */
  canEnter?: (from: TState | null, context: TContext) => boolean;
  /** Called once when entering this state. */
  onEnter?: (from: TState | null, context: TContext) => void;
  /** Called on each `StateMachine.update(dt)` tick while this state is active. */
  onUpdate?: (timeDelta: number, context: TContext, stateElapsed: number) => void;
  /** Called once when leaving this state. */
  onExit?: (to: TState, context: TContext) => void;
}

/** Transition event payload emitted by `StateMachine.onTransition`. */
export interface StateTransitionEvent<TState extends string> {
  from: TState | null;
  to: TState;
}

/**
 * Genre-agnostic finite state machine for fighters, sports AI, shooter enemies,
 * platformer controllers, and UI/game flows.
 */
export class StateMachine<TState extends string = string, TContext = unknown> {
  /** Emitted whenever the active state changes. */
  readonly onTransition: Signal<StateTransitionEvent<TState>> = new Signal<StateTransitionEvent<TState>>();

  private _states: Map<TState, StateDefinition<TState, TContext>> = new Map();
  private _current: TState | null = null;
  private _elapsed = 0;
  private _context: TContext;

  constructor(context: TContext, initialStates?: Partial<Record<TState, StateDefinition<TState, TContext>>>) {
    this._context = context;
    if (initialStates) {
      for (const key of Object.keys(initialStates) as TState[]) {
        const def = initialStates[key];
        if (def) this._states.set(key, def);
      }
    }
  }

  /** Currently active state ID, or `null` if not started. */
  get Current(): TState | null {
    return this._current;
  }

  /** Seconds elapsed since entering the current state. */
  get StateElapsed(): number {
    return this._elapsed;
  }

  /** Mutable context passed to all state hooks. */
  get Context(): TContext {
    return this._context;
  }

  /** Registers or replaces a state definition. */
  addState(name: TState, definition: StateDefinition<TState, TContext>): this {
    this._states.set(name, definition);
    return this;
  }

  /**
   * Transitions to `nextState` if registered and allowed by `canEnter`.
   * Returns `true` if the transition occurred, `false` if blocked or already in `nextState`.
   */
  setState(nextState: TState, force = false): boolean {
    const nextDef = this._states.get(nextState);
    if (!nextDef) {
      throw new Error(`State '${nextState}' is not registered in StateMachine.`);
    }
    if (!force && this._current === nextState) {
      return false;
    }
    if (!force && nextDef.canEnter && !nextDef.canEnter(this._current, this._context)) {
      return false;
    }

    const prev = this._current;
    if (prev !== null) {
      this._states.get(prev)?.onExit?.(nextState, this._context);
    }

    this._current = nextState;
    this._elapsed = 0;
    nextDef.onEnter?.(prev, this._context);
    this.onTransition.emit({ from: prev, to: nextState });
    return true;
  }

  /** Advances elapsed time and calls `onUpdate` on the active state. */
  update(timeDelta: number) {
    if (this._current === null) return;
    this._elapsed += timeDelta;
    this._states.get(this._current)?.onUpdate?.(timeDelta, this._context, this._elapsed);
  }
}

/** Configuration for `ObjectPool<T>`. */
export interface ObjectPoolOptions<T> {
  /** Factory creating a new pooled instance when the free list is empty. */
  create: () => T;
  /** Optional reset hook invoked when an instance is acquired or released. */
  reset?: (item: T) => void;
  /** Number of instances to pre-allocate immediately (default `0`). */
  initialSize?: number;
  /** Optional hard cap on total tracked instances (`Infinity` by default). */
  maxSize?: number;
}

/**
 * Generic zero-GC object pool for projectiles, hitboxes, coins, balls, and floating text.
 */
export class ObjectPool<T> {
  private _create: () => T;
  private _reset?: (item: T) => void;
  private _maxSize: number;
  private _free: T[] = [];
  private _active: Set<T> = new Set();

  constructor(options: ObjectPoolOptions<T>) {
    this._create = options.create;
    this._reset = options.reset;
    this._maxSize = options.maxSize ?? Infinity;
    const prewarm = Math.min(options.initialSize ?? 0, this._maxSize);
    for (let i = 0; i < prewarm; i += 1) {
      this._free.push(this._create());
    }
  }

  /** Number of currently checked-out instances. */
  get ActiveCount(): number {
    return this._active.size;
  }

  /** Number of idle instances ready in the free list. */
  get AvailableCount(): number {
    return this._free.length;
  }

  /** Checks out an instance from the pool, or returns `null` if `maxSize` is reached. */
  acquire(): T | null {
    let item: T;
    if (this._free.length > 0) {
      item = this._free.pop()!;
    } else if (this._active.size + this._free.length < this._maxSize) {
      item = this._create();
    } else {
      return null;
    }
    this._reset?.(item);
    this._active.add(item);
    return item;
  }

  /** Returns an active instance to the free list. */
  release(item: T): boolean {
    if (!this._active.delete(item)) return false;
    this._reset?.(item);
    this._free.push(item);
    return true;
  }

  /** Releases all currently active instances back into the free list. */
  releaseAll() {
    for (const item of Array.from(this._active)) {
      this.release(item);
    }
  }

  /** Iterates over currently active pooled instances. */
  forEachActive(fn: (item: T) => void) {
    this._active.forEach((item) => fn(item));
  }
}

/** Change event emitted by `Blackboard.onChange` and key watchers. */
export interface BlackboardChangeEvent<T = unknown> {
  key: string;
  value: T;
  previous: T | undefined;
}

/**
 * Genre-agnostic, serializable key-value state store with reactive key watchers.
 * Ideal for match scores, round timers, combo counters, ammo, or story flags.
 */
export class Blackboard {
  /** Emitted whenever any key changes via `set()`, `increment()`, or `delete()`. */
  readonly onChange: Signal<BlackboardChangeEvent> = new Signal<BlackboardChangeEvent>();

  private _data: Map<string, unknown> = new Map();
  private _watchers: Map<string, Set<(value: any, previous: any) => void>> = new Map();

  constructor(initialData?: Record<string, unknown>) {
    if (initialData) {
      this.fromJSON(initialData);
    }
  }

  get<T = unknown>(key: string, fallback?: T): T {
    if (!this._data.has(key)) return fallback as T;
    return this._data.get(key) as T;
  }

  has(key: string): boolean {
    return this._data.has(key);
  }

  set<T = unknown>(key: string, value: T): T {
    const previous = this._data.get(key) as T | undefined;
    this._data.set(key, value);
    if (!Object.is(previous, value)) {
      this.notify(key, value, previous);
    }
    return value;
  }

  /** Adds `delta` (default `1`) to a numeric key (initializing from `0` if unset). */
  increment(key: string, delta = 1): number {
    const current = this.get<number>(key, 0);
    const next = (typeof current === 'number' ? current : 0) + delta;
    return this.set(key, next);
  }

  delete(key: string): boolean {
    if (!this._data.has(key)) return false;
    const previous = this._data.get(key);
    this._data.delete(key);
    this.notify(key, undefined, previous);
    return true;
  }

  /** Subscribes to changes on a single `key` and returns an unsubscribe callback. */
  watch<T = unknown>(key: string, listener: (value: T | undefined, previous: T | undefined) => void): () => void {
    let set = this._watchers.get(key);
    if (!set) {
      set = new Set();
      this._watchers.set(key, set);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
    };
  }

  /** Serializes all entries to a plain JSON object (compatible with `SaveManager`). */
  toJSON(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    this._data.forEach((v, k) => {
      out[k] = v;
    });
    return out;
  }

  /** Replaces all entries from a plain JSON object. */
  fromJSON(data: Record<string, unknown>) {
    this._data.clear();
    for (const [k, v] of Object.entries(data)) {
      this._data.set(k, v);
    }
  }

  private notify(key: string, value: unknown, previous: unknown) {
    this.onChange.emit({ key, value, previous });
    const set = this._watchers.get(key);
    if (set) {
      set.forEach((fn) => fn(value, previous));
    }
  }
}
