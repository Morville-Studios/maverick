import type { SaveConfirmation, SaveSlots } from './SaveSlots';

export interface PlayerControls {
  audio?: boolean;
  graphics?: boolean;
  display?: boolean;
  save?: boolean;
  load?: boolean;
  repair?: boolean;
}

export interface GameSaveMenu {
  /** Return a refresh hook for every dialog open, including changes made by gameplay. */
  mount(parent: HTMLElement, controls: PlayerControls): () => void;
}

/** Bind game-owned snapshots to the player dialog. Automatic slots are load-only here. */
export function createSaveMenu<T>(slots: SaveSlots<T>, capture: () => T, restore: (data: T) => void,
  confirm?: SaveConfirmation): GameSaveMenu {
  return { mount(parent, controls) {
    const doc = parent.ownerDocument;
    const panel = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Saved games';
    const select = doc.createElement('select');
    select.setAttribute('aria-label','Save slot');
    select.style.maxWidth = '100%';
    const status = doc.createElement('p');
    status.setAttribute('role','status');
    const rows = slots.slots.filter(slot =>
      (controls.save !== false && typeof slot === 'string' && slots.allows('write',slot)) ||
      (controls.load !== false && slots.allows('load',slot)));
    if (!rows.length) return () => {};
    panel.append(legend,select);
    parent.appendChild(panel);
    for (const slot of rows) {
      const option = doc.createElement('option');
      option.textContent = typeof slot === 'string' ? 'Slot '+slot : slot.kind === 'checkpoint' ? 'Checkpoint' : 'Autosave';
      select.appendChild(option);
    }
    function action(label: string, run: () => string) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = () => {
        let result: string;
        try { result = run(); } catch { result = 'Game could not complete this action.'; }
        refresh();
        status.textContent = result;
      };
      panel.appendChild(button);
      return button;
    }
    const selected = () => rows[select.selectedIndex];
    const ask: SaveConfirmation = confirm ?? ((operation, metadata) =>
      doc.defaultView?.confirm((operation === 'delete' ? 'Delete' : 'Overwrite')+' save from '+metadata.savedAt+'?') === true);
    const save = controls.save !== false && rows.some(slot => typeof slot === 'string' && slots.allows('write',slot))
      ? action('Save', () => {
        const result = slots.save(selected(),capture(),ask);
        return result.ok ? 'Game saved.' : 'Save failed · '+result.reason;
      }) : undefined;
    const load = controls.load !== false && rows.some(slot => slots.allows('load',slot))
      ? action('Load', () => {
        const result = slots.load(selected());
        if (!result.ok) return 'Load failed · '+result.reason;
        restore(result.value.data);
        return 'Game loaded.';
      }) : undefined;
    const remove = save && rows.some(slot => typeof slot === 'string' && slots.allows('delete',slot))
      ? action('Delete', () => {
        const result = slots.delete(selected(),ask);
        return result.ok ? 'Save deleted.' : 'Delete failed · '+result.reason;
      }) : undefined;
    panel.appendChild(status);
    function refresh() {
      const slot = selected();
      const info = slots.metadata(slot);
      status.textContent = info.ok ? new Date(info.value.savedAt).toLocaleString() :
        info.reason === 'missing' ? 'Empty slot' : info.reason === 'forbidden' ? '' : 'Unavailable · '+info.reason;
      if (save) save.disabled = typeof slot !== 'string' || !slots.allows('write',slot);
      if (load) load.disabled = !info.ok;
      if (remove) remove.disabled = typeof slot !== 'string' || !slots.allows('delete',slot) || (!info.ok && info.reason === 'missing');
    }
    select.onchange = refresh;
    return refresh;
  }};
}
