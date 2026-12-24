import type { InputBinding } from './InputManager';
import type { SaveManager } from './PersistenceAndAssets';

export type InputDevice = 'keyboard' | 'mouse' | 'gamepad' | 'touch';
export interface ControlProfile {
  /** Complete action map. Use an empty array for an unbound action. */
  actions: Record<string, readonly InputBinding[]>;
  /** Default stick dead zone, from zero to strictly less than one. */
  deadzone?: number;
  /** Positive analog multiplier applied after the dead zone. Values saturate at ±1. */
  sensitivity?: number;
  /** Zero-based stick axes to reverse across all pads. */
  invertedAxes?: readonly number[];
}

function index(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
}

function copyBinding(input: InputBinding): InputBinding {
  if (typeof input === 'string' && input) return input;
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    const keys = Object.keys(input);
    if ('mouseButton' in input && keys.length === 1 &&
      index(input.mouseButton) && input.mouseButton > 0 && input.mouseButton <= 5) {
      return { mouseButton: input.mouseButton };
    }
    if ('gamepadButton' in input && keys.every(k => k === 'gamepadButton' || k === 'gamepadIndex') &&
        index(input.gamepadButton) && (input.gamepadIndex === undefined || index(input.gamepadIndex))) {
      return input.gamepadIndex === undefined ? { gamepadButton: input.gamepadButton }
        : { gamepadButton: input.gamepadButton, gamepadIndex: input.gamepadIndex };
    }
    if ('touchRect' in input && keys.length === 1 && input.touchRect) {
      const { x, y, width, height } = input.touchRect;
      if ([x, y, width, height].every(Number.isFinite) && width > 0 && height > 0) {
        return { touchRect: { x, y, width, height } };
      }
    }
  }
  throw new RangeError('Invalid action binding');
}

/** Validate and detach the entire profile before changing a live action map. */
export function controlProfile(profile: ControlProfile): ControlProfile {
  const { actions, deadzone = 0.15, sensitivity = 1, invertedAxes = [] } = profile;
  if (!actions || typeof actions !== 'object' || Array.isArray(actions) ||
      !Number.isFinite(deadzone) || deadzone < 0 || deadzone >= 1 ||
      !Number.isFinite(sensitivity) || sensitivity <= 0 ||
      !Array.isArray(invertedAxes) || !Array.from(invertedAxes).every(index)) {
    throw new RangeError('Invalid control profile');
  }
  const bindings: ControlProfile['actions'] = Object.create(null);
  for (const id of Object.keys(actions)) {
    if (!id.trim() || !Array.isArray(actions[id])) throw new RangeError('Invalid action ' + id);
    bindings[id] = Array.from(actions[id], copyBinding);
  }
  return { actions: bindings, deadzone, sensitivity, invertedAxes: Array.from(new Set<number>(invertedAxes)) };
}

/** Separate named profiles can share a game's existing save namespace. */
export function saveControlProfile(saves: SaveManager, name: string, profile: ControlProfile) {
  saves.save('controls/' + name, controlProfile(profile));
}

export function loadControlProfile(saves: SaveManager, name: string): ControlProfile | null {
  const data = saves.load<ControlProfile>('controls/' + name);
  return data ? controlProfile(data.data) : null;
}
