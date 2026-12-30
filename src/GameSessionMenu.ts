import type { GameSaveMenu } from './GameShellSaves';
import type { SaveSession, SaveSnapshot } from './SaveSession';
import type { SaveResult, SaveSlot, SaveSlots } from './SaveSlots';
import { saveMenuPanel } from './SaveMenuPanel';

type Action = 'save' | 'load' | 'delete' | 'import';

export interface SessionSaveMenuOptions<T> {
  /** Supply the revision if gameplay restored a manual slot before mounting. */
  loaded?: {slot: string; revision: number};
  /** Read-only import source. Never overwrite a destination, even a deleted one. */
  legacy?: Pick<SaveSlots<T>, 'load'>;
  /** Called before starting the transaction. A false result cancels the action. */
  confirm?: (action: 'overwrite'|'delete'|'import', slot: string, savedAt: string) => boolean | Promise<boolean>;
}

/** Bind one game-owned session to its player menu. Close the session at game teardown. */
export function createSessionSaveMenu<T>(session: SaveSession<T>, capture: () => T, restore: (data: T) => void,
  options: SessionSaveMenuOptions<T> = {}): GameSaveMenu {
  // Refreshing a label must never grant permission to replace another tab's newer save.
  const revisions = new Map<string,number>();
  if (options.loaded) revisions.set(options.loaded.slot,options.loaded.revision);
  let pending: Promise<SaveResult<SaveSnapshot<T>>> | undefined;
  const allows = (action: 'load'|'write'|'delete', slot: SaveSlot) => session.allows?.(action,slot) ?? true;
  const conflict = 'Save changed elsewhere. Review this slot or choose another slot.';

  async function commit(slot: string, operation: Promise<SaveResult<SaveSnapshot<T>>>) {
    pending = operation;
    try {
      const result = await operation;
      if (result.ok) revisions.set(slot,result.value.revision);
      return result;
    } finally { pending = undefined; }
  }

  return { mount(parent,controls) {
    const writable = (slot: SaveSlot) => controls.save !== false && typeof slot === 'string' && allows('write',slot);
    const rows = session.slots.filter(slot => allows('load',slot) && (controls.load !== false || writable(slot)));
    if (!rows.length) return () => {};
    const {panel,select,status,button,selected} = saveMenuPanel(parent,rows);
    const dialog = parent.closest('dialog');
    const ask = options.confirm ?? ((action,slot,date) =>
      parent.ownerDocument.defaultView?.confirm(
        (action === 'import' ? 'Import' : action === 'delete' ? 'Delete' : 'Overwrite')+
        ' save from '+date+' for slot '+slot+'?') === true);
    const save = rows.some(writable) ? button('Save',() => run('save')) : undefined;
    const load = controls.load !== false ? button('Load',() => run('load')) : undefined;
    const remove = rows.some(slot => writable(slot) && allows('delete',slot))
      ? button('Delete',() => run('delete')) : undefined;
    const legacy = save && options.legacy ? button('Import',() => run('import')) : undefined;
    panel.appendChild(status);
    let epoch = 0;
    let snapshot: SaveSnapshot<T> | undefined;

    function show(state?: SaveSnapshot<T>, message?: string) {
      const slot = selected();
      snapshot = state;
      const changed = state && typeof slot === 'string' && revisions.has(slot) && revisions.get(slot) !== state.revision;
      const blocked = !state || changed || !writable(slot);
      if (save) save.disabled = !!blocked;
      if (load) {
        load.disabled = !state || (!state.envelope && !changed);
        load.textContent = changed && !state.envelope ? 'Use empty slot' : 'Load';
      }
      if (remove) remove.disabled = !!blocked || !state?.envelope || !allows('delete',slot);
      if (legacy) legacy.disabled = !!blocked || state?.revision !== 0;
      status.textContent = message ?? (changed ? conflict :
        state?.envelope ? new Date(state.envelope.savedAt).toLocaleString() : 'Empty slot');
      panel.disabled = false;
    }

    async function run(action?: Action) {
      if (action && panel.disabled) return;
      const id = ++epoch, slot = selected(), observed = action ? snapshot : undefined;
      const current = () => epoch === id && panel.isConnected && (!dialog || dialog.open);
      panel.disabled = true;
      status.textContent = 'Working…';
      try {
        if (pending) await pending;
        if (!action || action === 'load') {
          const result = await session.load(slot);
          if (!current()) return;
          if (!result.ok) return show(undefined,'Load failed · '+result.reason);
          const state = result.value;
          // A button labelled "Use empty slot" must never restore an intervening write.
          if (action && observed && observed.revision !== state.revision) return show(state,conflict);
          if (action && state.envelope) restore(state.envelope.data);
          if (typeof slot === 'string' && (!revisions.has(slot) || action)) revisions.set(slot,state.revision);
          if (current()) show(state,action && state.envelope ? 'Game loaded.' : undefined);
          return;
        }
        if (!current()) return;
        if (typeof slot !== 'string' || !observed || revisions.get(slot) !== observed.revision)
          return show(observed,conflict);
        const result = await write(slot,observed,action,current);
        if (!current()) return;
        if (!result.ok) {
          if (result.reason === 'changed') {
            const latest = await session.load(slot);
            if (current()) show(latest.ok ? latest.value : undefined,conflict);
          } else show(observed,result.reason === 'confirmation' ? 'Cancelled.' : 'Action failed · '+result.reason);
          return;
        }
        show(result.value,action === 'delete' ? 'Save deleted.' : action === 'import' ? 'Save imported.' : 'Game saved.');
      } catch {
        if (current()) show(observed,'Game could not complete this action.');
      }
    }

    async function write(slot: string, {revision,envelope}: SaveSnapshot<T>, action: Exclude<Action,'load'>,
      current: () => boolean): Promise<SaveResult<SaveSnapshot<T>>> {
      const cancelled = {ok:false,reason:'confirmation'} as const;
      if (action === 'import') {
        if (revision !== 0 || !options.legacy) return cancelled;
        const source = options.legacy.load(slot);
        if (!source.ok) return source;
        if (await ask('import',slot,source.value.savedAt) !== true || !current()) return cancelled;
        return commit(slot,session.save(slot,0,source.value.data));
      }
      if (envelope && await ask(action === 'delete' ? 'delete' : 'overwrite',slot,envelope.savedAt) !== true)
        return cancelled;
      if (!current()) return cancelled;
      if (action === 'delete') return commit(slot,session.delete(slot,revision,() => true));
      const data = capture();
      return current() ? commit(slot,session.save(slot,revision,data,() => true)) : cancelled;
    }

    const refresh = () => { void run(); };
    select.onchange = refresh;
    return refresh;
  }};
}
