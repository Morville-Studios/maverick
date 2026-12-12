import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(process.argv[2] ?? '');
if (!root.includes(`${path.sep}.artifacts${path.sep}`) || !fs.existsSync(path.join(root, 'maverick.project.json'))) {
  throw new Error('Pass a disposable managed game directory inside .artifacts.');
}
const require = createRequire(import.meta.url);
const { diagnoseProject, validate } = require('../../packages/create-maverick/lib/project.cjs');
const sourcePath = path.join(root, 'src/game/MyGame.ts');
const original = fs.readFileSync(sourcePath);
try {
  fs.writeFileSync(sourcePath, original.toString('utf8') + "\nimport missingAsset from './missing-build-only.svg';\nvoid missingAsset;\n");
  const failed = diagnoseProject(root).report;
  assert.ok(failed.entries.length > 0, 'Expected a real build failure.');
  const entry = failed.entries.find(item => item.path === 'src/game/MyGame.ts');
  assert.ok(entry, JSON.stringify(failed.entries));
  assert.equal(entry.resourceId, `project:${failed.projectId}`);
  assert.ok(['build', 'typecheck'].includes(entry.stage));
  console.log(JSON.stringify({ failure: entry }, null, 2));
} finally {
  fs.writeFileSync(sourcePath, original);
}
validate(root);
const clean = diagnoseProject(root).report;
assert.deepEqual(clean.entries, []);
console.log('PASS: build failure has source path and project ID; restored source produces a clean diagnostic report.');
