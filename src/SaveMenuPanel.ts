import type { SaveSlot } from './SaveSlots';

/** The synchronous and session menus share labels, accessible status and slot selection. */
export function saveMenuPanel(parent: HTMLElement, rows: SaveSlot[]) {
  const doc = parent.ownerDocument;
  const panel = doc.createElement('fieldset');
  const legend = doc.createElement('legend');
  legend.textContent = 'Saved games';
  const select = doc.createElement('select');
  select.setAttribute('aria-label','Save slot');
  select.style.maxWidth = '100%';
  const status = doc.createElement('p');
  status.setAttribute('role','status');
  for (const slot of rows) {
    const option = doc.createElement('option');
    option.textContent = typeof slot === 'string' ? 'Slot '+slot : slot.kind === 'checkpoint' ? 'Checkpoint' : 'Autosave';
    select.appendChild(option);
  }
  panel.append(legend,select);
  parent.appendChild(panel);
  function button(label: string, run: () => void) {
    const control = doc.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.onclick = run;
    panel.appendChild(control);
    return control;
  }
  return {panel,select,status,button,selected:() => rows[select.selectedIndex]};
}
