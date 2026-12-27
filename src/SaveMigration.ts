import type { SaveEnvelope, SaveMigration } from './PersistenceAndAssets';

/** Operates on a parsed copy only. Migration never writes storage. */
export function migrateSave<T>(parsed: SaveEnvelope<any>, target: number, migrations: Record<number, SaveMigration>): SaveEnvelope<T> {
  let version = typeof parsed.version === 'number' ? parsed.version : 0;
  let data = parsed.data;
  while (version < target) {
    const migrate = migrations[version];
    if (!migrate) throw new Error(`No save migration found for version ${version}.`);
    data = migrate(data);
    version++;
  }
  if (version > target) throw new Error(`Unsupported save version ${version}.`);
  return {version: target, savedAt: parsed.savedAt, data};
}
