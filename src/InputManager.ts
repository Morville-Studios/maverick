import { controlProfile, type ControlProfile, type InputDevice } from './ControlProfile';
import { InputContexts, containsTouch, type InputLayer } from './InputContexts';
import type { GameMouseButtons } from './CanvasInput';
import type { FixedInputFrame } from './FixedReplay';

export interface CompositeControl {
  /** Base action names required together, e.g. ['sprint','forward']. */
  all?:readonly string[];
  /** Digital directions or a signed gamepad axis. Opposite keys cancel. */
  axis?:{positive?:string;negative?:string;stick?:number;gamepadIndex?:number};
  holdTicks?:number;
}

/** Active touch point in logical canvas coordinates. */
export interface TouchPoint {
  id: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
}

/** Input binding target: keyboard `key`, `GameMouseButtons`, Gamepad button, or virtual touch rectangle. */
export type InputBinding =
  | string
  | { mouseButton: GameMouseButtons }
  | { gamepadButton: number; gamepadIndex?: number }
  | { touchRect: { x: number; y: number; width: number; height: number } };

/**
 * Action-mapped input state tracker supporting `isActionPressed`, `isActionJustPressed`,
 * and `isActionJustReleased` per fixed simulation step across keyboard, mouse, gamepad, and touch.
 */
export class InputManager {
  private layers: InputLayer[] = [];
  private contexts?: InputContexts;
  private get activeBindings() { return this.contexts?.actions ?? this._bindings; }

  /**
   * Route shared controls to the highest priority context, newest first on ties.
   * The saved profile is the fallback. Call the returned remover when leaving the mode.
   * Changes take effect on the next fixed input update.
   */
  pushContext(actions: ControlProfile['actions'], priority = 0): () => void {
    if (!Number.isFinite(priority)) throw new RangeError('Invalid input context priority');
    const layer = {priority, actions:controlProfile({actions}).actions};
    for (const name of Object.keys(layer.actions)) {
      if (this.composites.has(name)) throw new RangeError('Context shadows composite ' + name);
    }
    this.layers.push(layer);
    this.refreshContexts();
    return () => {
      const index = this.layers.indexOf(layer);
      if (index < 0) return;
      this.layers.splice(index, 1);
      this.refreshContexts();
    };
  }

  private refreshContexts() {
    if (!this.contexts && !this.layers.length) return;
    const before = this.contexts ?? new InputContexts(this._bindings, []);
    const next = new InputContexts(this._bindings, this.layers);
    // Only block controls whose owner changed. Unrelated held inputs keep their edges.
    this._keysDown.forEach(key => {
      if (before.keys.get(key) !== next.keys.get(key)) {
        this._blockedKeys.add(key);
        this._keysDown.delete(key);
      }
    });
    this._mouseDown.forEach(button => {
      if (before.buttons.get(button) !== next.buttons.get(button)) {
        this._blockedMouse.add(button);
        this._mouseDown.delete(button);
      }
    });
    this._gamepadDown.forEach((buttons, index) => buttons.forEach(button => {
      const key = index + ':' + button;
      if (before.gamepads.get(key) !== next.gamepads.get(key)) this.captureGamepadButton(button, index);
    }));
    this._touches.forEach(({x,y}, id) => {
      if (before.touchOwner(x,y) !== next.touchOwner(x,y)) {
        this._blockedTouches.add(id);
        this._touches.delete(id);
      }
    });
    this.contexts = this.layers.length ? next : undefined;
  }

  private composites=new Map<string,{spec:CompositeControl;ticks:number;value:number}>();
  private resetComposites(){
    this.composites.forEach((state,name)=>{
      state.ticks=state.value=0;
      this._currActions.delete(name);this._prevActions.delete(name);
    });
  }

  /** Composites reference ordinary actions. Their hold clock advances once per fixed tick. */
  bindComposite(name:string,spec:CompositeControl){
    const {holdTicks=1,all=[],axis}=spec;
    const inputs=[...all,axis?.positive,axis?.negative].filter((s):s is string=>s!==undefined);
    if(!name||this.activeBindings.has(name)||!Number.isInteger(holdTicks)||holdTicks<1||
       !inputs.length&&axis?.stick===undefined||inputs.some(s=>!this.activeBindings.has(s))||
       axis?.stick!==undefined&&(!Number.isInteger(axis.stick)||axis.stick<0))
      throw RangeError('Invalid composite control '+name);
    this._prevActions.delete(name);this._currActions.delete(name);
    this.composites.set(name,{spec:structuredClone(spec),ticks:0,value:0});
  }

  actionValue(name:string){return this.composites.get(name)?.value??Number(this.isActionPressed(name));}

  private _bindings: Map<string, InputBinding[]> = new Map();
  private _currentDevice: InputDevice | null = null;
  private _activeAxes = new Set<string>();
  private _sensitivity = 1;
  private _deadzone = 0.15;
  private _invertedAxes = new Set<number>();

  /** Last newly pressed control or stick engagement, for on-screen hints. */
  get currentDevice(): InputDevice | null { return this._currentDevice; }

  /** Replace bindings as one operation. Held controls require release on a profile switch. */
  applyProfile(value: ControlProfile) {
    const profile = controlProfile(value);
    if (!this._suppressed) { this.setSuppressed(true); this.setSuppressed(false); }
    this._bindings.clear();
    for (const name of Object.keys(profile.actions)) {
      this.composites.delete(name);
      this._bindings.set(name, [...profile.actions[name]]);
    }
    this.refreshContexts();
    this._sensitivity = profile.sensitivity!;
    this._deadzone = profile.deadzone!;
    // A lower dead zone can expose a held stick that was previously treated as neutral.
    this._pads.forEach((pad, i) => {
      if (pad.connected !== false) this.pollAxes(pad, pad.index ?? i, true);
    });
    this._invertedAxes = new Set(profile.invertedAxes);
  }

  /** Return a copy suitable for remapping or saving. */
  getProfile(): ControlProfile {
    const actions: ControlProfile['actions'] = Object.create(null);
    this._bindings.forEach((bindings, name) => { actions[name] = bindings; });
    return controlProfile({ actions, deadzone: this._deadzone, sensitivity: this._sensitivity,
      invertedAxes: Array.from(this._invertedAxes) });
  }

  private _keysDown: Set<string> = new Set();
  private _mouseDown: Set<GameMouseButtons> = new Set();
  private _polledButtonCounts = new Map<number, number>();
  private _gamepadDown: Map<number, Set<number>> = new Map();
  private _touches: Map<number, TouchPoint> = new Map();
  private _prevActions: Set<string> = new Set();
  private _currActions: Set<string> = new Set();
  private _suppressed = false;
  private replayInput?:FixedInputFrame;

  /** @internal Called only after the game admits a validated replay tick. */
  applyRecordedFrame(frame:FixedInputFrame, unsupported:string[]) {
    this.clearAll();
    this.replayInput=frame;
    if(this._suppressed)return;
    if(!frame.controls && frame.axes.length)unsupported.push('legacy-axis-layout');
    const bindings=this.activeBindings;
    for(const action of [...frame.held,...frame.released]){
      const composite=this.composites.get(action);
      if(!composite&&!bindings.get(action)?.length){
        unsupported.push('unbound:'+action);
        continue;
      }
      if(frame.released.includes(action)){
        this._prevActions.add(action);
        continue;
      }
      this._currActions.add(action);
      if(!frame.pressed.includes(action))this._prevActions.add(action);
      if(composite){
        const value=frame.controls?.values[action];
        if(typeof value!=='number')unsupported.push('composite:'+action);
        composite.value=typeof value==='number'?value:1;
      }
    }
    for(const t of frame.touches)this._touches.set(t.id,{...t});
  }
  private _blockedKeys = new Set<string>();
  private _blockedMouse = new Set<GameMouseButtons>();
  private _blockedGamepad = new Set<string>();
  private _blockedAxes = new Set<string>();
  private _blockedTouches = new Set<number>();
  /** Whether a key must be released before it can become gameplay input again. */
  isKeyBlocked(key: string): boolean { return this._suppressed || this._blockedKeys.has(key); }

  /** Suppress gameplay input until modal ownership ends; held controls require release. */
  setSuppressed(suppressed: boolean): void {
    if (suppressed === this._suppressed) return;
    if (suppressed) {
      for (const key of Array.from(this._keysDown)) this._blockedKeys.add(key);
      for (const button of Array.from(this._mouseDown)) this._blockedMouse.add(button);
      for (const [index, buttons] of Array.from(this._gamepadDown)) for (const button of Array.from(buttons)) this._blockedGamepad.add(`${index}:${button}`);
      for (const id of Array.from(this._touches.keys())) this._blockedTouches.add(id);
      this._activeAxes.forEach(key => this._blockedAxes.add(key));
      this._keysDown.clear(); this._mouseDown.clear(); this._gamepadDown.clear(); this._touches.clear();
      this._prevActions.clear(); this._currActions.clear();this.resetComposites();
    }
    this._suppressed = suppressed;
  }

  /**
   * Binds a named gameplay action (e.g. `'jump'`, `'confirm'`) to one or more keys or mouse buttons.
   * @param action - Logical action name.
   * @param bindings - Array of keyboard key strings or `{ mouseButton }` descriptors.
   */
  bindAction(action: string, bindings: InputBinding[]) {
    if(this._bindings.has(action))this.resetComposites();
    this.composites.delete(action);
    this._bindings.set(action, [...bindings]);
    this.refreshContexts();
  }

  /** Returns whether a named action has been bound before gameplay starts. */
  hasAction(action: string): boolean { return this.activeBindings.has(action)||this.composites.has(action); }

  /** Removes all bindings for `action`. */
  unbindAction(action: string) {
    this.resetComposites();
    this.composites.delete(action);
    this._bindings.delete(action);
    this.refreshContexts();
  }

  /** Updates raw keyboard state (called automatically by `Game`). */
  setKeyState(key: string, pressed: boolean) {
    if (!pressed) this._blockedKeys.delete(key);
    if (pressed && this._suppressed) this._blockedKeys.add(key);
    if (pressed && (this._suppressed || this._blockedKeys.has(key))) return;
    if (pressed) {
      if (!this._keysDown.has(key)) this._currentDevice = 'keyboard';
      this._keysDown.add(key);
    } else {
      this._keysDown.delete(key);
    }
  }

  /** Updates raw mouse button state (called automatically by `Game`). */
  setMouseButtonState(button: GameMouseButtons, pressed: boolean) {
    if (!pressed) this._blockedMouse.delete(button);
    if (pressed && this._suppressed) this._blockedMouse.add(button);
    if (pressed && (this._suppressed || this._blockedMouse.has(button))) return;
    if (pressed) {
      if (!this._mouseDown.has(button)) this._currentDevice = 'mouse';
      this._mouseDown.add(button);
    } else {
      this._mouseDown.delete(button);
    }
  }

  /** Updates raw gamepad button state (called automatically by `pollGamepads()` or tests). */
  setGamepadButtonState(button: number, pressed: boolean, gamepadIndex = 0) {
    const key = `${gamepadIndex}:${button}`;
    if (!pressed) this._blockedGamepad.delete(key);
    if (pressed && this._suppressed) this._blockedGamepad.add(key);
    if (pressed && (this._suppressed || this._blockedGamepad.has(key))) return;
    let buttons = this._gamepadDown.get(gamepadIndex);
    if (!buttons) {
      buttons = new Set();
      this._gamepadDown.set(gamepadIndex, buttons);
    }
    if (pressed) {
      if (!buttons.has(button)) this._currentDevice = 'gamepad';
      buttons.add(button);
    } else {
      buttons.delete(button);
    }
  }

  /** @internal Keep a layer-consumed button out of action bindings until release. */
  captureGamepadButton(button: number, gamepadIndex = 0) {
    this._blockedGamepad.add(`${gamepadIndex}:${button}`);
    this._gamepadDown.get(gamepadIndex)?.delete(button);
  }

  private _pads: Gamepad[] = [];
  /** Connected devices from the latest engine poll, including analog trigger values. */
  get Gamepads(): readonly Gamepad[] { return this._pads; }

  /** Polls connected browser gamepads via `navigator.getGamepads()` when available. */
  pollGamepads() {
    const pads = this.browserPads();
    this._pads = Array.from(pads).filter((pad): pad is Gamepad => !!pad && pad.connected !== false);
    // A disconnected pad no longer sends releases. Retire only inputs from browser polling.
    this._polledButtonCounts.forEach((count, index) => {
      const pad = pads[index];
      const remaining = pad && pad.connected !== false ? pad.buttons.length : 0;
      for (let b = remaining; b < count; b++) this.setGamepadButtonState(b, false, index);
      if (!pad || pad.connected === false) {
        this._polledButtonCounts.delete(index);
        for (const set of [this._blockedAxes, this._activeAxes]) {
          set.forEach(key => { if (key.startsWith(index + ':')) set.delete(key); });
        }
      }
    });
    for (let i = 0; i < pads.length; i += 1) {
      const pad = pads[i];
      if (!pad || pad.connected === false) continue;
      this._polledButtonCounts.set(pad.index ?? i, pad.buttons.length);
      for (let b = 0; b < pad.buttons.length; b += 1) {
        this.setGamepadButtonState(b, Boolean(pad.buttons[b]?.pressed), pad.index ?? i);
      }
      this.pollAxes(pad, pad.index ?? i, this._suppressed);
    }
  }

  private browserPads() {
    try { return typeof navigator === 'undefined' ? [] : navigator.getGamepads?.() ?? []; }
    catch { return []; } // A host permissions policy may deny gamepad access.
  }

  private pollAxes(pad: Gamepad, index: number, suppressed: boolean) {
    for (let axis = 0; axis < pad.axes.length; axis++) {
      const key = `${index}:${axis}`;
      if (!pad.axes[axis] || Math.abs(pad.axes[axis]) < this._deadzone) {
        this._blockedAxes.delete(key);
        this._activeAxes.delete(key);
      } else {
        if (suppressed) this._blockedAxes.add(key);
        else if (!this._blockedAxes.has(key) && !this._activeAxes.has(key)) this._currentDevice = 'gamepad';
        this._activeAxes.add(key);
      }
    }
  }

  /** Reads an analog stick axis in `[-1, 1]` with deadzone filtering (returns `0` if unavailable). */
  getGamepadAxis(axisIndex: number, gamepadIndex = 0, deadzone = this._deadzone): number {
    if(this.replayInput){
      const {controls,axes}=this.replayInput;
      if(this._suppressed||gamepadIndex!==(controls?.pad??0))return 0;
      return axes[controls?controls.indices.indexOf(axisIndex):axisIndex]??0;
    }
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return 0;
    }
    const pads = this.browserPads();
    const pad = pads?.[gamepadIndex];
    const value = pad?.connected === false ? 0 : pad?.axes?.[axisIndex] ?? 0;
    const key = `${gamepadIndex}:${axisIndex}`;
    if (!value || Math.abs(value) < this._deadzone) this._blockedAxes.delete(key);
    else if (this._suppressed) this._blockedAxes.add(key);
    if (this._suppressed || this._blockedAxes.has(key)) return 0;
    if (!value || Math.abs(value) < deadzone) return 0;
    const axis = this._invertedAxes.has(axisIndex) ? -value : value;
    return Math.max(-1, Math.min(1, axis * this._sensitivity));
  }

  /** Updates or removes an active touch point in logical canvas coordinates. */
  setTouchPoint(id: number, x: number, y: number, active: boolean) {
    if (!active) this._blockedTouches.delete(id);
    if (this._suppressed && active) this._blockedTouches.add(id);
    if (active && (this._suppressed || this._blockedTouches.has(id))) return;
    if (!active) {
      this._touches.delete(id);
      return;
    }
    const existing = this._touches.get(id);
    if (existing) {
      existing.x = x;
      existing.y = y;
    } else {
      this._currentDevice = 'touch';
      this._touches.set(id, { id, x, y, startX: x, startY: y });
    }
  }

  /** Currently active touch points in logical canvas pixels. */
  get ActiveTouches(): readonly TouchPoint[] {
    return Array.from(this._touches.values());
  }

  /**
   * Computes a normalized virtual-joystick vector `[-1..1]` from any touch whose origin
   * started within `radius` of `(centerX, centerY)`.
   */
  getVirtualStick(
    centerX: number,
    centerY: number,
    radius: number,
    deadzone = 0.15
  ): { x: number; y: number; active: boolean } {
    const r = Math.max(1, radius);
    const touches = Array.from(this._touches.values());
    for (let i = 0; i < touches.length; i += 1) {
      const t = touches[i];
      if (Math.hypot(t.startX - centerX, t.startY - centerY) <= r * 1.25) {
        const dx = t.x - centerX;
        const dy = t.y - centerY;
        const dist = Math.hypot(dx, dy);
        if (dist === 0) return { x: 0, y: 0, active: true };
        const norm = Math.min(1, dist / r);
        if (norm < deadzone) return { x: 0, y: 0, active: true };
        return { x: (dx / dist) * norm, y: (dy / dist) * norm, active: true };
      }
    }
    return { x: 0, y: 0, active: false };
  }

  /** Clears all held keys, mouse buttons, gamepad buttons, and touch points. */
  clearAll() {
    this.replayInput=undefined;
    this._keysDown.clear();
    this._mouseDown.clear();
    this._gamepadDown.clear();
    this._polledButtonCounts.clear();
    this._touches.clear();
    this._prevActions.clear();
    this._currActions.clear();
    this.resetComposites();
    this._pads = [];
    this._currentDevice = null; this._activeAxes.clear();
    this._blockedKeys.clear(); this._blockedMouse.clear(); this._blockedGamepad.clear(); this._blockedAxes.clear(); this._blockedTouches.clear();
  }

  private evaluateAction(action: string): boolean {
    const bindings = this.activeBindings.get(action);
    if (!bindings) return false;
    for (let i = 0; i < bindings.length; i += 1) {
      const b = bindings[i];
      if (typeof b === 'string') {
        if (this._keysDown.has(b)) return true;
      } else if ('mouseButton' in b) {
        if (this._mouseDown.has(b.mouseButton)) return true;
      } else if ('gamepadButton' in b) {
        const padIndex = b.gamepadIndex ?? 0;
        if (this._gamepadDown.get(padIndex)?.has(b.gamepadButton)) return true;
      } else {
        const touches = Array.from(this._touches.values());
        for (let tIdx = 0; tIdx < touches.length; tIdx += 1) {
          const t = touches[tIdx];
          if (containsTouch(b.touchRect, t.x, t.y) && (!this.contexts || this.contexts.acceptsTouch(action, t.x, t.y))) {
            return true;
          }
        }
      }
    }
    return false;
  }

  /**
   * Advances per-tick action edge detection (`justPressed` / `justReleased`).
   * Called once per fixed simulation step by `Game.step`.
   */
  update() {
    if (this._suppressed) { this._prevActions.clear(); this._currActions.clear(); return; }
    this._prevActions = new Set(this._currActions);
    this._currActions.clear();
    const actions = Array.from(this.activeBindings.keys());
    for (let i = 0; i < actions.length; i += 1) {
      if (this.evaluateAction(actions[i])) {
        this._currActions.add(actions[i]);
      }
    }
    this.composites.forEach((state,name)=>{
      const {all=[],axis,holdTicks=1}=state.spec;
      const held=(key?:string)=>key!==undefined&&this.activeBindings.has(key)&&this._currActions.has(key);
      let value=1;
      if(axis){
        const digital=Number(held(axis.positive))-Number(held(axis.negative));
        value=digital||(axis.stick===undefined?0:this.getGamepadAxis(axis.stick,axis.gamepadIndex));
      }
      state.ticks=value&&all.every(held)?state.ticks+1:0;
      state.value=state.ticks>=holdTicks?value:0;
      if(state.value)this._currActions.add(name);
    });
  }

  /** Returns `true` while any binding for `action` is held down. */
  isActionPressed(action: string): boolean {
    return this._currActions.has(action);
  }

  /** Returns `true` only on the simulation tick `action` transitioned from up to down. */
  isActionJustPressed(action: string): boolean {
    return this._currActions.has(action) && !this._prevActions.has(action);
  }

  /** Returns `true` only on the simulation tick `action` transitioned from down to up. */
  isActionJustReleased(action: string): boolean {
    return !this._currActions.has(action) && this._prevActions.has(action);
  }

  /** Read-only state of every bound action after the latest fixed simulation step. */
  getActionStates(): ReadonlyArray<{ action: string; pressed: boolean; justPressed: boolean; justReleased: boolean }> {
    return [...Array.from(this.activeBindings.keys()),...Array.from(this.composites.keys())].map(action => ({
      action,
      pressed: this.isActionPressed(action),
      justPressed: this.isActionJustPressed(action),
      justReleased: this.isActionJustReleased(action),
    }));
  }
}
