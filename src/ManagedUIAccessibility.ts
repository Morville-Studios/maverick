import { bindComposedText } from './ComposedText';
import type { Game } from './Game';
import type { ManagedUILayoutData } from './ManagedUILayout';
import { UISelection, UIButton, UICheckbox, UIDialogBox, UILabel, UIProgressBar, UIScrollView, UISlider, UITextInput, type UINode } from './UI';

// A background browser window may change activeElement without firing a focus event.
const focusOwners = new WeakMap<HTMLElement, () => void>();
function focusControl(element: HTMLElement): void {
  element.focus();
  if (element.ownerDocument.activeElement === element) {
    const owner = element.closest<HTMLElement>('[data-maverick-node]');
    if (owner) focusOwners.get(owner)?.();
  }
}

interface ModalEntry { root: HTMLElement; previous: HTMLElement | null }
// When controls have a native counterpart, the browser owns Tab order outside modals.
const tabRoots = new WeakMap<Game, Set<HTMLElement>>();
function tabStops(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>('button,input,select,[tabindex]')).filter(element =>
    element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[hidden],[inert]') &&
    (typeof element.checkVisibility !== 'function' || element.checkVisibility({ visibilityProperty: true })));
}
export function hasNativeTabStops(game: Game): boolean {
  for (const root of Array.from(tabRoots.get(game) ?? [])) {
    if (root.isConnected && tabStops(root).length) return true;
  }
  return false;
}

const modalHosts = new WeakMap<HTMLElement, { roots: ModalEntry[]; original: Map<HTMLElement, boolean> }>();
function setHostModal(host: HTMLElement, entry: ModalEntry, active: boolean): boolean {
  let state = modalHosts.get(host);
  if (!state) { state = { roots: [], original: new Map() }; modalHosts.set(host, state); }
  const index = state.roots.indexOf(entry);
  const wasTop = index >= 0 && index === state.roots.length - 1;
  if (active) state.roots.push(entry);
  else if (index >= 0) {
    state.roots.splice(index, 1);
    const next = state.roots[index];
    if (next && entry.root.contains(next.previous)) next.previous = entry.previous;
    state.original.delete(entry.root);
  }
  for (const child of Array.from(host.children) as HTMLElement[]) {
    if (!state.original.has(child)) state.original.set(child, child.inert);
    child.inert = state.roots.length ? child !== state.roots[state.roots.length - 1].root : state.original.get(child)!;
  }
  if (!state.roots.length) modalHosts.delete(host);
  return wasTop;
}

/** Connects a mounted managed layout to native browser controls for assistive technology. */
export function mountManagedUIAccessibility(game: Game, layout: ManagedUILayoutData,
  mounted: { nodes: ReadonlyMap<string, UINode> }, host: HTMLElement, liveLabels: readonly string[] = []): { sync(): void; dispose(): void } {
  const document = host.ownerDocument;
  const root = document.createElement('section');
  root.setAttribute('aria-label', layout.id);
  if (layout.modal) { root.tabIndex = -1; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); }
  const fields = new Map<string,ReturnType<typeof bindComposedText>>();
  const elements = new Map<string, HTMLElement>();
  const previouslyFocused = document.activeElement instanceof (document.defaultView?.HTMLElement ?? HTMLElement) ? document.activeElement as HTMLElement : null;
  const entry: ModalEntry = { root, previous: previouslyFocused };
  let disposed = false;
  const parents = new Map<string, UINode>();
  for (const item of layout.nodes) if (item.type === 'scroll') {
    for (const child of item.children ?? []) parents.set(child, mounted.nodes.get(item.id)!);
  }
  const childIds = new Set(layout.nodes.filter(item => item.type === 'scroll').flatMap(item => item.children ?? []));
  const make = (id: string): HTMLElement => {
    const item = layout.nodes.find(value => value.id === id)!;
    const node = mounted.nodes.get(id)!;
    const parent = parents.get(id);
    const acceptsInput = () => !disposed && !root.inert && node.enabled && node.visible &&
      (!parent || (parent.enabled && parent.visible));
    let element: HTMLElement;
    if (node instanceof UIButton) {
      const button = document.createElement('button'); button.type = 'button';
      button.addEventListener('click', () => { if (acceptsInput()) node.onClick?.(); }); element = button;
    } else if (node instanceof UISelection) {
      const select = document.createElement('select');
      for (const label of node.options) {
        const option = document.createElement('option');
        option.textContent = label;
        select.append(option);
      }
      select.addEventListener('change', () => {
        if (acceptsInput() && select.selectedIndex >= 0) node.select(select.selectedIndex);
      });
      element = select;
    } else if (node instanceof UICheckbox) {
      const input = document.createElement('input'); input.type = 'checkbox';
      input.addEventListener('change', () => { if (acceptsInput() && input.checked !== node.checked) node.onClick(); }); element = input;
    } else if (node instanceof UISlider) {
      const input = document.createElement('input'); input.type = 'range';
      input.addEventListener('input', () => { if (acceptsInput()) node.Value = Number(input.value); }); element = input;
    } else if (node instanceof UITextInput) {
      const input = document.createElement('input'); input.type = 'text';
      fields.set(id, bindComposedText(input, value=>{
        if(acceptsInput() && node.value!==value){
          node.value=value.slice(0,node.maxLength);
          node.onChange?.(node.value);
        }
      }));
      element = input;
    } else if (node instanceof UIProgressBar) element = document.createElement('progress');
    else if (node instanceof UIDialogBox) {
      const dialog = document.createElement('div'); dialog.setAttribute('role', 'group');
      const text = document.createElement('p'); text.dataset.dialogText = 'true'; dialog.append(text);
      const advance = document.createElement('button'); advance.type = 'button'; advance.textContent = 'Continue';
      advance.addEventListener('click', () => { if (acceptsInput()) node.skipOrAdvance(); }); dialog.append(advance);
      element = dialog;
    } else if (node instanceof UILabel) {
      element = document.createElement('p');
      if (liveLabels.includes(id)) element.setAttribute('role', 'status');
    }
    else { element = document.createElement('div'); if (node instanceof UIScrollView) { element.setAttribute('role', 'region'); element.tabIndex = 0; for (const child of item.children ?? []) element.append(make(child)); } }
    elements.set(id, element);
    element.dataset.maverickNode = id;
    if (item.focusOrder !== undefined && (node instanceof UIButton || node instanceof UISelection || node instanceof UICheckbox || node instanceof UISlider || node instanceof UITextInput || node instanceof UIScrollView)) element.tabIndex = item.focusOrder + 1;
    const activate = () => { if (acceptsInput()) game.UI.setFocus(node); };
    focusOwners.set(element, activate);
    element.addEventListener(node instanceof UIDialogBox ? 'focusin' : 'focus', activate);
    if (node instanceof UIScrollView) {
      element.addEventListener('keydown', event => {
        if (event.target === element && acceptsInput() && node.onKeyDown?.(event.key)) event.preventDefault();
      });
    }
    return element;
  };
  for (const item of layout.nodes) if (!childIds.has(item.id)) root.append(make(item.id));
  host.append(root);
  const roots = tabRoots.get(game) ?? new Set<HTMLElement>();
  roots.add(root);
  tabRoots.set(game, roots);
  if (layout.modal) setHostModal(host, entry, true);
  else if (modalHosts.has(host)) { modalHosts.get(host)!.original.set(root, root.inert); root.inert = true; }
  const focusTargets = () => {
    const candidates = tabStops(root);
    candidates.sort((a, b) => (a.tabIndex > 0 ? a.tabIndex : Number.MAX_SAFE_INTEGER) - (b.tabIndex > 0 ? b.tabIndex : Number.MAX_SAFE_INTEGER));
    return candidates;
  };
  const trapFocus = (event: KeyboardEvent) => {
    if (!layout.modal || root.inert || event.key !== 'Tab') return;
    const candidates = focusTargets();
    if (!candidates.length) { event.preventDefault(); root.focus(); return; }
    const index = candidates.indexOf(document.activeElement as HTMLElement);
    const next = index < 0 ? (event.shiftKey ? candidates.length - 1 : 0) : (index + (event.shiftKey ? -1 : 1) + candidates.length) % candidates.length;
    event.preventDefault(); focusControl(candidates[next]);
  };
  root.addEventListener('keydown', trapFocus);
  const sync = () => {
    if (disposed) return;
    const hadFocus = root.contains(document.activeElement);
    for (const item of layout.nodes) {
      const node = mounted.nodes.get(item.id)!, element = elements.get(item.id)!;
      element.hidden = !node.visible;
      const parent = parents.get(item.id);
      const disabled = !node.enabled || !!(parent && !parent.enabled);
      if (node instanceof UIScrollView) {
        element.inert = disabled;
        element.setAttribute('aria-disabled', String(disabled));
      }
      const name = node.ariaLabel || (node instanceof UIButton || node instanceof UICheckbox ? node.label : node instanceof UILabel ? node.text : '') || item.text || item.id;
      // A status announces its text. Rewriting the same subtree every frame repeats it.
      if (!(node instanceof UILabel && liveLabels.includes(item.id)) && element.getAttribute('aria-label') !== name) {
        element.setAttribute('aria-label', name);
      }
      if (node instanceof UIButton || node instanceof UISelection || node instanceof UICheckbox || node instanceof UISlider || node instanceof UITextInput) (element as HTMLButtonElement | HTMLInputElement).disabled = disabled;
      if (node instanceof UIButton || node instanceof UILabel) {
        const text = node instanceof UIButton ? node.label : node.text;
        if (element.textContent !== text) element.textContent = text;
      }
      else if (node instanceof UISelection && (element as HTMLSelectElement).selectedIndex !== node.selected) (element as HTMLSelectElement).selectedIndex = node.selected;
      else if (node instanceof UICheckbox) (element as HTMLInputElement).checked = node.checked;
      else if (node instanceof UISlider) { const input = element as HTMLInputElement; input.min = String(node.min); input.max = String(node.max); input.step = node.step ? String(node.step) : 'any'; input.value = String(node.Value); }
      else if (node instanceof UITextInput) { const input = element as HTMLInputElement; input.maxLength = node.maxLength; input.placeholder = node.placeholder; fields.get(item.id)?.sync(node.value); }
      else if (node instanceof UIProgressBar) { const progress = element as HTMLProgressElement; progress.max = 1; progress.value = node.Value; }
      else if (node instanceof UIDialogBox) {
        const text = element.querySelector('[data-dialog-text]'); if (text) text.textContent = [node.speaker, node.VisibleText].filter(Boolean).join(': ');
        let buttons = element.querySelectorAll('button');
        while (buttons.length < node.choices.length + 1) {
          const index = buttons.length - 1, button = document.createElement('button'); button.type = 'button';
          button.addEventListener('click', () => {
            if (!disposed && !root.inert && !button.hidden && !button.disabled && node.visible && node.enabled &&
                (!parent || (parent.visible && parent.enabled))) node.selectChoice(index);
          });
          element.append(button); buttons = element.querySelectorAll('button');
        }
        buttons.forEach((button, index) => {
          if (item.focusOrder !== undefined) button.tabIndex = item.focusOrder + 1;
          button.disabled = disabled || (index > 0 && node.IsTyping);
          if (index === 0) button.hidden = !node.IsTyping && node.choices.length > 0;
          else {
            const choice = node.choices[index - 1];
            button.hidden = !choice;
            if (choice && button.textContent !== choice.label) button.textContent = choice.label;
          }
        });
      }
    }
    if (hadFocus && !root.inert) {
      const focused = layout.nodes.find(item => mounted.nodes.get(item.id)?.isFocused);
      const element = focused && elements.get(focused.id);
      if (element && !element.contains(document.activeElement) && !element.closest('[hidden],[inert]')) {
        const target = element.tabIndex >= 0 ? element : element.querySelector<HTMLElement>('button:not([disabled]):not([hidden])');
        target?.focus();
      }
      if (layout.modal && (!root.contains(document.activeElement) || document.activeElement === root ||
        document.activeElement?.closest('[hidden],[inert],:disabled'))) focusControl(focusTargets()[0] ?? root);
    }
  };
  const dispose = () => {
    if (disposed) return;
    disposed = true; fields.forEach(field=>field.dispose()); fields.clear();
    root.removeEventListener('keydown', trapFocus);
    roots.delete(root);
    root.remove();
    if (!layout.modal) { modalHosts.get(host)?.original.delete(root); return; }
    if (!setHostModal(host, entry, false)) return;
    const previous = entry.previous;
    if (previous?.isConnected && !previous.closest('[hidden],[inert],:disabled')) focusControl(previous);
  };
  try {
    sync();
    if (layout.modal) focusControl(focusTargets()[0] ?? root);
  } catch (error) { dispose(); throw error; }
  return { sync, dispose };
}
