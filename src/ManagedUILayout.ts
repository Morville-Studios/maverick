import type { Game } from './Game';
import { UIButton, UICheckbox, UILabel, UIPanel, UIProgressBar, UISlider, UITextInput, type UINode } from './UI';

export type ManagedUIValue = string | number | boolean | undefined;
export type ManagedUICommand = (value: ManagedUIValue, nodeId: string) => void;
export type ManagedUINodeType = 'panel' | 'label' | 'button' | 'progress' | 'slider' | 'checkbox' | 'text-input';
export interface ManagedUIAnchors {
  horizontal?: 'left' | 'center' | 'right' | 'stretch';
  vertical?: 'top' | 'center' | 'bottom' | 'stretch';
}

export interface ManagedUINodeData {
  id: string;
  type: ManagedUINodeType;
  bounds: { x: number; y: number; width: number; height: number };
  anchors?: ManagedUIAnchors;
  zIndex?: number;
  focusOrder?: number;
  visible?: boolean;
  enabled?: boolean;
  ariaLabel?: string;
  text?: string;
  /** Optional visual behavior variable rendered after this label's text prefix. */
  variableBinding?: string;
  textKey?: string;
  fontId?: string;
  color?: string;
  command?: string;
  value?: number | string;
  min?: number;
  max?: number;
  step?: number;
  checked?: boolean;
  placeholder?: string;
  maxLength?: number;
}

export interface ManagedUILayoutData {
  schemaVersion: 1;
  id: string;
  referenceSize?: { width: number; height: number };
  nodes: ManagedUINodeData[];
}

export interface ManagedUIBindings {
  commands: Record<string, ManagedUICommand>;
  resolveText?: (key: string) => string;
}

const idPattern = /^[a-z][a-z0-9-]*$/;
const keyPattern = /^[a-z][a-z0-9.-]*$/;
const widgetTypes = new Set<ManagedUINodeType>(['panel', 'label', 'button', 'progress', 'slider', 'checkbox', 'text-input']);
const interactive = new Set<ManagedUINodeType>(['button', 'slider', 'checkbox', 'text-input']);

/** Validates a versioned layout without executing authored strings. */
export function validateManagedUILayout(value: unknown): ManagedUILayoutData {
  const data = value as ManagedUILayoutData;
  if (!data || data.schemaVersion !== 1 || !idPattern.test(data.id) || !Array.isArray(data.nodes) || !data.nodes.length) {
    throw new Error('Managed UI layout requires schema v1, a lowercase ID and at least one node.');
  }
  if (data.referenceSize !== undefined && (!data.referenceSize || ![data.referenceSize.width, data.referenceSize.height].every(Number.isFinite) || data.referenceSize.width <= 0 || data.referenceSize.height <= 0)) throw new Error(`ui:${data.id}: invalid referenceSize`);
  const ids = new Set<string>();
  for (const node of data.nodes) {
    const label = `ui:${data.id}:${String(node?.id)}`;
    if (!node || !idPattern.test(node.id) || ids.has(node.id) || !widgetTypes.has(node.type)) throw new Error(`${label}: invalid or duplicate widget ID/type`);
    ids.add(node.id);
    const rect = node.bounds;
    if (!rect || ![rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) || rect.width <= 0 || rect.height <= 0) throw new Error(`${label}: invalid bounds`);
    if (node.anchors !== undefined) {
      const anchors = node.anchors;
      if (!data.referenceSize || !anchors || typeof anchors !== 'object' || Array.isArray(anchors) || Object.keys(anchors).some(key => !['horizontal', 'vertical'].includes(key)) ||
        (anchors.horizontal !== undefined && !['left', 'center', 'right', 'stretch'].includes(anchors.horizontal)) ||
        (anchors.vertical !== undefined && !['top', 'center', 'bottom', 'stretch'].includes(anchors.vertical))) throw new Error(`${label}: invalid anchors or missing referenceSize`);
    }
    if (node.zIndex !== undefined && !Number.isFinite(node.zIndex)) throw new Error(`${label}: invalid zIndex`);
    if (node.focusOrder !== undefined && (!interactive.has(node.type) || !Number.isSafeInteger(node.focusOrder) || node.focusOrder < 0)) throw new Error(`${label}: focusOrder requires an interactive widget and a nonnegative integer`);
    if (node.visible !== undefined && typeof node.visible !== 'boolean') throw new Error(`${label}: invalid visible flag`);
    if (node.enabled !== undefined && typeof node.enabled !== 'boolean') throw new Error(`${label}: invalid enabled flag`);
    if (node.ariaLabel !== undefined && typeof node.ariaLabel !== 'string') throw new Error(`${label}: invalid accessibility label`);
    if (node.text !== undefined && typeof node.text !== 'string') throw new Error(`${label}: invalid text`);
    if (node.variableBinding !== undefined && (node.type !== 'label' || typeof node.variableBinding !== 'string' || !/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(node.variableBinding) || node.text === undefined)) throw new Error(`${label}: variableBinding needs a label text prefix and behavior.variable ID`);
    if (node.textKey !== undefined && (typeof node.textKey !== 'string' || !keyPattern.test(node.textKey))) throw new Error(`${label}: invalid localization key`);
    if (node.text !== undefined && node.textKey !== undefined) throw new Error(`${label}: use text or textKey, not both`);
    if (node.fontId !== undefined && (typeof node.fontId !== 'string' || !idPattern.test(node.fontId) || !['label', 'button'].includes(node.type))) throw new Error(`${label}: invalid font ID`);
    if (node.color !== undefined && (typeof node.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(node.color) || !['panel', 'progress'].includes(node.type))) throw new Error(`${label}: invalid color`);
    if (interactive.has(node.type) && (typeof node.command !== 'string' || !idPattern.test(node.command))) throw new Error(`${label}: interactive widget requires a command ID`);
    if (!interactive.has(node.type) && node.command !== undefined) throw new Error(`${label}: command is not supported on ${node.type}`);
    if (['label', 'button'].includes(node.type) && node.text === undefined && node.textKey === undefined) throw new Error(`${label}: text or textKey is required`);
    if (node.type === 'slider' && ((node.min !== undefined && !Number.isFinite(node.min)) || (node.max !== undefined && !Number.isFinite(node.max)) || (node.step !== undefined && (!Number.isFinite(node.step) || node.step < 0)) || (node.value !== undefined && (typeof node.value !== 'number' || !Number.isFinite(node.value))) || (node.min ?? 0) >= (node.max ?? 1))) throw new Error(`${label}: invalid slider range`);
    if (node.type === 'progress' && (node.value !== undefined && (typeof node.value !== 'number' || !Number.isFinite(node.value) || node.value < 0 || node.value > 1))) throw new Error(`${label}: progress value must be 0..1`);
    if (node.type === 'checkbox' && node.checked !== undefined && typeof node.checked !== 'boolean') throw new Error(`${label}: invalid checked flag`);
    if (node.type === 'text-input' && ((node.value !== undefined && typeof node.value !== 'string') || (node.placeholder !== undefined && typeof node.placeholder !== 'string') || (node.maxLength !== undefined && (!Number.isInteger(node.maxLength) || node.maxLength < 1 || node.maxLength > 1024)))) throw new Error(`${label}: invalid text input`);
  }
  return data;
}

function resolveValidatedBounds(layout: ManagedUILayoutData, target: { width: number; height: number }): Map<string, ManagedUINodeData['bounds']> {
  if (!target || ![target.width, target.height].every(Number.isFinite) || target.width <= 0 || target.height <= 0) throw new Error(`ui:${layout.id}: invalid target viewport`);
  const result = new Map<string, ManagedUINodeData['bounds']>();
  for (const item of layout.nodes) {
    const bounds = { ...item.bounds };
    if (item.anchors) {
      const dx = target.width - layout.referenceSize!.width;
      const dy = target.height - layout.referenceSize!.height;
      const horizontal = item.anchors.horizontal ?? 'left';
      const vertical = item.anchors.vertical ?? 'top';
      if (horizontal === 'center') bounds.x += dx / 2;
      if (horizontal === 'right') bounds.x += dx;
      if (horizontal === 'stretch') bounds.width += dx;
      if (vertical === 'center') bounds.y += dy / 2;
      if (vertical === 'bottom') bounds.y += dy;
      if (vertical === 'stretch') bounds.height += dy;
      if (![bounds.x, bounds.y, bounds.width, bounds.height].every(Number.isFinite) || bounds.width <= 0 || bounds.height <= 0) throw new Error(`ui:${layout.id}:${item.id}: anchors resolve to invalid or nonpositive bounds`);
    }
    result.set(item.id, bounds);
  }
  return result;
}

/** Resolves a layout's logical bounds for a target viewport without changing source data. */
export function resolveManagedUIBounds(source: unknown, target: { width: number; height: number }): ReadonlyMap<string, ManagedUINodeData['bounds']> {
  return resolveValidatedBounds(validateManagedUILayout(source), target);
}

/** Mounts one layout into game.UI and returns an identity-safe disposal handle. */
export function mountManagedUI(game: Game, source: unknown, bindings: ManagedUIBindings): { nodes: ReadonlyMap<string, UINode>; dispose(): void } {
  const layout = validateManagedUILayout(source);
  const bounds = resolveValidatedBounds(layout, { width: game.Viewport.Config.width ?? 360, height: game.Viewport.Config.height ?? 270 });
  if (!bindings || !bindings.commands || typeof bindings.commands !== 'object') throw new Error(`ui:${layout.id}: command bindings are required`);
  const nodes = new Map<string, UINode>();
  for (const item of layout.nodes) {
    const label = `ui:${layout.id}:${item.id}`;
    const id = `${layout.id}/${item.id}`;
    if (game.UI.has(id)) throw new Error(`${label}: widget ID already registered`);
    if (item.command && typeof bindings.commands[item.command] !== 'function') throw new Error(`${label}: missing command ${item.command}`);
    if (item.textKey && typeof bindings.resolveText !== 'function') throw new Error(`${label}: missing text resolver for ${item.textKey}`);
    if (item.fontId && !game.Fonts.has(item.fontId)) throw new Error(`${label}: unknown font ${item.fontId}`);
  }
  const caption = (item: ManagedUINodeData) => item.textKey ? bindings.resolveText!(item.textKey) : item.text ?? '';
  for (const item of layout.nodes) {
    const id = `${layout.id}/${item.id}`;
    const base = { id, bounds: bounds.get(item.id)!, zIndex: item.zIndex, focusOrder: item.focusOrder, visible: item.visible, enabled: item.enabled, ariaLabel: item.ariaLabel };
    const run = (value: ManagedUIValue) => bindings.commands[item.command!](value, item.id);
    const font = item.fontId ? game.Fonts.get(item.fontId) : undefined;
    let node: UINode;
    switch (item.type) {
      case 'panel': node = new UIPanel({ ...base, consumePointer: false, backgroundColor: item.color }); break;
      case 'label': node = new UILabel({ ...base, text: caption(item), font }); break;
      case 'button': node = new UIButton({ ...base, label: caption(item), font, onClick: () => run(undefined) }); break;
      case 'progress': node = new UIProgressBar({ ...base, value: item.value as number | undefined, fillColor: item.color }); break;
      case 'slider': node = new UISlider({ ...base, min: item.min, max: item.max, step: item.step, value: item.value as number | undefined, onChange: run }); break;
      case 'checkbox': node = new UICheckbox({ ...base, label: caption(item), checked: item.checked, onChange: run }); break;
      case 'text-input': node = new UITextInput({ ...base, value: item.value as string | undefined, placeholder: item.placeholder, maxLength: item.maxLength, onChange: run }); break;
    }
    nodes.set(item.id, node);
  }
  const added: string[] = [];
  try {
    for (const node of Array.from(nodes.values())) { game.UI.add(node); added.push(node.id); }
  } catch (error) {
    for (const id of added.reverse()) game.UI.remove(id);
    throw error;
  }
  let disposed = false;
  return { nodes, dispose() {
    if (disposed) return;
    disposed = true;
    for (const node of Array.from(nodes.values())) if (game.UI.has(node.id) && game.UI.get(node.id) === node) game.UI.remove(node.id);
  } };
}
