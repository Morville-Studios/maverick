import installProjectTools from '../../packages/create-maverick/lib/install-project-tools.cjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const pilot = process.argv[2];
if (!['circus', 'kungfu'].includes(pilot)) throw new Error('Pass circus or kungfu.');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const { applyOperation, planUpgrade, renderGenerated, validate } = require('../../packages/create-maverick/lib/project.cjs');
const source = path.join(repo, 'examples', pilot);
const root = path.join(fs.mkdtempSync(path.join(repo, '.artifacts', `ide-${pilot}-upgrade-`)), 'game');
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
const index = JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8'));
assert.equal(index.schemaVersion, 1);
fs.writeFileSync(path.join(root, 'src/generated/registerProject.ts'), renderGenerated(index));
validate(root);
const preserved = pilot === 'circus' ? 'src/game/CircusGame.js' : 'src/game/KungFuGame.ts';
const original = fs.readFileSync(path.join(root, preserved));
const upgrades = [];
while (validate(root).index.schemaVersion < 5) {
  const plan = planUpgrade(root, 'title');
  if (plan.index.schemaVersion === 2) {
    assert.deepEqual(plan.writes, [], 'Code-owned startup should remain unchanged.');
    assert.equal(plan.index.startupSceneId, 'title');
  }
  const before = fs.readFileSync(path.join(root, 'maverick.project.json'));
  assert.equal(validate(root).index.schemaVersion + 1, plan.index.schemaVersion);
  assert.deepEqual(fs.readFileSync(path.join(root, 'maverick.project.json')), before, 'Preview must be read-only.');
  applyOperation(root, plan, { upgrade: true });
  upgrades.push(plan.index.schemaVersion);
}
assert.deepEqual(upgrades, [2, 3, 4, 5]);
assert.deepEqual(fs.readFileSync(path.join(root, preserved)), original);
assert.equal(validate(root).index.schemaVersion, 5);
console.log(JSON.stringify({ pilot, root, upgrades, preserved, resourceCount: validate(root).index.resources.length }, null, 2));
