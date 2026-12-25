import type { InputBinding } from './InputManager';
import type { ControlProfile } from './ControlProfile';

export interface InputLayer {
  readonly priority: number;
  readonly actions: ControlProfile['actions'];
}

type TouchRect = Extract<InputBinding, {touchRect: unknown}>['touchRect'];
const baseLayer: InputLayer = { priority:-Infinity, actions:{} };

export function containsTouch(rect: TouchRect, x: number, y: number) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** Resolve at layer changes. A higher layer can override an action or claim a control. */
export class InputContexts {
  readonly actions = new Map<string, readonly InputBinding[]>();
  readonly keys = new Map<string, InputLayer>();
  readonly buttons = new Map<number, InputLayer>();
  readonly gamepads = new Map<string, InputLayer>();
  private touchAreas: {rect: TouchRect; owner: InputLayer}[] = [];
  private owners = new Map<string, InputLayer>();

  constructor(base: Map<string, InputBinding[]>, layers: readonly InputLayer[]) {
    // Stable sort lets newer contexts win ties. The saved profile is always last.
    for (const layer of [...layers].reverse().sort((a,b) => b.priority-a.priority)) {
      for (const name of Object.keys(layer.actions)) this.add(name, layer.actions[name], layer);
    }
    base.forEach((bindings, name) => this.add(name, bindings, baseLayer));
  }

  private add(name: string, bindings: readonly InputBinding[], layer: InputLayer) {
    if (this.actions.has(name)) return;
    this.owners.set(name, layer);
    this.actions.set(name, bindings.filter(binding => {
      if (typeof binding === 'string') return this.claim(this.keys, binding, layer);
      if ('mouseButton' in binding) return this.claim(this.buttons, binding.mouseButton, layer);
      if ('gamepadButton' in binding)
        return this.claim(this.gamepads, (binding.gamepadIndex ?? 0) + ':' + binding.gamepadButton, layer);
      this.touchAreas.push({rect:binding.touchRect, owner:layer});
      return true;
    }));
  }

  private claim<K>(map: Map<K, InputLayer>, key: K, owner: InputLayer) {
    if (!map.has(key)) map.set(key, owner);
    return map.get(key) === owner;
  }

  touchOwner(x: number, y: number) {
    return this.touchAreas.find(area => containsTouch(area.rect, x, y))?.owner;
  }

  acceptsTouch(action: string, x: number, y: number) {
    return this.touchOwner(x, y) === this.owners.get(action);
  }
}
