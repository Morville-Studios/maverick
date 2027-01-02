import { UISelection, validateSelection, type UISelectionMode } from './UISelection';
import type { Game } from './Game';
import { mountManagedUIAccessibility } from './ManagedUIAccessibility';
import { UIButton, UICheckbox, UIDialogBox, UILabel, UIPanel, UIProgressBar, UIScrollView, UISlider, UITextInput, drawNineSlice, type UINode } from './UI';

export type ManagedUIValue = string | number | boolean | undefined;
export type ManagedUICommand = (value: ManagedUIValue, nodeId: string) => void;
export type ManagedUINodeType = 'panel' | 'label' | 'button' | 'progress' | 'slider' | 'checkbox' | 'text-input' | 'scroll' | 'dialog' | 'selection';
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
  options?: string[];
  mode?: UISelectionMode;
  placeholder?: string;
  maxLength?: number;
  /** Child IDs in this layout, drawn and hit-tested inside a scroll viewport. */
  children?: string[];
  contentHeight?: number;
  speaker?: string;
  charsPerSecond?: number;
  choices?: { label: string; command: string }[];
  nineSlice?: { frame: string; border: number };
}

export interface ManagedUILayoutData {
  schemaVersion: 1;
  id: string;
  /** Restrict input to this layout while it is mounted. */
  modal?: boolean;
  referenceSize?: { width: number; height: number };
  nodes: ManagedUINodeData[];
}

export interface ManagedUIBindings {
  commands: Record<string, ManagedUICommand>;
  resolveText?: (key: string) => string;
  /** Optional browser host for native accessible controls. */
  accessibilityHost?: HTMLElement;
  /** Label IDs to announce politely when their text changes. Other IDs are ignored. */
  liveLabels?: readonly string[];
}

const idPattern = /^[a-z][a-z0-9-]*$/;
const keyPattern = /^[a-z][a-z0-9.-]*$/;
const widgetTypes = new Set<ManagedUINodeType>(['panel', 'label', 'button', 'progress', 'slider', 'checkbox', 'text-input', 'scroll', 'dialog', 'selection']);
const interactive = new Set<ManagedUINodeType>(['button', 'slider', 'checkbox', 'text-input', 'scroll', 'dialog', 'selection']);

/** Validates a versioned layout without executing authored strings. */
export function validateManagedUILayout(value: unknown): ManagedUILayoutData {
  const data = value as ManagedUILayoutData;
  if (!data || data.schemaVersion !== 1 || !idPattern.test(data.id) || !Array.isArray(data.nodes) || !data.nodes.length) {
    throw new Error('Managed UI layout requires schema v1, a lowercase ID and at least one node.');
  }
  if (data.referenceSize !== undefined && (!data.referenceSize || ![data.referenceSize.width, data.referenceSize.height].every(Number.isFinite) || data.referenceSize.width <= 0 || data.referenceSize.height <= 0)) throw new Error(`ui:${data.id}: invalid referenceSize`);
  if (data.modal !== undefined && typeof data.modal !== 'boolean') throw new Error(`ui:${data.id}: invalid modal flag`);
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
    if (node.fontId !== undefined && (typeof node.fontId !== 'string' || !idPattern.test(node.fontId) || !['label', 'button', 'dialog', 'selection'].includes(node.type))) throw new Error(`${label}: invalid font ID`);
    if (node.color !== undefined && (typeof node.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(node.color) || !['panel', 'progress'].includes(node.type))) throw new Error(`${label}: invalid color`);
    if (['button', 'slider', 'checkbox', 'text-input', 'selection'].includes(node.type) && (typeof node.command !== 'string' || !idPattern.test(node.command))) throw new Error(`${label}: interactive widget requires a command ID`);
    if (!['button', 'slider', 'checkbox', 'text-input', 'dialog', 'selection'].includes(node.type) && node.command !== undefined) throw new Error(`${label}: command is not supported on ${node.type}`);
    if (node.type === 'dialog' && node.command !== undefined && (typeof node.command !== 'string' || !idPattern.test(node.command))) throw new Error(`${label}: invalid dialog advance command`);
    if (['label', 'button', 'dialog'].includes(node.type) && node.text === undefined && node.textKey === undefined) throw new Error(`${label}: text or textKey is required`);
    if (node.type === 'selection') {
      if (!node.mode || !node.options || (node.value !== undefined && typeof node.value !== 'number')) throw Error(`${label}: invalid selection`);
      validateSelection(node.options, node.mode, node.value);
    } else if (node.options !== undefined || node.mode !== undefined) throw Error(`${label}: selection fields require a selection widget`);
    if (node.type === 'slider' && ((node.min !== undefined && !Number.isFinite(node.min)) || (node.max !== undefined && !Number.isFinite(node.max)) || (node.step !== undefined && (!Number.isFinite(node.step) || node.step < 0)) || (node.value !== undefined && (typeof node.value !== 'number' || !Number.isFinite(node.value))) || (node.min ?? 0) >= (node.max ?? 1))) throw new Error(`${label}: invalid slider range`);
    if (node.type === 'progress' && (node.value !== undefined && (typeof node.value !== 'number' || !Number.isFinite(node.value) || node.value < 0 || node.value > 1))) throw new Error(`${label}: progress value must be 0..1`);
    if (node.type === 'checkbox' && node.checked !== undefined && typeof node.checked !== 'boolean') throw new Error(`${label}: invalid checked flag`);
    if (node.type === 'text-input' && ((node.value !== undefined && typeof node.value !== 'string') || (node.placeholder !== undefined && typeof node.placeholder !== 'string') || (node.maxLength !== undefined && (!Number.isInteger(node.maxLength) || node.maxLength < 1 || node.maxLength > 1024)))) throw new Error(`${label}: invalid text input`);
    if (node.type === 'scroll' && (!Array.isArray(node.children) || node.children.length === 0 || node.children.some(id => typeof id !== 'string' || !idPattern.test(id)) || !Number.isFinite(node.contentHeight) || node.contentHeight! < rect.height)) throw new Error(`${label}: scroll needs child IDs and contentHeight at least its height`);
    if (node.type !== 'scroll' && (node.children !== undefined || node.contentHeight !== undefined)) throw new Error(`${label}: scroll fields require a scroll widget`);
    if (node.type === 'dialog' && ((node.speaker !== undefined && typeof node.speaker !== 'string') || (node.charsPerSecond !== undefined && (!Number.isFinite(node.charsPerSecond) || node.charsPerSecond <= 0)) || !Array.isArray(node.choices) || node.choices.length > 6 || node.choices.some(choice => !choice || typeof choice.label !== 'string' || !choice.label.trim() || typeof choice.command !== 'string' || !idPattern.test(choice.command)) || (!node.choices.length && !node.command))) throw new Error(`${label}: dialog needs valid choices or an advance command`);
    if (node.type !== 'dialog' && (node.speaker !== undefined || node.charsPerSecond !== undefined || node.choices !== undefined)) throw new Error(`${label}: dialog fields require a dialog widget`);
    if (node.nineSlice !== undefined && (node.type !== 'panel' || !node.nineSlice || typeof node.nineSlice.frame !== 'string' || !/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(node.nineSlice.frame) || !Number.isSafeInteger(node.nineSlice.border) || node.nineSlice.border < 1)) throw new Error(`${label}: invalid nine-slice frame or border`);
  }
  const childOwners = new Set<string>();
  for (const node of data.nodes) if (node.type === 'scroll') for (const id of node.children!) {
    const child = data.nodes.find(candidate => candidate.id === id);
    if (!child || child.type === 'scroll' || child.mode === 'dropdown' || id === node.id || childOwners.has(id)) throw new Error(`ui:${data.id}:${node.id}: invalid or multiply owned scroll child ${id}`);
    childOwners.add(id);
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
export function mountManagedUI(game: Game, source: unknown, bindings: ManagedUIBindings): { nodes: ReadonlyMap<string, UINode>; reflow(target: { width: number; height: number }): void; update(dt: number): void; dispose(): void } {
  const layout = validateManagedUILayout(source);
  const bounds = resolveValidatedBounds(layout, { width: game.Viewport.Config.width ?? 360, height: game.Viewport.Config.height ?? 270 });
  if (!bindings || !bindings.commands || typeof bindings.commands !== 'object') throw new Error(`ui:${layout.id}: command bindings are required`);
  const nodes = new Map<string, UINode>();
  for (const item of layout.nodes) {
    const label = `ui:${layout.id}:${item.id}`;
    const id = `${layout.id}/${item.id}`;
    if (game.UI.has(id)) throw new Error(`${label}: widget ID already registered`);
    if (item.command && typeof bindings.commands[item.command] !== 'function') throw new Error(`${label}: missing command ${item.command}`);
    for (const choice of item.choices ?? []) if (typeof bindings.commands[choice.command] !== 'function') throw new Error(`${label}: missing choice command ${choice.command}`);
    if (item.textKey && typeof bindings.resolveText !== 'function') throw new Error(`${label}: missing text resolver for ${item.textKey}`);
    if (item.fontId && !game.Fonts.has(item.fontId)) throw new Error(`${label}: unknown font ${item.fontId}`);
    if (item.nineSlice) {
      if (!game.Sprites.hasSprite(item.nineSlice.frame)) throw new Error(`${label}: unknown nine-slice frame ${item.nineSlice.frame}`);
      const frame = game.Sprites.getSprite(item.nineSlice.frame).spriteCoordinates;
      if (item.nineSlice.border * 2 >= Math.min(frame.width, frame.height)) throw new Error(`${label}: nine-slice border exceeds frame center`);
    }
  }
  const caption = (item: ManagedUINodeData) => item.textKey ? bindings.resolveText!(item.textKey) : item.text ?? '';
  for (const item of layout.nodes) {
    const id = `${layout.id}/${item.id}`;
    const base = { id, bounds: bounds.get(item.id)!, zIndex: item.zIndex, focusOrder: item.focusOrder, visible: item.visible, enabled: item.enabled, ariaLabel: item.ariaLabel };
    const run = (value: ManagedUIValue) => bindings.commands[item.command!](value, item.id);
    const font = item.fontId ? game.Fonts.get(item.fontId) : undefined;
    let node: UINode;
    switch (item.type) {
      case 'panel': {
        if (!item.nineSlice) node = new UIPanel({ ...base, consumePointer: false, backgroundColor: item.color });
        else {
          const skin = item.nineSlice;
          node = new class extends UIPanel {
            override draw(viewport: import('./GameViewport').GameViewport): void {
              if (!this.visible) return;
              const frame = game.Sprites.getSprite(skin.frame);
              const image = game.Sprites.getSource(frame.source);
              if (!image) { super.draw(viewport); return; }
              drawNineSlice(viewport.Draw, { image, border: skin.border, source: frame.spriteCoordinates }, this.bounds);
            }
          }({ ...base, consumePointer: false, backgroundColor: item.color });
        }
        break;
      }
      case 'label': node = new UILabel({ ...base, text: caption(item), font }); break;
      case 'button': node = new UIButton({ ...base, label: caption(item), font, onClick: () => run(undefined) }); break;
      case 'progress': node = new UIProgressBar({ ...base, value: item.value as number | undefined, fillColor: item.color }); break;
      case 'selection': node = new UISelection({ ...base, mode: item.mode!, options: item.options!, selected: item.value as number | undefined, font, onChange: run }); break;
      case 'slider': node = new UISlider({ ...base, min: item.min, max: item.max, step: item.step, value: item.value as number | undefined, onChange: run }); break;
      case 'checkbox': node = new UICheckbox({ ...base, label: caption(item), checked: item.checked, onChange: run }); break;
      case 'text-input': node = new UITextInput({ ...base, value: item.value as string | undefined, placeholder: item.placeholder, maxLength: item.maxLength, onChange: run }); break;
      case 'scroll': node = new UIScrollView({ ...base, consumePointer: true, contentHeight: item.contentHeight }); break;
      case 'dialog': {
        const dialog = new UIDialogBox({ ...base, charsPerSecond: item.charsPerSecond, font,
          onAdvance: item.command ? () => run(undefined) : undefined });
        dialog.show(caption(item), item.speaker ?? '', item.choices!.map(choice => ({ label: choice.label,
          onSelect: () => bindings.commands[choice.command](undefined, item.id) })));
        node = dialog;
        break;
      }
    }
    nodes.set(item.id, node);
  }
  const childIds = new Set(layout.nodes.filter(item => item.type === 'scroll').flatMap(item => item.children ?? []));
  for (const item of layout.nodes) if (item.type === 'scroll') {
    const scroll = nodes.get(item.id) as UIScrollView;
    const children = item.children!.map(id => nodes.get(id)!);
    for (const child of children) scroll.addChild(child);
    let down: UINode | null = null, lastY = 0, moved = false;
    let selected: UINode | undefined;
    const hit = (x: number, y: number) => children.slice().reverse().find(child => child.visible && child.enabled && child.containsPoint(x, y + scroll.ScrollY)) ?? null;
    scroll.onPointerDown = (x, y) => { lastY = y; moved = false; down = hit(x, y); down?.onPointerDown?.(x, y + scroll.ScrollY); };
    scroll.onPointerMove = (x, y) => { if (scroll.isPressed) {
      if (Math.abs(y - lastY) > 2) moved = true;
      if (moved) scroll.scrollBy(lastY - y);
      lastY = y;
    } else hit(x, y)?.onPointerMove?.(x, y + scroll.ScrollY); };
    scroll.onPointerUp = (x, y) => { const target = hit(x, y);
      if (!moved && target && target === down) { target.onPointerUp?.(x, y + scroll.ScrollY); target.onClick?.(); }
      down = null; moved = false;
    };
    scroll.onKeyDown = key => {
      if (key === 'PageDown' || key === 'PageUp') { scroll.scrollBy((key === 'PageDown' ? 1 : -1) * scroll.bounds.height * 0.8); return true; }
      const interactiveChildren = children.filter(child => child.consumePointer && child.enabled && child.visible);
      const current = selected ? interactiveChildren.indexOf(selected) : -1;
      if ((key === 'ArrowDown' || key === 'ArrowUp') && interactiveChildren.length) {
        const index = key === 'ArrowDown' ? current + 1 : current <= 0 ? interactiveChildren.length - 1 : current - 1;
        const child = selected = interactiveChildren[index % interactiveChildren.length];
        if (child.bounds.y < scroll.bounds.y + scroll.ScrollY) scroll.scrollTo(child.bounds.y - scroll.bounds.y);
        if (child.bounds.y + child.bounds.height > scroll.bounds.y + scroll.ScrollY + scroll.bounds.height) scroll.scrollTo(child.bounds.y + child.bounds.height - scroll.bounds.y - scroll.bounds.height);
        return true;
      }
      if ((key === 'Enter' || key === ' ') && current >= 0) {
        const child = interactiveChildren[current];
        if (!child.onKeyDown?.(key)) child.onClick?.();
        return true;
      }
      return false;
    };
  }
  const added: string[] = [];
  try {
    for (const [id, node] of Array.from(nodes)) if (!childIds.has(id)) { game.UI.add(node); added.push(node.id); }
  } catch (error) {
    for (const id of added.reverse()) game.UI.remove(id);
    throw error;
  }
  const closeModal = layout.modal ? game.UI.pushModal(added.map(id => game.UI.get(id))) : undefined;
  let accessibility: ReturnType<typeof mountManagedUIAccessibility> | undefined;
  try { if (bindings.accessibilityHost) accessibility = mountManagedUIAccessibility(game, layout, { nodes }, bindings.accessibilityHost, bindings.liveLabels); }
  catch (error) { closeModal?.(); for (const id of added.reverse()) game.UI.remove(id); throw error; }
  let disposed = false;
  const prepareReflow = (target: { width: number; height: number }) => {
    const next = resolveValidatedBounds(layout, target);
    return () => {
      for (const [id, node] of Array.from(nodes)) node.bounds = next.get(id)!;
      for (const node of Array.from(nodes.values())) if (node instanceof UIScrollView) node.scrollTo(node.ScrollY);
      accessibility?.sync();
    };
  };
  const unsubscribeResize = game.Viewport.onResize(prepareReflow);
  return { nodes, reflow(target) {
    if (disposed) throw new Error(`ui:${layout.id}: cannot reflow a disposed layout`);
    prepareReflow(target)();
  }, update(dt) { for (const node of Array.from(nodes.values())) if (node instanceof UIDialogBox) node.update(dt); accessibility?.sync(); }, dispose() {
    if (disposed) return;
    disposed = true;
    unsubscribeResize();
    // Restore the previous scope before its native control receives focus.
    closeModal?.();
    accessibility?.dispose();
    for (const [id, node] of Array.from(nodes)) if (!childIds.has(id) && game.UI.has(node.id) && game.UI.get(node.id) === node) game.UI.remove(node.id);
  } };
}
