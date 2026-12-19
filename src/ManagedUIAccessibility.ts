import type { Game } from './Game';
import type { ManagedUILayoutData } from './ManagedUILayout';
import { UIButton, UICheckbox, UIDialogBox, UILabel, UIProgressBar, UIScrollView, UISlider, UITextInput, type UINode } from './UI';

const modalHosts = new WeakMap<HTMLElement, { roots: HTMLElement[]; original: Map<HTMLElement, boolean> }>();
function setHostModal(host: HTMLElement, root: HTMLElement, active: boolean): void {
  let state = modalHosts.get(host);
  if (!state) { state = { roots: [], original: new Map() }; modalHosts.set(host, state); }
  if (active) state.roots.push(root);
  else state.roots = state.roots.filter(value => value !== root);
  for (const child of Array.from(host.children) as HTMLElement[]) {
    if (!state.original.has(child)) state.original.set(child, child.inert);
    child.inert = state.roots.length ? child !== state.roots[state.roots.length - 1] : state.original.get(child)!;
  }
  if (!state.roots.length) modalHosts.delete(host);
}

/** Connects a mounted managed layout to native browser controls for assistive technology. */
export function mountManagedUIAccessibility(game: Game, layout: ManagedUILayoutData,
  mounted: { nodes: ReadonlyMap<string, UINode> }, host: HTMLElement): { sync(): void; dispose(): void } {
  const document = host.ownerDocument;
  const root = document.createElement('section');
  root.setAttribute('aria-label', layout.id);
  if (layout.modal) { root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); }
  const elements = new Map<string, HTMLElement>();
  const previouslyFocused = document.activeElement instanceof (document.defaultView?.HTMLElement ?? HTMLElement) ? document.activeElement as HTMLElement : null;
  const childIds = new Set(layout.nodes.filter(item => item.type === 'scroll').flatMap(item => item.children ?? []));
  const make = (id: string): HTMLElement => {
    const item = layout.nodes.find(value => value.id === id)!;
    const node = mounted.nodes.get(id)!;
    let element: HTMLElement;
    if (node instanceof UIButton) {
      const button = document.createElement('button'); button.type = 'button';
      button.addEventListener('click', () => { if (node.enabled && node.visible) node.onClick?.(); }); element = button;
    } else if (node instanceof UICheckbox) {
      const input = document.createElement('input'); input.type = 'checkbox';
      input.addEventListener('change', () => { if (node.enabled && node.visible && input.checked !== node.checked) node.onClick(); }); element = input;
    } else if (node instanceof UISlider) {
      const input = document.createElement('input'); input.type = 'range';
      input.addEventListener('input', () => { if (node.enabled && node.visible) node.Value = Number(input.value); }); element = input;
    } else if (node instanceof UITextInput) {
      const input = document.createElement('input'); input.type = 'text';
      input.addEventListener('input', () => { if (node.enabled && node.visible && node.value !== input.value) { node.value = input.value.slice(0, node.maxLength); node.onChange?.(node.value); } }); element = input;
    } else if (node instanceof UIProgressBar) element = document.createElement('progress');
    else if (node instanceof UIDialogBox) {
      const dialog = document.createElement('div'); dialog.setAttribute('role', 'group');
      const text = document.createElement('p'); text.dataset.dialogText = 'true'; dialog.append(text);
      const advance = document.createElement('button'); advance.type = 'button'; advance.textContent = 'Continue';
      advance.addEventListener('click', () => { if (node.visible && node.enabled) node.skipOrAdvance(); }); dialog.append(advance);
      node.choices.forEach((choice, index) => { const button = document.createElement('button'); button.type = 'button'; button.textContent = choice.label; button.addEventListener('click', () => { if (node.visible && node.enabled) node.selectChoice(index); }); dialog.append(button); });
      element = dialog;
    } else if (node instanceof UILabel) element = document.createElement('p');
    else { element = document.createElement('div'); if (node instanceof UIScrollView) { element.setAttribute('role', 'region'); element.tabIndex = 0; for (const child of item.children ?? []) element.append(make(child)); } }
    elements.set(id, element);
    element.dataset.maverickNode = id;
    if (item.focusOrder !== undefined && (node instanceof UIButton || node instanceof UICheckbox || node instanceof UISlider || node instanceof UITextInput || node instanceof UIScrollView)) element.tabIndex = item.focusOrder + 1;
    element.addEventListener('focus', () => game.UI.setFocus(node));
    return element;
  };
  for (const item of layout.nodes) if (!childIds.has(item.id)) root.append(make(item.id));
  host.append(root);
  if (layout.modal) setHostModal(host, root, true);
  else if (modalHosts.has(host)) { modalHosts.get(host)!.original.set(root, root.inert); root.inert = true; }
  const trapFocus = (event: KeyboardEvent) => {
    if (!layout.modal || event.key !== 'Tab') return;
    const candidates = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),[tabindex]')).filter(element => element.tabIndex >= 0 && !element.hidden && !element.closest('[hidden]'));
    candidates.sort((a, b) => (a.tabIndex > 0 ? a.tabIndex : Number.MAX_SAFE_INTEGER) - (b.tabIndex > 0 ? b.tabIndex : Number.MAX_SAFE_INTEGER));
    if (!candidates.length) { event.preventDefault(); return; }
    const index = candidates.indexOf(document.activeElement as HTMLElement);
    const next = index < 0 ? (event.shiftKey ? candidates.length - 1 : 0) : (index + (event.shiftKey ? -1 : 1) + candidates.length) % candidates.length;
    event.preventDefault(); candidates[next].focus();
  };
  root.addEventListener('keydown', trapFocus);
  let disposed = false;
  const sync = () => {
    if (disposed) return;
    for (const item of layout.nodes) {
      const node = mounted.nodes.get(item.id)!, element = elements.get(item.id)!;
      element.hidden = !node.visible;
      const name = node.ariaLabel || (node instanceof UIButton || node instanceof UICheckbox ? node.label : node instanceof UILabel ? node.text : '') || item.text || item.id;
      element.setAttribute('aria-label', name);
      if (node instanceof UIButton || node instanceof UICheckbox || node instanceof UISlider || node instanceof UITextInput) (element as HTMLButtonElement | HTMLInputElement).disabled = !node.enabled;
      if (node instanceof UIButton) element.textContent = node.label;
      else if (node instanceof UILabel) element.textContent = node.text;
      else if (node instanceof UICheckbox) (element as HTMLInputElement).checked = node.checked;
      else if (node instanceof UISlider) { const input = element as HTMLInputElement; input.min = String(node.min); input.max = String(node.max); input.step = node.step ? String(node.step) : 'any'; input.value = String(node.Value); }
      else if (node instanceof UITextInput) { const input = element as HTMLInputElement; input.maxLength = node.maxLength; input.placeholder = node.placeholder; if (input.value !== node.value) input.value = node.value; }
      else if (node instanceof UIProgressBar) { const progress = element as HTMLProgressElement; progress.max = 1; progress.value = node.Value; }
      else if (node instanceof UIDialogBox) {
        const text = element.querySelector('[data-dialog-text]'); if (text) text.textContent = [node.speaker, node.VisibleText].filter(Boolean).join(': ');
        let buttons = element.querySelectorAll('button');
        while (buttons.length < node.choices.length + 1) {
          const index = buttons.length - 1, button = document.createElement('button'); button.type = 'button';
          button.addEventListener('click', () => { if (node.visible && node.enabled) node.selectChoice(index); }); element.append(button); buttons = element.querySelectorAll('button');
        }
        buttons.forEach((button, index) => { button.disabled = !node.enabled || (index > 0 && node.IsTyping); if (index === 0) button.hidden = !node.IsTyping && node.choices.length > 0; else { button.hidden = index > node.choices.length; if (node.choices[index - 1]) button.textContent = node.choices[index - 1].label; } });
      }
    }
    if (root.contains(document.activeElement)) {
      const focused = layout.nodes.find(item => mounted.nodes.get(item.id)?.isFocused);
      const element = focused && elements.get(focused.id);
      if (element && element !== document.activeElement && element.tabIndex >= 0 && !element.hidden) element.focus();
    }
  };
  const dispose = () => { if (!disposed) { disposed = true; root.removeEventListener('keydown', trapFocus); root.remove(); if (layout.modal) setHostModal(host, root, false); if (layout.modal && previouslyFocused?.isConnected && !previouslyFocused.closest('[inert]')) previouslyFocused.focus(); } };
  try { sync(); } catch (error) { dispose(); throw error; }
  return { sync, dispose };
}
