import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const root = path.resolve(process.argv[2] ?? '');
if (!root.includes(`${path.sep}.artifacts${path.sep}ide-packed-circus-`) || !fs.existsSync(path.join(root, 'maverick.project.json'))) {
  throw new Error('Pass a disposable packed Circus fixture under .artifacts.');
}
const require = createRequire(import.meta.url);
const { applyOperation, revision, validate } = require('../../packages/create-maverick/lib/project.cjs');
const relative = 'src/main.ts', target = path.join(root, relative);
const source = fs.readFileSync(target, 'utf8');
const oldText = '});\n\n(async () => {';
assert.equal(source.split(oldText).length, 2);
const next = source.replace(oldText, '});\n(window as any).__maverickQaGame = game;\n\n(async () => {');
applyOperation(root, { schemaVersion: 2, codePaths: true, expectedRevision: revision(root),
  expectedFiles: { [relative]: createHash('sha256').update(source).digest('hex') }, index: validate(root).index,
  writes: [{ path: relative, contentBase64: Buffer.from(next).toString('base64') }], deletes: [] });
assert.equal(fs.readFileSync(target, 'utf8'), next);
console.log(JSON.stringify({ root, exposed: relative }));
