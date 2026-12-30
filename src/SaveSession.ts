import { openBrowserStore } from './BrowserStore';
import type { SaveEnvelope } from './PersistenceAndAssets';
import { SaveSlots, type SaveConfirmation, type SavePolicy, type SaveResult, type SaveSlot } from './SaveSlots';

/** Revision zero means never written. A deleted slot keeps its nonzero revision. */
export interface SaveSnapshot<T> {
  readonly revision: number;
  readonly envelope: SaveEnvelope<T> | null;
}

export interface SaveSession<T> {
  readonly slots: readonly SaveSlot[];
  /** Policy inspection for save menus. Operations still enforce these rules. */
  allows?(action: 'load'|'write'|'delete', slot: SaveSlot): boolean;
  load(slot: SaveSlot): Promise<SaveResult<SaveSnapshot<T>>>;
  /** Reuse the revision that supplied this game's state. Reload on changed. */
  save(slot: SaveSlot, revision: number, data: T, confirm?: SaveConfirmation): Promise<SaveResult<SaveSnapshot<T>>>;
  delete(slot: SaveSlot, revision: number, confirm?: SaveConfirmation): Promise<SaveResult<SaveSnapshot<T>>>;
  /** Pending transactions finish. New requests return storage. */
  close(): void;
}

interface Row { revision: number; raw: string | null }
type Request<T> = {action:'load'} |
  {action:'write'; revision:number; data:T; confirm?:SaveConfirmation} |
  {action:'delete'; revision:number; confirm?:SaveConfirmation};

function storageError(error: unknown): {ok:false; reason:'storage'|'quota'} {
  return {ok:false, reason:(error as Error)?.name === 'QuotaExceededError' ? 'quota' : 'storage'};
}

/**
 * Opt-in, same-origin IndexedDB saves. Does not read localStorage or require Web Locks.
 * Load an empty slot to obtain its revision. A migration is committed only by an explicit save.
 */
export async function openSaveSession<T>(namespace: string, version: number,
  policy: SavePolicy<T>): Promise<SaveResult<SaveSession<T>>> {
  // SaveSlots runs synchronously inside one request callback. No shared state survives that callback.
  let raw: string | null = null;
  const rules = new SaveSlots(namespace,version,{
    getItem:() => raw,
    setItem:(_,value) => { raw = value; },
    removeItem:() => { raw = null; }
  },policy);
  let db: IDBDatabase;
  try { db = await openBrowserStore('maverick.saves','slots'); }
  catch (error) { return storageError(error); }

  async function transact(slot: SaveSlot, operation: Request<T>): Promise<SaveResult<SaveSnapshot<T>>> {
    if (!rules.allows(operation.action,slot)) return {ok:false,reason:'forbidden'};
    const writing = operation.action !== 'load';
    if (writing && (!Number.isSafeInteger(operation.revision) || operation.revision < 0))
      return {ok:false,reason:'invalid'};
    const id = typeof slot === 'string' ? slot : {kind:slot.kind};
    const key = typeof id === 'string' ? [namespace,'manual',id] : [namespace,'automatic',id.kind];
    try {
      return await new Promise<SaveResult<SaveSnapshot<T>>>((resolve,reject) => {
        const tx = db.transaction('slots',writing ? 'readwrite' : 'readonly');
        const store = tx.objectStore('slots');
        const request = store.get(key);
        let result: SaveResult<SaveSnapshot<T>> = {ok:false,reason:'storage'};
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(tx.error);
        request.onsuccess = () => {
          const row: Row = request.result === undefined ? {revision:0,raw:null} : request.result;
          if (!row || !Number.isSafeInteger(row.revision) || (request.result !== undefined && row.revision < 1) ||
              (row.raw !== null && typeof row.raw !== 'string')) {
            result = {ok:false,reason:'corrupt'};
            return;
          }
          if (writing && row.revision !== operation.revision) {
            result = {ok:false,reason:'changed'};
            return;
          }
          if (writing && row.revision === Number.MAX_SAFE_INTEGER) return;
          raw = row.raw;
          try {
            let envelope: SaveEnvelope<T> | null = null;
            if (operation.action === 'delete') {
              const removed = rules.delete(id,operation.confirm);
              if (!removed.ok) { result = removed; return; }
            } else if (writing || raw !== null) {
              const state = operation.action === 'write' ? rules.save(id,operation.data,operation.confirm) : rules.load(id);
              if (!state.ok) { result = state; return; }
              envelope = state.value;
            }
            const revision = row.revision + (writing ? 1 : 0);
            if (writing) store.put({revision,raw},key);
            result = {ok:true,value:{revision,envelope}};
          } catch { tx.abort(); }
          finally { raw = null; }
        };
      });
    } catch (error) { return storageError(error); }
  }
  return {ok:true,value:{
    slots:rules.slots,
    allows:(action,slot) => rules.allows(action,slot),
    load:slot => transact(slot,{action:'load'}),
    save:(slot,revision,data,confirm) => transact(slot,{action:'write',revision,data,confirm}),
    delete:(slot,revision,confirm) => transact(slot,{action:'delete',revision,confirm}),
    close:() => db.close()
  }};
}
