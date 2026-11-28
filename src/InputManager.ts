import { GameMouseButtons } from './Game';

/** Input binding target: a keyboard `key` string, a `GameMouseButtons` descriptor, or a Gamepad button descriptor. */
export type InputBinding =
  | string
  | { mouseButton: GameMouseButtons }
  | { gamepadButton: number; gamepadIndex?: number };

/**
 * Action-mapped input state tracker supporting `isActionPressed`, `isActionJustPressed`,
 * and `isActionJustReleased` per fixed simulation step across keyboard, mouse, and gamepad.
 */
export class InputManager {
  private _bindings: Map<string, InputBinding[]> = new Map();
  private _keysDown: Set<string> = new Set();
  private _mouseDown: Set<GameMouseButtons> = new Set();
  private _gamepadDown: Map<number, Set<number>> = new Map();
  private _prevActions: Set<string> = new Set();
  private _currActions: Set<string> = new Set();

  /**
   * Binds a named gameplay action (e.g. `'jump'`, `'confirm'`) to one or more keys or mouse buttons.
   * @param action - Logical action name.
   * @param bindings - Array of keyboard key strings or `{ mouseButton }` descriptors.
   */
  bindAction(action: string, bindings: InputBinding[]) {
    this._bindings.set(action, [...bindings]);
  }

  /** Removes all bindings for `action`. */
  unbindAction(action: string) {
    this._bindings.delete(action);
  }

  /** Updates raw keyboard state (called automatically by `Game`). */
  setKeyState(key: string, pressed: boolean) {
    if (pressed) {
      this._keysDown.add(key);
    } else {
      this._keysDown.delete(key);
    }
  }

  /** Updates raw mouse button state (called automatically by `Game`). */
  setMouseButtonState(button: GameMouseButtons, pressed: boolean) {
    if (pressed) {
      this._mouseDown.add(button);
    } else {
      this._mouseDown.delete(button);
    }
  }

  /** Updates raw gamepad button state (called automatically by `pollGamepads()` or tests). */
  setGamepadButtonState(button: number, pressed: boolean, gamepadIndex = 0) {
    let buttons = this._gamepadDown.get(gamepadIndex);
    if (!buttons) {
      buttons = new Set();
      this._gamepadDown.set(gamepadIndex, buttons);
    }
    if (pressed) {
      buttons.add(button);
    } else {
      buttons.delete(button);
    }
  }

  /** Polls connected browser gamepads via `navigator.getGamepads()` when available. */
  pollGamepads() {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }
    const pads = navigator.getGamepads();
    if (!pads) return;
    for (let i = 0; i < pads.length; i += 1) {
      const pad = pads[i];
      if (!pad) continue;
      for (let b = 0; b < pad.buttons.length; b += 1) {
        this.setGamepadButtonState(b, Boolean(pad.buttons[b]?.pressed), pad.index ?? i);
      }
    }
  }

  /** Reads an analog stick axis in `[-1, 1]` with deadzone filtering (returns `0` if unavailable). */
  getGamepadAxis(axisIndex: number, gamepadIndex = 0, deadzone = 0.15): number {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return 0;
    }
    const pads = navigator.getGamepads();
    const pad = pads?.[gamepadIndex];
    const value = pad?.axes?.[axisIndex] ?? 0;
    return Math.abs(value) < deadzone ? 0 : value;
  }

  /** Clears all held keys, mouse buttons, and gamepad buttons (e.g. on canvas blur or unmount). */
  clearAll() {
    this._keysDown.clear();
    this._mouseDown.clear();
    this._gamepadDown.clear();
    this._prevActions.clear();
    this._currActions.clear();
  }

  private evaluateAction(action: string): boolean {
    const bindings = this._bindings.get(action);
    if (!bindings) return false;
    for (let i = 0; i < bindings.length; i += 1) {
      const b = bindings[i];
      if (typeof b === 'string') {
        if (this._keysDown.has(b)) return true;
      } else if ('mouseButton' in b) {
        if (this._mouseDown.has(b.mouseButton)) return true;
      } else {
        const padIndex = b.gamepadIndex ?? 0;
        if (this._gamepadDown.get(padIndex)?.has(b.gamepadButton)) return true;
      }
    }
    return false;
  }

  /**
   * Advances per-tick action edge detection (`justPressed` / `justReleased`).
   * Called once per fixed simulation step by `Game.step`.
   */
  update() {
    this._prevActions = new Set(this._currActions);
    this._currActions.clear();
    const actions = Array.from(this._bindings.keys());
    for (let i = 0; i < actions.length; i += 1) {
      if (this.evaluateAction(actions[i])) {
        this._currActions.add(actions[i]);
      }
    }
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
}
