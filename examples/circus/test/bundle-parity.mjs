import { writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const source = fileURLToPath(new URL('../../../dist/esm/index.js', import.meta.url));
const defaultTarget = fileURLToPath(new URL('../maverick.esm.js', import.meta.url));
const mode = process.argv[2] ?? '--check';
const target = process.argv[3] ? resolve(process.argv[3]) : defaultTarget;

if (mode !== '--check' && mode !== '--sync') {
  console.error('Usage: node examples/circus/test/bundle-parity.mjs [--check|--sync] [optional-target]');
  process.exitCode = 2;
} else {
  try {
    const built = (await readFile(source, 'utf8')).replaceAll('\r\n','\n');
    if (mode === '--sync') {
      await writeFile(target, built);
      console.log(`Synced Circus bundle from ${source} to ${target}`);
    } else {
      const checkedIn = (await readFile(target, 'utf8')).replaceAll('\r\n','\n');
      if (built !== checkedIn) {
        console.error('Circus engine bundle is stale. Run npm run sync:circus-bundle after npm run build.');
        process.exitCode = 1;
      } else {
        console.log('Circus engine bundle matches the current ESM build.');
      }
    }
  } catch (error) {
    console.error(`Could not ${mode === '--sync' ? 'sync' : 'check'} Circus bundle: ${error.message}`);
    process.exitCode = 1;
  }
}
