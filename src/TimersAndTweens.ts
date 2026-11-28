/** Listener callback signature for `Signal<T>`. */
export type SignalHandler<T> = (payload: T) => void;

/** Lightweight typed event emitter for decoupled gameplay, UI, and audio notifications. */
export class Signal<T = void> {
  private _handlers: Set<SignalHandler<T>> = new Set();

  /** Subscribes a listener and returns an unsubscribe function. */
  connect(handler: SignalHandler<T>): () => void {
    this._handlers.add(handler);
    return () => this.disconnect(handler);
  }

  /** Unsubscribes a listener. */
  disconnect(handler: SignalHandler<T>) {
    this._handlers.delete(handler);
  }

  /** Removes all listeners. */
  clear() {
    this._handlers.clear();
  }

  /** Invokes all connected listeners with `payload`. */
  emit(payload: T) {
    const list = Array.from(this._handlers);
    for (let i = 0; i < list.length; i += 1) {
      list[i](payload);
    }
  }
}

interface TimerEntry {
  id: number;
  interval: number;
  remaining: number;
  repeat: boolean;
  callback: () => void;
}

/** Pause-aware simulation timer manager stepped by `Game.step()`. */
export class TimerManager {
  private _nextId = 1;
  private _timers: TimerEntry[] = [];

  /**
   * Schedules a one-shot callback after `delaySeconds` of active simulation time.
   * @returns Numeric timer ID that can be passed to `cancel(id)`.
   */
  after(delaySeconds: number, callback: () => void): number {
    const id = this._nextId++;
    this._timers.push({
      id,
      interval: Math.max(0, delaySeconds),
      remaining: Math.max(0, delaySeconds),
      repeat: false,
      callback,
    });
    return id;
  }

  /**
   * Schedules a recurring callback every `intervalSeconds` of active simulation time.
   * @returns Numeric timer ID that can be passed to `cancel(id)`.
   */
  every(intervalSeconds: number, callback: () => void): number {
    const id = this._nextId++;
    const safeInterval = Math.max(0.001, intervalSeconds);
    this._timers.push({
      id,
      interval: safeInterval,
      remaining: safeInterval,
      repeat: true,
      callback,
    });
    return id;
  }

  /** Cancels a scheduled timer by ID. */
  cancel(id: number): boolean {
    const before = this._timers.length;
    this._timers = this._timers.filter((t) => t.id !== id);
    return this._timers.length !== before;
  }

  /** Removes all scheduled timers. */
  clear() {
    this._timers = [];
  }

  /** Advances all active timers by `timeDelta` seconds. */
  update(timeDelta: number) {
    if (timeDelta <= 0 || this._timers.length === 0) return;
    const completedIds = new Set<number>();
    const snapshot = [...this._timers];
    for (let i = 0; i < snapshot.length; i += 1) {
      const t = snapshot[i];
      if (!this._timers.includes(t)) continue;
      t.remaining -= timeDelta;
      if (t.remaining <= 0) {
        if (t.repeat) {
          while (t.remaining <= 0 && this._timers.includes(t)) {
            t.remaining += t.interval;
            t.callback();
          }
        } else {
          completedIds.add(t.id);
          t.callback();
        }
      }
    }
    if (completedIds.size > 0) {
      this._timers = this._timers.filter((t) => !completedIds.has(t.id));
    }
  }
}

/** Easing function mapping normalized progress `t` in `0..1` to eased progress. */
export type EasingFunction = (t: number) => number;

/** Common built-in easing curves for `TweenManager`. */
export const Easing = {
  linear: (t: number) => t,
  easeInQuad: (t: number) => t * t,
  easeOutQuad: (t: number) => t * (2 - t),
  easeInOutQuad: (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
};

interface TweenEntry {
  id: number;
  target: Record<string, any>;
  startValues: Record<string, number>;
  endValues: Record<string, number>;
  duration: number;
  elapsed: number;
  easing: EasingFunction;
  onComplete?: () => void;
}

/** Pause-aware property tweening manager stepped by `Game.step()`. */
export class TweenManager {
  private _nextId = 1;
  private _tweens: TweenEntry[] = [];

  /**
   * Tweens numeric properties on `target` to `props` over `durationSeconds`.
   * @param target - Object whose numeric fields will be mutated.
   * @param props - Target property values.
   * @param durationSeconds - Tween duration in seconds.
   * @param easing - Easing curve (defaults to `Easing.linear`).
   * @param onComplete - Optional completion callback.
   * @returns Numeric tween ID for cancellation via `cancel(id)`.
   */
  to(
    target: Record<string, any>,
    props: Record<string, number>,
    durationSeconds: number,
    easing: EasingFunction = Easing.linear,
    onComplete?: () => void
  ): number {
    const id = this._nextId++;
    const startValues: Record<string, number> = {};
    const keys = Object.keys(props);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      startValues[k] = typeof target[k] === 'number' ? target[k] : 0;
    }
    this._tweens.push({
      id,
      target,
      startValues,
      endValues: { ...props },
      duration: Math.max(0.0001, durationSeconds),
      elapsed: 0,
      easing,
      onComplete,
    });
    return id;
  }

  /** Cancels an active tween by ID. */
  cancel(id: number): boolean {
    const before = this._tweens.length;
    this._tweens = this._tweens.filter((t) => t.id !== id);
    return this._tweens.length !== before;
  }

  /** Removes all active tweens. */
  clear() {
    this._tweens = [];
  }

  /** Advances all active tweens by `timeDelta` seconds. */
  update(timeDelta: number) {
    if (timeDelta <= 0 || this._tweens.length === 0) return;
    const finishedIds = new Set<number>();
    const snapshot = [...this._tweens];

    for (let i = 0; i < snapshot.length; i += 1) {
      const tw = snapshot[i];
      if (!this._tweens.includes(tw)) continue;
      tw.elapsed = Math.min(tw.duration, tw.elapsed + timeDelta);
      const rawT = tw.elapsed / tw.duration;
      const eased = tw.easing(rawT);
      if (!this._tweens.includes(tw)) continue;
      const keys = Object.keys(tw.endValues);
      for (let j = 0; j < keys.length; j += 1) {
        const k = keys[j];
        const start = tw.startValues[k];
        const end = tw.endValues[k];
        tw.target[k] = start + (end - start) * eased;
      }
      if (tw.elapsed >= tw.duration) {
        finishedIds.add(tw.id);
        tw.onComplete?.();
      }
    }

    if (finishedIds.size > 0) {
      this._tweens = this._tweens.filter((t) => !finishedIds.has(t.id));
    }
  }
}
