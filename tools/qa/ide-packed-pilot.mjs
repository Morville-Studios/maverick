import installProjectTools from '../../packages/create-maverick/lib/install-project-tools.cjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const pilot = process.argv[2];
if (!['circus', 'kungfu'].includes(pilot)) throw new Error('Pass circus or kungfu.');
const repo = path.resolve('.');
const source = path.join(repo, 'examples', pilot);
const root = path.join(fs.mkdtempSync(path.join(repo, '.artifacts', `ide-packed-${pilot}-`)), 'game');
fs.mkdirSync(root, { recursive: true });
for (const name of ['src', 'index.html', 'package.json', 'tsconfig.json', 'maverick.project.json']) {
  fs.cpSync(path.join(source, name), path.join(root, name), { recursive: true });
}
if (pilot === 'circus') {
  fs.writeFileSync(path.join(root, 'maverick.esm.js'), "export * from '@morvillestudios/maverick';\n");
  fs.copyFileSync(path.join(source, 'maverick.esm.d.ts'), path.join(root, 'maverick.esm.d.ts'));
}
fs.mkdirSync(path.join(root, 'tools'), { recursive: true });
installProjectTools(root);
const require = createRequire(import.meta.url);
const { validate } = require('../../packages/create-maverick/lib/project.cjs');
const checked = validate(root);
assert.equal(checked.index.schemaVersion, 5);
console.log(JSON.stringify({ pilot, root, resources: checked.index.resources.length }, null, 2));
