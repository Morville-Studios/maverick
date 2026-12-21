import { writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const source = fileURLToPath(new URL('../../../dist/browser/index.js', import.meta.url));
const mode = process.argv[2] ?? '--check';
const target = process.argv[3] ? resolve(process.argv[3])
  : fileURLToPath(new URL('../../../docs/tutorial/maverick.esm.js', import.meta.url));

if (mode !== '--check' && mode !== '--sync') {
  console.error('Usage: node examples/circus/test/bundle-parity.mjs [--check|--sync] [optional-target]');
  process.exitCode = 2;
} else {
  try {
    const built = (await readFile(source, 'utf8')).replaceAll('\r\n','\n');
    if (mode === '--sync') {
      await writeFile(target, built);
      console.log('Synced engine bundle', target);
    } else if (built !== (await readFile(target, 'utf8')).replaceAll('\r\n','\n')) {
      console.error('Stale engine bundle', target, 'Run npm run sync:circus-bundle after npm run build.');
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`Could not ${mode === '--sync' ? 'sync' : 'check'} Circus bundle: ${error.message}`);
    process.exitCode = 1;
  }
}
