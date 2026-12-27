import type { SaveEnvelope, SaveMigration, SaveStorageAdapter } from './PersistenceAndAssets';
import { migrateSave } from './SaveMigration';

/** Strings are always manual names, even "autosave". */
export type SaveSlot = string | {readonly kind: 'autosave' | 'checkpoint'};
export interface SavePolicy<T> {
  /** Game-owned validation of a JSON value, including the output of the last migration. */
  validate: (value: unknown) => value is T;
  migrations?: Record<number, SaveMigration>;
  /** Omit for no manual slots. A number creates slots "1" through "N". */
  manual?: readonly string[] | number;
  autosave?: boolean;
  checkpoint?: boolean;
  load?: boolean;
  write?: boolean;
  delete?: boolean;
  confirmOverwrite?: boolean;
  confirmDelete?: boolean;
}
export type SaveIssue = 'forbidden' | 'missing' | 'corrupt' | 'migration' | 'invalid' |
  'quota' | 'storage' | 'confirmation' | 'changed';
export type SaveResult<T> = {ok: true; value: T} | {ok: false; reason: SaveIssue};
export interface SaveMetadata {
  readonly slot: SaveSlot;
  readonly savedAt: string;
  /** Version on disk, before any in-memory migration. */
  readonly version: number;
}
export type SaveConfirmation = (action: 'overwrite' | 'delete', current: SaveMetadata) => boolean;

function failure(reason: SaveIssue): {ok: false; reason: SaveIssue} {
  return {ok:false, reason};
}
function storageFailure(error: unknown) {
  return failure((error as Error)?.name === 'QuotaExceededError' ? 'quota' : 'storage');
}

// JSON.stringify silently drops unsupported fields, replaces infinities with null,
// and invokes toJSON on many live objects. Reject those before touching storage.
function checkJson(value: unknown, path = new Set<object>()): void {
  if (value === null || typeof value === 'string' || typeof value === 'boolean' || Number.isFinite(value)) return;
  if (!value || typeof value !== 'object' || path.has(value)) throw TypeError('Expected JSON data');
  const prototype = Object.getPrototypeOf(value);
  const array = Array.isArray(value);
  const keys = Object.keys(value);
  if ((array ? prototype !== Array.prototype || keys.length !== value.length || keys.some((k,i) => k !== String(i)) :
      prototype !== null && prototype !== Object.prototype) ||
      Reflect.ownKeys(value).length !== keys.length + (array ? 1 : 0))
    throw TypeError('Expected plain JSON data');
  path.add(value);
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !('value' in descriptor)) throw TypeError('Expected JSON data properties');
    checkJson(descriptor.value, path);
  }
  path.delete(value);
}

/** Synchronous policy facade. Obtain with SaveManager.slots(). */
export class SaveSlots<T> {
  readonly slots: readonly SaveSlot[];
  private readonly policy: Readonly<SavePolicy<T>>;

  constructor(private readonly namespace: string, private readonly version: number,
    private readonly storage: SaveStorageAdapter, policy: SavePolicy<T>) {
    if (!namespace.trim() || !Number.isSafeInteger(version) || version < 0) throw RangeError('Invalid save namespace or version');
    const {manual = []} = policy;
    if (typeof manual === 'number' && (!Number.isSafeInteger(manual) || manual < 0)) throw RangeError('Invalid slot count');
    const names = typeof manual === 'number' ? Array.from({length:manual}, (_,i) => String(i+1)) : manual.slice();
    if (new Set(names).size !== names.length || names.some(name => !name.trim() || name.includes(':'))) {
      throw RangeError('Use distinct nonempty slot names without colons');
    }
    const slots: SaveSlot[] = names.slice();
    if (policy.autosave) slots.push(Object.freeze({kind:'autosave'} as const));
    if (policy.checkpoint) slots.push(Object.freeze({kind:'checkpoint'} as const));
    this.slots = Object.freeze(slots);
    this.policy = Object.freeze({...policy, migrations:{...policy.migrations}});
  }

  allows(action: 'write'|'load'|'delete', slot: SaveSlot): boolean {
    if (this.policy[action] === false || (action === 'delete' && this.policy.write === false)) return false;
    return this.slots.some(id => typeof id === 'string' ? id === slot :
      typeof slot === 'object' && slot?.kind === id.kind);
  }

  private key(slot: SaveSlot) {
    return typeof slot === 'string' ? this.namespace+':save:'+slot : this.namespace+':automatic:'+slot.kind;
  }

  private read(key: string): SaveResult<string | null> {
    try { return {ok:true, value:this.storage.getItem(key)}; }
    catch (error) { return storageFailure(error); }
  }

  private decode(raw: string | null): SaveResult<{envelope: SaveEnvelope<T>; version: number}> {
    if (raw === null) return failure('missing');
    let parsed: SaveEnvelope;
    try { parsed = JSON.parse(raw); } catch { return failure('corrupt'); }
    if (!parsed || !Number.isSafeInteger(parsed.version) || parsed.version < 0 ||
      typeof parsed.savedAt !== 'string' || !Number.isFinite(Date.parse(parsed.savedAt)) ||
      !Object.prototype.hasOwnProperty.call(parsed,'data')) return failure('corrupt');
    const {version} = parsed;
    try {
      const envelope = migrateSave<T>(parsed,this.version,this.policy.migrations!);
      checkJson(envelope.data);
      if (this.policy.validate(envelope.data)) return {ok:true, value:{envelope, version}};
    } catch { /* Invalid schema or a failed migration. */ }
    return failure(version === this.version ? 'corrupt' : 'migration');
  }

  load(slot: SaveSlot): SaveResult<SaveEnvelope<T>> {
    if (!this.allows('load',slot)) return failure('forbidden');
    const raw = this.read(this.key(slot));
    if (!raw.ok) return raw;
    const data = this.decode(raw.value);
    return data.ok ? {ok:true,value:data.value.envelope} : data;
  }

  metadata(slot: SaveSlot): SaveResult<SaveMetadata> {
    if (!this.allows('load',slot)) return failure('forbidden');
    const raw = this.read(this.key(slot));
    if (!raw.ok) return raw;
    const data = this.decode(raw.value);
    if (!data.ok) return data;
    const {version,envelope} = data.value;
    return {ok:true,value:{slot,version,savedAt:envelope.savedAt}};
  }

  list(): {slot: SaveSlot; result: SaveResult<SaveMetadata>}[] {
    return this.slots.map(slot => ({slot,result:this.metadata(slot)}));
  }

  private change(slot: SaveSlot, replacement: string | null, confirm?: SaveConfirmation): SaveResult<void> {
    const key = this.key(slot);
    const raw = this.read(key);
    if (!raw.ok) return raw;
    const removing = replacement === null;
    if (raw.value === null && removing) return failure('missing');
    if (raw.value !== null) {
      const current = this.decode(raw.value);
      if (!current.ok) return current;
      if (removing ? this.policy.confirmDelete : this.policy.confirmOverwrite) {
        const {envelope,version} = current.value;
        if (confirm?.(removing?'delete':'overwrite',{slot,savedAt:envelope.savedAt,version}) !== true) {
          return failure('confirmation');
        }
      }
      const latest = this.read(key);
      if (!latest.ok) return latest;
      if (latest.value !== raw.value) return failure('changed');
    }
    try {
      if (replacement === null) this.storage.removeItem(key);
      else this.storage.setItem(key,replacement);
      return {ok:true,value:undefined};
    } catch (error) { return storageFailure(error); }
  }

  save(slot: SaveSlot, data: T, confirm?: SaveConfirmation): SaveResult<SaveEnvelope<T>> {
    if (!this.allows('write',slot)) return failure('forbidden');
    let raw: string;
    try {
      checkJson(data);
      raw = JSON.stringify({version:this.version, savedAt:new Date().toISOString(), data});
    } catch { return failure('invalid'); }
    const validated = this.decode(raw);
    if (!validated.ok) return failure('invalid');
    const changed = this.change(slot,raw,confirm);
    return changed.ok ? {ok:true,value:validated.value.envelope} : changed;
  }

  delete(slot: SaveSlot, confirm?: SaveConfirmation): SaveResult<void> {
    if (!this.allows('delete',slot)) return failure('forbidden');
    return this.change(slot,null,confirm);
  }
}
